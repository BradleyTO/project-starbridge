/**
 * Training Simulation 030 — Last Watch at Halden Gate: setup, the seed sweep, the officers who matter,
 * the interpreter, and fuzzed playthroughs with the state invariants.
 */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { HG_SIM, LEAK, P, hv, knows, logText, playH, seedWhere, startH, until, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/halden/setup';
import { settled } from '../../src/scenarios/halden/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';
import { WORN_SHORT, book, byHand, carryAll, coverAll, idle, jointByHand, jointPlan, raskLine } from './scripts';

/** The smoke test's plan (scripts/smoke.mjs PLAN30 must stay the same). */
const PLAN30 = ['Marrow, you have the board', 'Doctor, how is the bridge crew holding up?', 'Tell Saalfeld it is a fire on the station, nothing more. We are not closing the gate.'];
const SMOKE_SEED = 5;

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(HG_SIM.title).toBe(SCENARIO_TITLE);
    expect(HG_SIM.title).toBe('Training Simulation 030: Last Watch at Halden Gate');
    const a = HG_SIM.create(42);
    expect(a).toEqual(HG_SIM.create(42));
    expect(a.scenarioId).toBe('halden-gate');
    expect(a.provenance.timeline).toBe('simulation');
    expect(HG_SIM.create(43)).not.toEqual(a);
  });

  it('setup: the Halcyon at an ISA traffic station on fire, the Directorate cutter across the line, the hard facts hidden', () => {
    const s = HG_SIM.create(9);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.kestrel.name).toBe('Halden Gate');
    expect(s.ships.kestrel.classification).toMatch(/ISA traffic-control station/);
    expect(s.ships.kestrel.disposition).toBe('distressed');
    expect(s.ships.cruiser.name).toBe('Caliper');
    expect(s.ships.cruiser.faction).toBe('directorate');
    for (const f of ['fire', 'hazard', 'cmdr', 'worn', 'clocks']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.mission.known).toBe(true);
    for (const c of ['brodersen', 'saalfeld', 'lindqvist', 'relief_helm', 'relief_comms', 'relief_engineering']) expect(s.characters[c], c).toBeDefined();
    const v = hv(s);
    expect(v.dieAt).toBeLessThan(v.collideAt);
    expect(v.demandAt).toBeLessThan(v.reliefAt);
    expect(v.reliefAt).toBeLessThanOrEqual(30);
  });

  it('the intro plays with objectives, and the exercise objective is labelled', () => {
    const s = startH(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['staff', 'lanes', 'line', 'watch', 'guests']);
    expect(s.objectives.find((o) => o.id === 'guests')!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/Halden Gate/);
    expect(t).toMatch(/Directorate/);
    expect(t).toMatch(/Captain/);
  });

  it('seed sweep: the fire, the hazard, the commander, the worn officer and the clocks all vary', () => {
    const seen: Record<string, Set<string | number>> = {};
    for (let i = 1; i <= 200; i++) {
      const v = hv(HG_SIM.create(i));
      for (const [k, x] of Object.entries(v)) (seen[k] ??= new Set()).add(x as string | number);
    }
    expect([...seen.fire].sort()).toEqual(['cable', 'coolant', 'core']);
    expect([...seen.hazard].sort()).toEqual(['deaf', 'drive', 'none']);
    expect([...seen.cmdr].sort()).toEqual(['anxious', 'correct', 'opportunist']);
    expect([...seen.worn].sort()).toEqual(['adeyemi', 'okafor', 'szabo']);
    for (const k of ['endurance', 'collideAt', 'breachAt', 'dieAt', 'demandAt', 'offerAt', 'reliefAt', 'staff', 'injured', 'ships', 'tension0', 'fireDead', 'crashDead']) expect(seen[k].size, k).toBeGreaterThan(1);
  });

  it('seed sweep: delegating through the XO, relieving the worn officer and speaking to Saalfeld succeeds on almost every seed', () => {
    let wins = 0;
    const ids = new Set<string>();
    for (let i = 1; i <= 40; i++) {
      const s = book(i);
      ids.add(s.outcome!.id);
      if (s.outcome?.success) wins++;
    }
    expect(wins, [...ids].join(', ')).toBeGreaterThanOrEqual(36);
  });

  it('seed sweep: one fixed plan (the smoke plan) on 60 seeds ends at least three ways, including a success', () => {
    const ids = new Set<string>();
    let wins = 0;
    for (let i = 1; i <= 60; i++) {
      const s = untilEnd(playH(startH(i), PLAN30));
      expect(s.outcome, `seed ${i}`).toBeTruthy();
      ids.add(s.outcome!.id);
      if (s.outcome!.success) wins++;
    }
    expect(ids.size, [...ids].join(', ')).toBeGreaterThanOrEqual(3);
    expect(wins).toBeGreaterThan(0);
  });

  it('seed sweep: doing nothing never succeeds and ends at least two different ways', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 40; i++) {
      const s = idle(i);
      expect(s.outcome?.success, `seed ${i}`).toBe(false);
      ids.add(s.outcome!.id);
    }
    expect(ids.size).toBeGreaterThanOrEqual(2);
  });

  it('the primary skill decides it: a captain who carries everything personally never succeeds; one who delegates usually does', () => {
    for (let i = 1; i <= 40; i++) expect(carryAll(i).outcome?.success, `seed ${i}`).toBe(false);
    let wins = 0;
    for (let i = 1; i <= 40; i++) if (byHand(i).outcome?.success) wins++;
    expect(wins).toBeGreaterThanOrEqual(34);
  });
});

describe('the officers matter', () => {
  it('Chief Okafor reads the fire in a minute and puts it out; Rask can fight a plain fire, slowly, and not a core', () => {
    const seed = seedWhere((v) => v.fire === 'coolant' && v.worn !== 'okafor');
    const a = until(P(startH(seed), 'Okafor, take the fire'), (x) => !!x.flags.fireOut, 8);
    expect(a.flags.fireOut).toBe(true);
    expect(knows(a, 'fire')).toBe(true);
    const b = until(P(startH(seed), 'Rask, take the fire'), (x) => !!x.flags.fireOut, 8);
    expect(b.counters.endTurn ?? b.turn).toBeGreaterThan(a.turn);
    const core = seedWhere((v) => v.fire === 'core');
    const c = playH(startH(core), ['Rask, take the fire', ...waits(3)]);
    expect(c.flags.fireOut).toBeFalsy();
    expect(logText(c)).toMatch(/wants the Chief/);
  });

  it('a core fire waits on the captain: the Chief holds it until the shutdown is authorised', () => {
    const seed = seedWhere((v) => v.fire === 'core' && v.worn !== 'okafor');
    const a = playH(startH(seed), ['Okafor, take the fire', ...waits(5)]);
    expect(a.flags.fireOut).toBeFalsy();
    expect(a.counters.dec_shutdown).toBeGreaterThan(0);
    const b = until(P(startH(seed), 'Okafor, take the fire', 'wait', 'Authorise the core shutdown'), (x) => !!x.flags.fireOut, 6);
    expect(b.flags.fireOut).toBe(true);
  });

  it('Ens. Adeyemi catches a failing drive himself; Lt. Varga sees it but needs the captain to send the carrier first', () => {
    const seed = seedWhere((v) => v.hazard === 'drive' && v.worn !== 'adeyemi');
    const a = playH(startH(seed), ['Adeyemi, take the lanes', 'wait']);
    expect(a.flags.driveHandled).toBe(true);
    const b = playH(startH(seed), ['Varga, take the lanes', ...waits(3)]);
    expect(b.flags.driveHandled).toBeFalsy();
    expect(b.counters.dec_drive).toBeGreaterThan(0);
  });

  it('a yacht that cannot hear lane control is reached only by a warning on every band', () => {
    const seed = seedWhere((v) => v.hazard === 'deaf' && v.worn !== 'adeyemi' && v.cmdr !== 'opportunist');
    const a = untilEnd(P(startH(seed), 'Adeyemi, take the lanes', 'Okafor, take the fire', 'Szabo, keep the line quiet', 'Doctor, take a medical team to the injured'));
    expect(a.flags.collision_deaf ?? a.flags.lanesClear).toBeTruthy();
    expect(a.flags.lanesClear).toBeFalsy();
    const b = P(startH(seed), 'Adeyemi, take the lanes', 'Broadcast a hazard warning on every band');
    expect(b.flags.broadcast).toBe(true);
  });

  it('Lt. Szabo reads Saalfeld on the line; Rask on the line raises shields and the cutter crosses', () => {
    const seed = seedWhere((v) => v.worn !== 'szabo');
    const a = playH(startH(seed), ['Szabo, keep the line quiet', 'wait', 'wait']);
    expect(knows(a, 'cmdr')).toBe(true);
    let crossed = 0;
    for (let i = 1; i <= 30; i++) if (raskLine(i).outcome?.id === 'line-crossed') crossed++;
    expect(crossed).toBeGreaterThanOrEqual(20);
    expect(playH(startH(seed), ['Rask, take the line', 'wait']).ships.halcyon.shields.raised).toBe(true);
  });

  it('Dr. Osei names the worn officer when asked, warns unasked at the end of their endurance, and relief is a named officer', () => {
    const s = playH(startH(4), ['Doctor, how is the bridge crew holding up?']);
    expect(knows(s, 'worn')).toBe(true);
    expect(logText(s)).toMatch(/Duarte|Kerr|Cho/);
    const w = hv(s).worn;
    const t = playH(s, [`Relieve ${WORN_SHORT[w]}`]);
    expect(t.flags.relievedWorn).toBe(true);
    expect(logText(t)).toMatch(/Lt\. Duarte, taking the helm|Ens\. Kerr, taking Comms|Petty Officer Cho, taking Engineering/);
  });

  it('a worn officer left at a hard front makes one mistake; relieved in time they do not', () => {
    const seed = seedWhere((v) => v.worn === 'adeyemi' && v.hazard === 'none');
    const a = playH(startH(seed), ['Adeyemi, take the lanes', ...waits(4)], false);
    expect(a.flags.wornErred).toBe(true);
    const b = playH(startH(seed), ['Adeyemi, take the lanes', 'Relieve Adeyemi', ...waits(4)], false);
    expect(b.flags.wornErred).toBeFalsy();
    expect(b.counters.own_lanes).toBe(14);
  });

  it('Cmdr. Marrow on the board covers open fronts with the right officers and makes the routine calls, but not the captain\'s', () => {
    const seed = seedWhere((v) => v.fire === 'core' && v.cmdr === 'opportunist');
    let s = playH(startH(seed), ['Marrow, you have the board', ...waits(5)], false);
    s = until(s, (x) => (x.counters.dec_offer ?? 0) > 0, 6, false);
    s = playH(s, ['wait'], false);
    expect(s.counters.own_station).toBe(6);
    expect(s.counters.own_lanes).toBe(4);
    expect(s.counters.own_line).toBe(5);
    expect(s.flags.shutdownAuth).toBe(true);
    expect(s.flags.medicsSent).toBe(true);
    expect(s.flags.offerAccepted).toBeFalsy();
    expect(logText(s)).toMatch(/not mine to answer/);
  });

  it('a joint watch needs Marrow to coordinate it: asked for by hand, it is two watches, not one', () => {
    for (let i = 1; i <= 30; i++) {
      expect(jointByHand(i).outcome?.id, `seed ${i}`).not.toBe('joint-watch');
    }
    let joint = 0;
    for (let i = 1; i <= 30; i++) if (jointPlan(i).outcome?.id === 'joint-watch') joint++;
    expect(joint).toBeGreaterThanOrEqual(15);
  });
});

describe('orders and the interpreter', () => {
  it('orders and questions reach the scenario', () => {
    const s = startH(4);
    const ctx = contextFrom(s);
    for (const o of [
      'Okafor, take the fire',
      'Adeyemi, take the lanes',
      'Szabo, keep the line quiet',
      'Marrow, you have the board',
      'Rask, take the fire',
      'Varga, take the lanes',
      'Relieve Adeyemi',
      'Authorise the core shutdown',
      'Broadcast a hazard warning on every band',
      'Send the Tarrant Rose through first',
      'Hold all traffic in the approach',
      'Evacuate the station',
      'Doctor, take a medical team to the injured',
      "Decline Saalfeld's offer",
      'Tell Saalfeld it is a fire on the station, nothing more.',
      'Ask Saalfeld to hold the traffic on his side of the gate',
      'I will take the line myself',
      'Overrule the doctor',
      'Okafor, cut the power to that cable run',
    ]) {
      const r = interpretSync(o, ctx) as { kind: string; actions?: { type: string }[] };
      expect(r, o).toMatchObject({ kind: 'actions' });
      for (const a of r.actions ?? []) expect(a.type, o).toBe('improvise');
    }
    for (const q of ['Marrow, what comes first?', 'Doctor, how is the bridge crew holding up?', 'What does Saalfeld want?'])
      expect(interpretSync(q, ctx), q).toMatchObject({ kind: 'actions', actions: [{ type: 'bridge' }] });
    expect(interpretSync('Hail the Tarrant Rose', ctx)).toMatchObject({ kind: 'actions', actions: [{ type: 'communicate', target: 'passenger' }] });
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startH(5);
    for (let i = 0; i < 20 && !s.outcome; i++) {
      for (const o of HG_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
        expect(r.kind, o).not.toBe('unrecognised');
      }
      s = playH(s, [PLAN30[i] ?? 'wait']);
    }
    for (const party of ['hail the Caliper', 'hail the station', 'hail the Tarrant Rose']) {
      const t = P(startH(5), party);
      for (const o of HG_SIM.suggestions!(t)) expect(interpretSync(o, contextFrom(t)).kind, `${party}: ${o}`).not.toMatch(/none|clarify|unrecognised/);
    }
  });

  it('on a channel to Saalfeld, plain speech goes to him', () => {
    const s = P(startH(4), 'hail the Caliper');
    const n = s.log.length;
    const t = P(s, 'It is a fire on the station, nothing more. We are not closing the gate.');
    expect(t.log.slice(n).some((e) => /Saalfeld/.test(e.speaker)), logText(t).slice(-500)).toBe(true);
    expect(t.flags.truthTold).toBe(true);
    expect(logText(t)).not.toMatch(/didn't understand/);
  });

  it('Tactical will not lock or fire on the station: it is ISA civilian staff', () => {
    const s = playH(startH(4), ['lock weapons on Halden Gate', 'fire on Halden Gate', 'wait']);
    expect(s.ships.halcyon.weapons.target ?? null).not.toBe('kestrel');
    expect(s.ships.kestrel.destroyed).toBeFalsy();
  });

  it('"begin the last watch at halden gate" during the simulation never launches anything', () => {
    const b = playH(startH(4), ['begin the last watch at halden gate']);
    expect(b.uiRequest ?? null).toBeNull();
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 8, 10, 19, 31, 44, 55];
    const cmds = [
      ['Marrow, what comes first?', 'status', 'wait', 'What does Saalfeld want?', 'Doctor, how is the bridge crew holding up?', 'options', 'objectives', 'wait'],
      ['scan the station', 'scan the area', 'scan the Caliper', 'scan the Halcyon', 'hail the station', 'Clear the power section', 'Get your people off the station', 'close the channel', ...waits(6)],
      ['hail the Caliper', 'It is a fire on the station, nothing more.', 'Hold the traffic on your side of the gate.', 'No thank you, we do not need your team aboard.', 'close the channel', ...waits(5)],
      ['hail the Tarrant Rose', 'Go through first', 'close the channel', 'Varga, scan the approach', ...waits(6)],
      ['Marrow, you have the board', 'Relieve Okafor', 'Relieve Szabo', 'Relieve Adeyemi', 'Doctor, clear him for duty', 'Overrule the doctor', ...waits(8)],
      ['xyzzy plugh', 'go ahead', 'fire', 'why?', 'do it', 'Marrow, what comes first?', 'options', 'objectives', 'help', 'status'],
      ['Okafor, take the fire', 'Okafor, take the lanes', 'Szabo, take the fire', 'Rask, take the line', 'I will take the fire myself', 'Osei, take the lanes', 'Duarte, take the lanes', 'Kerr, take the line', ...waits(6)],
      ['Okafor, cut the power to that cable run', 'Okafor, vent the power section', 'Authorise the core shutdown', 'Broadcast a hazard warning on every band', 'Hold all traffic in the approach', 'Tractor the Tarrant Rose through', ...waits(6)],
      ['Tell Saalfeld everything is fine, just a routine drill.', 'Tell Saalfeld to back off or we will fire.', ...waits(8)],
      ['target the Caliper', 'red alert', 'raise shields', 'arm weapons', 'wait', 'wait'],
      ['tractor the station', 'beam the station crew aboard', 'evacuate the station', 'repair the station suppression system', 'send a medical team to the station', 'wait'],
      ["Accept Saalfeld's offer", 'Leave the gate'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playH(startH(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed} ${c[0]}`).not.toMatch(LEAK);
        const bad = /\[missing|\bthe the\b|\ba the\b|undefined/i.exec(text) ?? /\bNaN\b/.exec(text);
        expect(bad ? `[${bad[0]}] ` + text.slice(Math.max(0, bad.index - 60), bad.index + 60) : null, `seed ${seed} ${c[0]}`).toBeNull();
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30 || !!s.flags.jumped || !!s.flags.leftReach).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
        expect(s.ships.halcyon.souls).toBeGreaterThanOrEqual(212);
        expect(s.relations.tension).toBeGreaterThanOrEqual(0);
        expect(s.relations.tension).toBeLessThanOrEqual(100);
      }
    }
  });

  it("the smoke test's plan on the smoke seed reaches The Gate Held in the engine", () => {
    const s = untilEnd(playH(startH(SMOKE_SEED), PLAN30));
    expect(s.outcome?.id, logText(s).slice(-800)).toBe('gate-held');
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(untilEnd(coverAll(startH(seed))).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = book(7);
    expect(knows(s, 'worn')).toBe(true);
    expect(s.facts.worn.discoveredTurn).not.toBeNull();
    expect(Object.values(HG_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id).sort()).toEqual(['mission', 'passenger_identity']);
  });
});
