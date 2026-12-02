/** Training Simulation 024 — scenario shape, seed sweep, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { HB_SIM, LEAK, P, byBook, hon, knows, logText, playH, prepare, seedWhere, startH, toTurn, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/honour/setup';
import { settled } from '../../src/scenarios/honour/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(HB_SIM.title).toBe(SCENARIO_TITLE);
    expect(HB_SIM.title).toBe('Training Simulation 024: Honour Bound');
    const a = HB_SIM.create(42);
    expect(a).toEqual(HB_SIM.create(42));
    expect(a.scenarioId).toBe('honour-bound');
    expect(a.provenance.timeline).toBe('simulation');
    expect(HB_SIM.create(43)).not.toEqual(a);
  });

  it('setup: a clan courser at the far end of the lane, an unarmed witness ship, the custom and the man hidden', () => {
    const s = HB_SIM.create(9);
    expect(s.ships.kestrel.name).toBe('Stormcairn');
    expect(s.ships.kestrel.classification).toMatch(/Saradai clan courser/);
    expect(s.ships.cruiser.name).toBe('Remembrance');
    expect(s.ships.cruiser.classification).toMatch(/Saradai witness transport/);
    expect(s.ships.cruiser.systems.weapons.health).toBe(0);
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    for (const f of ['custom', 'form', 'offence', 'resolve']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.challenge.known).toBe(true);
    expect(s.characters.idaro).toBeDefined();
    expect(s.characters.hythe).toBeDefined();
    const v = hon(s);
    expect(v.markAt - v.runAt).toBeGreaterThanOrEqual(4);
  });

  it('the intro plays with objectives, and the exercise objectives are labelled', () => {
    const s = startH(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['honour', 'lives', 'custom', 'amends']);
    for (const id of ['custom', 'amends']) expect(s.objectives.find((o) => o.id === id)!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/the ISA/);
    expect(t).toMatch(/Captain/);
  });

  it('seed sweep: the custom, the man, the form, the offence, the Arbiter, the clocks and the numbers all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 120; i++) {
      const v = hon(HB_SIM.create(i));
      add('custom', v.custom);
      add('resolve', v.resolve);
      add('form', v.form);
      add('offence', v.offence);
      add('temper', v.temper);
      add('run', v.runAt);
      add('gap', v.markAt - v.runAt);
      add('study', v.studyTurns);
      add('clan', v.clan);
      add('witness', v.witness);
      add('toll', v.toll);
    }
    expect(sets.custom.size).toBe(3);
    expect(sets.resolve.size).toBe(3);
    expect(sets.form.size).toBe(3);
    expect(sets.offence.size).toBe(3);
    expect(sets.temper.size).toBe(2);
    expect(sets.run.size).toBe(3);
    expect(sets.gap.size).toBe(2);
    expect(sets.study.size).toBe(2);
    expect(sets.clan.size).toBeGreaterThanOrEqual(10);
    expect(sets.witness.size).toBeGreaterThanOrEqual(8);
    expect(sets.toll.size).toBeGreaterThanOrEqual(5);
  });

  it('seed sweep: the same plan (stop dead at the mark) ends differently across seeds', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 60; i++) {
      let s = prepare(i);
      s = toTurn(s, hon(s).markAt - 2, false);
      ids.add(untilEnd(P(s, 'all stop'), false).outcome!.id);
    }
    expect(ids.has('sanctioned-draw')).toBe(true);
    expect(ids.has('honour-lost')).toBe(true);
    expect(ids.size).toBeGreaterThanOrEqual(3);
  });

  it('seed sweep: doing nothing never succeeds, and the by-the-book plan succeeds on every seed tried', () => {
    for (let i = 1; i <= 60; i++) {
      expect(untilEnd(startH(i), false).outcome!.success, `nothing seed ${i}`).toBe(false);
      const b = byBook(i);
      expect(b.outcome?.success, `book seed ${i}: ${logText(b).slice(-600)}`).toBe(true);
    }
  });

  it('Szabo is the way in: the custom and the apology form come from her study, not from the Arbiter of a strict seed', () => {
    const strict = seedWhere((v) => v.temper === 'strict');
    let s = P(startH(strict), 'hail the Remembrance', 'Arbiter, what does the custom ask of a ship at the mark?');
    expect(knows(s, 'custom')).toBe(false);
    s = P(s, 'close the channel', 'Szabo, study the custom');
    s = toTurn(s, s.turn + hon(s).studyTurns + 1);
    expect(knows(s, 'custom')).toBe(true);
    expect(knows(s, 'form')).toBe(true);
    const kindly = seedWhere((v) => v.temper === 'kindly');
    const k = P(startH(kindly), 'hail the Remembrance', 'Arbiter, what does the custom ask of a ship at the mark?');
    expect(knows(k, 'custom')).toBe(true);
    expect(knows(k, 'form')).toBe(false);
  });

  it("Szabo reads the man only once she has heard him", () => {
    let s = P(startH(5), 'Szabo, is he bluffing?');
    expect(knows(s, 'resolve')).toBe(false);
    s = P(s, 'hail the Stormcairn', 'close the channel', 'Szabo, is he bluffing?');
    expect(knows(s, 'resolve')).toBe(true);
    expect(s.flags.readEarly).toBe(true);
  });
});

describe('orders, refusals and guards', () => {
  it('orders and questions reach the scenario', () => {
    const s = startH(4);
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    for (const o of ['Szabo, study the custom', 'hold course', 'all stop', 'break off', 'turn to starboard', 'turn to port', 'Adeyemi, break at the last second if he does not', 'broadcast to both ships: we are sorry', 'Varga, build them a new beacon', 'tell the Arbiter we accept the challenge'])
      expect(interpretSync(o, ctx), o).toMatchObject(imp);
    for (const q of ['what did we do to offend them?', 'Szabo, is he bluffing?', 'what does the custom ask of us?', 'Marrow, what do you recommend?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startH(5);
    for (let i = 0; i < 16 && !s.outcome; i++) {
      for (const o of HB_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
      }
      s = playH(s, [i === 1 ? 'Szabo, study the custom' : i === 2 ? 'hail the Stormcairn' : 'wait']);
    }
  });

  it('Tactical refuses to fire on the witness ship, and nothing is fired', () => {
    const s = playH(startH(4), ['fire on the Remembrance']);
    expect(s.flags.shotsFired ?? false).toBe(false);
    expect(s.ships.cruiser.destroyed).toBe(false);
    expect(s.outcome).toBeNull();
  });

  it('a several-sentence speech on an open channel is one utterance with one reply', () => {
    const s = P(startH(6), 'hail the Remembrance');
    const n = s.log.length;
    const t = P(s, 'Arbiter, we mean no disrespect. We want to understand. What did our ship do?');
    const replies = t.log.slice(n).filter((e) => /Hythe/.test(e.speaker));
    expect(replies.length).toBe(1);
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 10, 19, 31, 44, 55, 66, 77];
    const cmds = [
      ['Szabo, study the custom', 'what did we do to offend them?', 'hail the Stormcairn', 'close the channel', 'Szabo, is he bluffing?', 'wait', 'wait', 'all stop', 'turn to starboard', 'break off'],
      ['scan the Stormcairn', 'scan the area', 'scan the Remembrance', 'hail the Stormcairn', 'What did we do to offend you?', 'We accept the challenge.', 'close the channel', 'hail the Remembrance', 'what does the custom ask?', 'close the channel'],
      ['hail the Stormcairn', 'You are a coward and a fool.', 'close the channel', 'red alert', 'raise shields', 'lock weapons on the Stormcairn', 'wait', 'wait'],
      ['broadcast to both ships: we are sorry', 'broadcast to both ships: we are sorry', 'broadcast to both ships: we are sorry', 'hold course', 'hold course'],
      ['Adeyemi, break at the last second if he does not', 'hold course', ...waits(14)],
      ['xyzzy plugh', 'go ahead', 'fire on the Remembrance', 'why?', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help', 'status'],
      ['Varga, build them a new beacon', 'all stop', 'lower shields', 'turn to port', 'turn to starboard', 'all stop', 'break off'],
      ['leave the lane'],
      ['retreat from the lane', 'wait', 'wait'],
      ['target the Stormcairn', 'fire', 'fire'],
      ['hail the Remembrance', 'Arbiter, stay the run; he is grieving.', 'Arbiter, we refuse the challenge.'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playH(startH(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed} ${c[0]}`).not.toMatch(LEAK);
        expect(text).not.toMatch(/\[missing|the the\b|a the\b|\bthe The\b|Saradai'[^s]|undefined|NaN/i);
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
        if (!s.flags.collided && !s.flags.firedInLane) expect(s.ships.halcyon.souls).toBe(212);
      }
    }
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(byBook(seed).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = prepare(6);
    expect(knows(s, 'custom')).toBe(true);
    expect(s.facts.custom.discoveredTurn).not.toBeNull();
    expect(Object.values(HB_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id)).toEqual(['challenge']);
  });
});
