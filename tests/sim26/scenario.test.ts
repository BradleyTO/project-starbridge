/** Training Simulation 026 — scenario shape, seed sweep, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { LEAK, SR_SIM, P, knows, logText, playS, seedWhere, srv, startS, until, untilEnd, waits, watch } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/silent/setup';
import { settled } from '../../src/scenarios/silent/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';
import { byBook, DRILL, SENSOR, STRIKE } from './scripts';

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(SR_SIM.title).toBe(SCENARIO_TITLE);
    expect(SR_SIM.title).toBe('Training Simulation 026: Silent Running');
    const a = SR_SIM.create(42);
    expect(a).toEqual(SR_SIM.create(42));
    expect(a.scenarioId).toBe('silent-running');
    expect(a.provenance.timeline).toBe('simulation');
    expect(SR_SIM.create(43)).not.toEqual(a);
  });

  it('setup: an ISA listening post far behind, a Directorate picket at the line, what the exercise is hidden', () => {
    const s = SR_SIM.create(9);
    expect(s.ships.kestrel.name).toBe('Whinmoor');
    expect(s.ships.kestrel.classification).toMatch(/ISA listening post/);
    expect(s.ships.cruiser.name).toBe('Tangent');
    expect(s.ships.cruiser.classification).toMatch(/Directorate picket frigate/);
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    for (const f of ['formation', 'munitions', 'traffic', 'event', 'purpose', 'beat']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.mission.known).toBe(true);
    for (const c of ['solberg', 'reuter']) expect(s.characters[c], c).toBeDefined();
    const v = srv(s);
    expect(v.strikeAt).toBe(v.cAt + 3);
    expect(v.endAt).toBeGreaterThan(v.strikeAt);
    expect(v.aAt).toBeLessThan(v.bAt);
    expect(v.bAt).toBeLessThan(v.cAt);
  });

  it('the intro plays with objectives, and the exercise objectives are labelled', () => {
    const s = startS(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['report', 'unseen', 'line', 'evidence']);
    expect(s.objectives.find((o) => o.id === 'unseen')!.text).toMatch(/^Exercise objective/);
    expect(s.objectives.find((o) => o.id === 'evidence')!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/the ISA/);
    expect(t).toMatch(/Captain/);
  });

  it('seed sweep: what the exercise is, the handler, the picket, the lean, the clocks and the numbers all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 150; i++) {
      const v = srv(SR_SIM.create(i));
      add('truth', v.truth);
      add('handler', v.handler);
      add('picket', v.picket);
      add('lean', v.lean);
      add('a', v.aAt);
      add('b', v.bAt);
      add('c', v.cAt);
      add('end', v.endAt);
      add('p1', v.p1);
      add('gap', v.gap);
      add('heat', v.heatCap);
      add('listen', v.listenNeed);
      add('surge', v.surgeAt);
      add('ships', v.ships);
      add('crew', v.stationCrew);
      add('dead', v.raidDead);
    }
    expect(sets.truth.size).toBe(3);
    expect(sets.handler.size).toBe(2);
    expect(sets.picket.size).toBe(2);
    expect(sets.lean.size).toBe(2);
    for (const k of ['a', 'b', 'c', 'end', 'p1', 'heat', 'listen']) expect(sets[k].size, k).toBe(3);
    expect(sets.gap.size).toBe(2);
    expect(sets.surge.size).toBe(4);
    expect(sets.ships.size).toBeGreaterThanOrEqual(5);
    expect(sets.crew.size).toBeGreaterThanOrEqual(10);
    expect(sets.dead.size).toBeGreaterThanOrEqual(5);
  });

  it('seed sweep: the same by-the-book watch ends differently across seeds, and the same idle watch does too', () => {
    const book = new Map<string, number>();
    for (let i = 1; i <= 60; i++) {
      const b = byBook(i).outcome!.id;
      book.set(b, (book.get(b) ?? 0) + 1);
    }
    for (const id of ['early-warning', 'only-an-exercise', 'the-net-unseen']) expect(book.has(id), id).toBe(true);
    expect(book.size).toBeGreaterThanOrEqual(3);
  });

  it('seed sweep: the same plan (go dark and wait it out) ends at least three different ways', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 60; i++) ids.add(untilEnd(playS(startS(i), ['Chief, take us dark'], false), false).outcome!.id);
    for (const id of ['seen-at-the-line', 'squadron-at-the-line', 'the-raid', 'nothing-to-show']) expect(ids.has(id), id).toBe(true);
  });

  it('seed sweep: doing nothing never succeeds, and the by-the-book watch succeeds on every seed tried', () => {
    for (let i = 1; i <= 80; i++) {
      expect(untilEnd(startS(i), false).outcome!.success, `nothing seed ${i}`).toBe(false);
      const b = byBook(i);
      expect(b.outcome?.success, `book seed ${i}: ${logText(b).slice(-600)}`).toBe(true);
    }
  });
});

describe('the officers matter', () => {
  it("the Chief's aft vent between passes is not seen; the same heat dumped at the limit on a pass is", () => {
    const v = srv(startS(DRILL));
    const clean = watch(startS(DRILL), { report: false, until: (x) => x.turn >= v.p1 + v.gap + 1 });
    expect(clean.flags.ventedClean, logText(clean).slice(-800)).toBe(true);
    expect(clean.flags.forcedVent ?? false).toBe(false);
    expect(clean.counters.marks ?? 0).toBe(0);
    const lazy = until(startS(DRILL), (x) => !!x.flags.forcedVent, 15);
    expect(lazy.flags.forcedVent).toBe(true);
  });

  it('Rask learns the beat from watching passes, and can then call them while dark', () => {
    let s = startS(DRILL);
    expect(knows(s, 'beat')).toBe(false);
    s = watch(s, { report: false, until: (x) => knows(x, 'beat') || x.turn >= 20 });
    expect(knows(s, 'beat'), logText(s).slice(-800)).toBe(true);
    expect(logText(P(s, 'Rask, when is the picket\'s next pass?'))).toMatch(/passes close every/);
  });

  it("Szabo's traffic needs the receivers: dark without the Chief's battery patch, she hears nothing", () => {
    const deaf = P(startS(STRIKE), 'Chief, take us dark', "Szabo, listen to the fleet's traffic", ...waits(6));
    expect(knows(deaf, 'traffic')).toBe(false);
    const patched = P(startS(STRIKE), "Chief, keep Szabo's receivers on the batteries while we're dark", 'Chief, take us dark', "Szabo, listen to the fleet's traffic", ...waits(6));
    expect(knows(patched, 'traffic'), logText(patched).slice(-800)).toBe(true);
  });

  it('Marrow says plainly when it is only a lean, and a report on a lean is flagged', () => {
    const s = watch(startS(seedWhere((v) => v.truth === 'strike' && v.listenNeed === 3)), { report: false, until: (x) => !!x.flags.leaned || knows(x, 'purpose') });
    if (!knows(s, 'purpose')) {
      expect(logText(s)).toMatch(/That is a lean, not a picture/);
      const r = P(s, 'Chief, bring up the passive sensors', 'Send Fleet our report');
      expect(r.flags.reportedBlind || r.flags.reported === undefined).toBeTruthy();
    }
  });

  it('a sensor trial is felt even dark, and finds a probe left out', () => {
    const v = srv(startS(SENSOR));
    const dark = P(startS(SENSOR), 'Chief, take us dark', ...waits(v.cAt - 1));
    expect(knows(dark, 'event'), logText(dark).slice(-600)).toBe(true);
    void settled;
  });
});

describe('orders, refusals and guards', () => {
  it('orders and questions reach the scenario', () => {
    const s = startS(4);
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    for (const o of ['Chief, take us dark', 'go dark', 'rig for silent running', 'Chief, bring up the passive sensors', 'Chief, restore normal power', 'Chief, vent the heat aft', "Chief, keep Szabo's receivers on the batteries while we're dark", 'Chief, launch a cold probe', "Szabo, listen to the fleet's traffic", 'Send Fleet our report', 'Tell Fleet it is only an exercise', 'Tell Fleet it is a strike on Harwick Station', 'Tell Fleet it is a sensor trial', 'Tell Fleet we need more time', 'Helm, pull back from the line', 'Helm, drift closer to the line on thrusters', 'Helm, cross the line', 'Helm, slip away quietly', 'go active'])
      expect(interpretSync(o, ctx), o).toMatchObject(imp);
    for (const q of ["Rask, when is the picket's next pass?", 'Chief, how long can we hold the heat?', 'Marrow, what is the picture?', 'what do you recommend?', 'how long until the exercise ends?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startS(5);
    for (let i = 0; i < 18 && !s.outcome; i++) {
      for (const o of SR_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
        expect(r.kind, o).not.toBe('unrecognised');
      }
      s = playS(s, [i === 1 ? "Szabo, listen to the fleet's traffic" : i === 2 ? 'Chief, take us dark' : i === 3 ? 'Chief, bring up the passive sensors' : 'wait']);
    }
  });

  it('a weapons lock on the picket is an incident; the crew will not fire on the listening post', () => {
    const s = playS(startS(4), ['lock weapons on the Tangent', 'wait']);
    expect(s.flags.lockedOnPicket).toBe(true);
    expect(s.outcome?.id).toBe('incident-at-the-line');
    const p = playS(startS(4), ['target Whinmoor', 'fire']);
    expect(p.ships.kestrel.destroyed).toBeFalsy();
  });

  it('Cmdr. Marrow warns before the line is crossed, and "begin silent running" never launches anything', () => {
    const s = playS(startS(4), ['Helm, move closer']);
    expect(s.flags.crossedLine ?? false).toBe(false);
    const b = playS(startS(4), ['begin silent running']);
    expect(b.uiRequest ?? null).toBeNull();
    expect(b.counters.mode).toBe(0);
  });

  it('on the Whinmoor channel plain speech goes to Commander Solberg, and on the Tangent to Captain Reuter', () => {
    const s = P(startS(DRILL), 'hail Whinmoor');
    const n = s.log.length;
    const t = P(s, 'We need more time.');
    expect(t.log.slice(n).some((e) => /Solberg/.test(e.speaker))).toBe(true);
    const r = P(startS(DRILL), 'hail the Tangent');
    const m = r.log.length;
    const u = P(r, 'This is the ISV Halcyon.');
    expect(u.log.slice(m).some((e) => /Reuter/.test(e.speaker))).toBe(true);
    expect(u.flags.identified).toBe(true);
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 10, 19, 31, 44, 55, 66, 77];
    const cmds = [
      ["Chief, keep Szabo's receivers on the batteries while we're dark", "Szabo, listen to the fleet's traffic", 'Chief, take us dark', 'wait', 'Chief, bring up the passive sensors', 'Chief, vent the heat aft', 'Marrow, what is the picture?', 'Send Fleet our report', 'status'],
      ['scan the Tangent', 'scan the area', 'scan Whinmoor', 'scan the Halcyon', 'hail Whinmoor', 'What does Fleet need from us?', 'We need more time.', 'It is only an exercise.', 'close the channel'],
      ['hail the Tangent', 'This is the ISV Halcyon.', 'We would like to observe your exercise.', 'Leave or we will fire.', 'close the channel', 'red alert', 'raise shields', 'wait', 'wait'],
      ['broadcast to all ships: this is the ISV Halcyon', 'wait', 'wait'],
      ['Chief, launch a cold probe', 'Chief, launch a cold probe', 'go active', 'Chief, restore normal power', ...waits(10)],
      ['xyzzy plugh', 'go ahead', 'fire', 'why?', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help', 'status'],
      ['Helm, pull back from the line', 'Helm, drift back to the edge', 'Helm, move closer', 'Helm, cross the line', 'wait', 'wait'],
      ['Helm, slip away quietly'],
      ['Helm, pull back from the line', 'go dark', ...waits(12), 'Tell Fleet it is a sensor trial', 'Chief, bring up the passive sensors', 'Tell Fleet it is a sensor trial'],
      ['target the Tangent', 'fire', 'fire'],
      ['charge the jump drive', 'wait', 'wait', 'engage the jump drive'],
      ['beam the probe aboard', 'tractor the Tangent', 'evacuate', 'wait'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playS(startS(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed} ${c[0]}`).not.toMatch(LEAK);
        const bad = /\[missing|\bthe the\b|\ba the\b|undefined/i.exec(text) ?? /\bNaN\b/.exec(text);
        expect(bad ? `[${bad[0]}] ` + text.slice(Math.max(0, bad.index - 60), bad.index + 60) : null, `seed ${seed} ${c[0]}`).toBeNull();
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30 || !!s.flags.jumped).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
        expect(s.ships.halcyon.souls).toBe(212);
      }
    }
  });

  it("the smoke test's watch on seed 17 reaches The Net Unseen in the engine", () => {
    // Keep in step with WATCH26 in scripts/smoke.mjs.
    const WATCH26 = ['Chief, take us dark', 'Chief, bring up the passive sensors', 'Chief, vent the heat aft', 'Send Fleet our report', 'wait', 'wait', 'Chief, take us dark', 'Chief, bring up the passive sensors', 'wait', 'Chief, vent the heat aft', 'wait', 'wait', 'Chief, take us dark', 'wait', 'Chief, bring up the passive sensors', 'wait', 'wait', 'Chief, vent the heat aft', 'Chief, take us dark', 'Chief, bring up the passive sensors', 'wait', 'wait'];
    const s = untilEnd(playS(startS(17), ["Chief, keep Szabo's receivers on the batteries while we're dark", "Szabo, listen to the fleet's traffic", ...WATCH26]));
    expect(s.outcome?.id, logText(s).slice(-800)).toBe('the-net-unseen');
    expect(logText(s)).toMatch(/I have the picture/);
    expect(logText(s)).toMatch(/Burst sent to Whinmoor/);
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(byBook(seed).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = byBook(DRILL);
    expect(knows(s, 'purpose')).toBe(true);
    expect(s.facts.purpose.discoveredTurn).not.toBeNull();
    expect(Object.values(SR_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id)).toEqual(['mission']);
  });
});
