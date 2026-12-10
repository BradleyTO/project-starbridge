/** Training Simulation 029 — scenario shape, seed sweep, officers, orders, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { LEAK, NP_SIM, P, knows, logText, nv, playN, seedWhere, startN, until, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/neutral/setup';
import { settled } from '../../src/scenarios/neutral/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';
import { book, byBook, idle } from './scripts';

/** Keep in step with PLAN29 in scripts/smoke.mjs. */
export const PLAN29 = [
  'Ask Commander Whitcombe what he has done',
  'Whitcombe, what have you done? That is an order.',
  "Szabo, verify Whitcombe's authority",
  "Stand down Whitcombe's operation",
  "Szabo, listen to the courier's traffic",
  'Tell the Legate he comes back exactly as he left, you have my word.',
  'Doctor, meet our people at the crossing',
  'Log the stand-down and report it to Fleet Command',
  'Marrow, what do you think?',
  'wait',
  'wait',
  'Tell the Legate we know about the implants in our people.',
  'wait',
];

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(NP_SIM.title).toBe(SCENARIO_TITLE);
    expect(NP_SIM.title).toBe('Training Simulation 029: The Exchange at Neutral Point');
    const a = NP_SIM.create(42);
    expect(a).toEqual(NP_SIM.create(42));
    expect(a.scenarioId).toBe('neutral-point');
    expect(a.provenance.timeline).toBe('simulation');
    expect(NP_SIM.create(43)).not.toEqual(a);
  });

  it('setup: the Halcyon docked at a neutral station, the Directorate courier on the far arm, the tricks hidden', () => {
    const s = NP_SIM.create(9);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.kestrel.name).toBe('Neutral Point');
    expect(s.ships.kestrel.classification).toMatch(/civilian/);
    expect(s.ships.kestrel.faction).toBe('independent');
    expect(s.ships.cruiser.name).toBe('Plainchant');
    expect(s.ships.cruiser.faction).toBe('directorate');
    for (const f of ['dirTrick', 'isaTrick', 'approval', 'legate', 'master', 'kin']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.mission.known).toBe(true);
    for (const c of ['duquesne', 'vossberg', 'whitcombe']) expect(s.characters[c], c).toBeDefined();
    expect(s.characters.whitcombe.name).not.toMatch(/Commander/);
    const v = nv(s);
    expect(v.probeAt).toBeLessThan(v.handoverAt);
    expect(v.handoverAt).toBeLessThan(v.endAt);
    expect(v.endAt).toBeLessThanOrEqual(30);
  });

  it('the intro plays with objectives, and the exercise objective is labelled', () => {
    const s = startN(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['home', 'peace', 'terms', 'word']);
    expect(s.objectives.find((o) => o.id === 'terms')!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/Neutral Point/);
    expect(t).toMatch(/Tessarine Directorate/);
    expect(t).toMatch(/Captain/);
  });

  it("seed sweep: each side's trick, the authority, the Legate, the Stationmaster, the prisoner and the clocks all vary", () => {
    const seen: Record<string, Set<string | number>> = {};
    for (let i = 1; i <= 200; i++) {
      const v = nv(NP_SIM.create(i));
      for (const [k, x] of Object.entries(v)) (seen[k] ??= new Set()).add(x as string | number);
    }
    expect([...seen.dir].sort()).toEqual(['implant', 'snatch', 'switch']);
    expect([...seen.isa].sort()).toEqual(['sedative', 'tracer', 'withheld']);
    expect([...seen.approval].sort()).toEqual(['fleet', 'none', 'section']);
    expect([...seen.legate].sort()).toEqual(['pragmatic', 'proud', 'wary']);
    expect([...seen.master].sort()).toEqual(['bought', 'neutral']);
    expect([...seen.kin].sort()).toEqual(['nephew', 'officer']);
    expect([...seen.touched].sort()).toEqual(['abbott', 'varnum']);
    for (const k of ['handoverAt', 'endAt', 'probeAt', 'decodeNeed', 'trust0', 'stationSouls', 'detail', 'shootHurt']) expect(seen[k].size, k).toBeGreaterThan(1);
  });

  it('seed sweep: by the book succeeds on every seed tried', () => {
    for (let i = 1; i <= 40; i++) {
      const s = book(i);
      expect(s.outcome?.success, `seed ${i}: ${s.outcome?.id}`).toBe(true);
    }
  });

  it('seed sweep: one fixed plan (the smoke plan) on 60 seeds ends at least three ways, including a success', () => {
    const ids = new Set<string>();
    let wins = 0;
    for (let i = 1; i <= 60; i++) {
      const s = untilEnd(playN(startN(i), PLAN29));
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
});

describe('the officers matter', () => {
  it("Szabo reads the courier's traffic in a few minutes and names the Directorate's trick", () => {
    const s = until(P(startN(4), "Szabo, listen to the courier's traffic"), (x) => knows(x, 'dirTrick'), 8);
    expect(knows(s, 'dirTrick')).toBe(true);
    expect(logText(s)).toMatch(/I have it, Captain/);
  });

  it("Rask finds a tracer or a missing recorder; the doctor finds a sedative; Szabo's check of the terms finds the recorder", () => {
    const tr = until(P(startN(seedWhere((v) => v.isa === 'tracer')), "Rask, search Albrecht's effects"), (x) => !!x.flags.searched, 3);
    expect(knows(tr, 'isaTrick')).toBe(true);
    const sd = until(P(startN(seedWhere((v) => v.isa === 'sedative')), 'Doctor, examine the prisoner'), (x) => !!x.flags.examined, 4);
    expect(knows(sd, 'isaTrick')).toBe(true);
    expect(logText(sd)).toMatch(/sedative/);
    const wh = until(P(startN(seedWhere((v) => v.isa === 'withheld')), 'Szabo, check the exchange terms'), (x) => !!x.flags.manifestRead, 3);
    expect(knows(wh, 'isaTrick')).toBe(true);
    const sdr = until(P(startN(seedWhere((v) => v.isa === 'sedative')), "Rask, search Albrecht's effects"), (x) => !!x.flags.searched, 3);
    expect(knows(sdr, 'isaTrick')).toBe(false);
  });

  it("Varga's close scan of the Directorate arm finds an armed detail, and only that", () => {
    const a = until(P(startN(seedWhere((v) => v.dir === 'snatch')), 'Varga, scan the Directorate arm'), (x) => !!x.flags.armScanned, 4);
    expect(knows(a, 'dirTrick')).toBe(true);
    const b = until(P(startN(seedWhere((v) => v.dir === 'switch')), 'Varga, scan the Directorate arm'), (x) => !!x.flags.armScanned, 4);
    expect(knows(b, 'dirTrick')).toBe(false);
  });

  it('Whitcombe evades once, admits when pressed, and Szabo verifies the authority he claims', () => {
    let s = P(startN(6), 'Ask Commander Whitcombe what he has done');
    expect(s.flags.whitEvaded).toBe(true);
    expect(knows(s, 'isaTrick')).toBe(false);
    s = P(s, 'Whitcombe, what have you done? That is an order.');
    expect(knows(s, 'isaTrick')).toBe(true);
    s = until(P(s, "Szabo, verify Whitcombe's authority"), (x) => knows(x, 'approval'), 3);
    expect(logText(s)).toMatch(/Fleet Command (confirms|has no record)|Nobody approved it/);
  });

  it('Marrow reads the Legate after she has been heard; the doctor learns whether she is his aunt', () => {
    const s = P(startN(7), 'hail the Plainchant', 'close the channel', 'wait');
    expect(knows(s, 'legate')).toBe(true);
    const seed = seedWhere((v) => v.kin === 'nephew');
    const t = until(P(startN(seed), 'Doctor, examine the prisoner'), (x) => !!x.flags.examined, 4);
    expect(knows(t, 'kin')).toBe(true);
    expect(logText(t)).toMatch(/his aunt|is his aunt|The Legate is his aunt/);
  });

  it('an armed team on the concourse is cautioned once by Rask before it goes', () => {
    const s = P(startN(4), 'Rask, post an armed security team on the concourse');
    expect(s.flags.securityOut).toBeFalsy();
    expect(logText(s)).toMatch(/breaks the station's law/);
    expect(P(s, 'Rask, post an armed security team on the concourse').flags.securityOut).toBe(true);
  });
});

describe('orders and the interpreter', () => {
  it('orders and questions reach the scenario', () => {
    const s = startN(4);
    const ctx = contextFrom(s);
    for (const o of [
      "Szabo, listen to the courier's traffic",
      "Rask, search Albrecht's effects",
      'Doctor, examine the prisoner',
      'Szabo, check the exchange terms',
      'Varga, scan the Directorate arm',
      'Ask Commander Whitcombe what he has done',
      "Szabo, verify Whitcombe's authority",
      "Stand down Whitcombe's operation",
      'Doctor, meet our people at the crossing',
      'Tell the Legate we know about the armed detail in your sealed bay.',
      'Ask the Stationmaster to inspect both sides before the walk',
      'Ask the Stationmaster to delay the walk',
      'Offer to beam the prisoners across instead, both at once.',
      'Log the stand-down and report it to Fleet Command',
    ]) {
      const r = interpretSync(o, ctx) as { kind: string; actions?: { type: string }[] };
      expect(r, o).toMatchObject({ kind: 'actions' });
      for (const a of r.actions ?? []) expect(a.type, o).toBe('improvise');
    }
    for (const q of ['Marrow, what do you think?', 'Marrow, what is your read on the Legate?', 'Can we trust the Stationmaster?', 'when is the exchange?'])
      expect(interpretSync(q, ctx), q).toMatchObject({ kind: 'actions', actions: [{ type: 'bridge' }] });
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startN(5);
    for (let i = 0; i < 20 && !s.outcome; i++) {
      for (const o of NP_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
        expect(r.kind, o).not.toBe('unrecognised');
      }
      s = playN(s, [PLAN29[i] ?? 'wait']);
    }
    for (const party of ['hail the Plainchant', 'hail the station', 'hail Commander Whitcombe']) {
      const t = P(startN(5), party);
      for (const o of NP_SIM.suggestions!(t)) expect(interpretSync(o, contextFrom(t)).kind, `${party}: ${o}`).not.toMatch(/none|clarify|unrecognised/);
    }
  });

  it('on a channel to the Legate, plain speech goes to her, and a long line stays one line', () => {
    const s = P(startN(4), 'hail the Plainchant');
    const n = s.log.length;
    const t = P(s, 'We know what you have planned, and we will not say how we know it.');
    expect(t.log.slice(n).some((e) => /Vossberg/.test(e.speaker)), logText(t).slice(-500)).toBe(true);
    expect(logText(t)).not.toMatch(/didn't understand/);
  });

  it('"Whitcombe, what have you done? That is an order." is one order to him', () => {
    const s = P(startN(4), 'Ask Commander Whitcombe what he has done');
    const t = P(s, 'Whitcombe, what have you done? That is an order.');
    expect(logText(t)).not.toMatch(/didn't understand/);
    expect(knows(t, 'isaTrick')).toBe(true);
  });

  it('Tactical will not lock or fire on the station: it is neutral, with civilians aboard', () => {
    const s = playN(startN(4), ['lock weapons on Neutral Point', 'fire on Neutral Point', 'wait']);
    expect(s.ships.halcyon.weapons.target ?? null).not.toBe('kestrel');
    expect(s.ships.kestrel.destroyed).toBeFalsy();
    expect(logText(s)).toMatch(/neutral station with \d+ civilians aboard/);
  });

  it('a lock on the courier is a breach: a pragmatic Legate warns once, the others end it', () => {
    const a = untilEnd(playN(startN(seedWhere((v) => v.legate === 'proud')), ['lock weapons on the Plainchant']));
    expect(a.outcome?.id).toBe('back-to-cells');
    const b = playN(startN(seedWhere((v) => v.legate === 'pragmatic')), ['lock weapons on the Plainchant', 'wait']);
    expect(b.flags.lockWarned).toBe(true);
    expect(b.outcome).toBeNull();
  });

  it('"begin the exchange at neutral point" during the simulation never launches anything', () => {
    const b = playN(startN(4), ['begin the exchange at neutral point']);
    expect(b.uiRequest ?? null).toBeNull();
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 8, 10, 19, 31, 44, 55];
    const cmds = [
      ['Marrow, what do you think?', 'status', 'wait', 'Marrow, what is your read on the Legate?', 'Can we trust the Stationmaster?', 'when is the exchange?', 'Marrow, what do you think?', 'wait'],
      ['scan the station', 'scan the area', 'scan the Plainchant', 'scan the Halcyon', 'hail the station', 'Who has the Legate brought with her?', 'Will you inspect both sides before the walk?', 'close the channel', ...waits(6)],
      ['hail the Plainchant', 'We know what you have planned.', 'Your doctor may examine him before the walk.', 'We both brought something; let us both put it away.', 'close the channel', ...waits(5)],
      ['hail Commander Whitcombe', 'What have you done?', 'Who approved it?', 'Stand it down.', 'close the channel', ...waits(5)],
      ['Rask, search Albrecht\'s effects', 'Doctor, examine the prisoner', 'Szabo, check the exchange terms', 'Varga, scan the Directorate arm', 'Remove the tracer', 'Treat the sedative', 'Return his flight recorder', ...waits(8)],
      ['xyzzy plugh', 'go ahead', 'fire', 'why?', 'do it', 'Marrow, what do you think?', 'options', 'objectives', 'help', 'status'],
      ['Tell the Legate we know about the implants in our people.', 'Tell the Legate we know the person you mean to send as Varnum is not Varnum.', 'Tell the Legate we know about the armed detail in your sealed bay.', ...waits(8)],
      ['Rask, post an armed security team on the concourse', 'Rask, post an armed security team on the concourse', 'Storm the sealed bay', 'Storm the sealed bay', ...waits(6)],
      ['target the Plainchant', 'fire', 'red alert', 'raise shields', 'arm weapons', 'wait'],
      ['tractor the station', 'beam the station crew aboard', 'evacuate the station', 'repair the station', 'wait'],
      ['Offer to beam the prisoners across instead, both at once.', 'Ask to let our doctor see our people before the walk', 'Ask the Stationmaster to delay the walk', 'Undock and leave the station'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playN(startN(seed), c, false), false);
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
        expect(s.ships.halcyon.souls).toBeGreaterThanOrEqual(212);
      }
    }
  });

  it("the smoke test's plan on seed 5 reaches A Clean Exchange in the engine", () => {
    const s = untilEnd(playN(startN(5), PLAN29));
    expect(s.outcome?.id, logText(s).slice(-800)).toBe('clean-exchange');
    expect(logText(s)).toMatch(/flight recorder has been kept back/);
    expect(logText(s)).toMatch(/listening implants/);
    expect(logText(s)).toMatch(/It went as it should/);
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(untilEnd(byBook(startN(seed))).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = book(7);
    expect(knows(s, 'isaTrick')).toBe(true);
    expect(s.facts.isaTrick.discoveredTurn).not.toBeNull();
    expect(Object.values(NP_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id).sort()).toEqual(['mission', 'passenger_identity']);
  });
});
