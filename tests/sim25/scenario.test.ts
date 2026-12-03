/** Training Simulation 025 — scenario shape, seed sweep, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { LEAK, OR_SIM, P, byBook, knows, logText, orl, playO, prepare, seedWhere, startO, until, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/oriel/setup';
import { settled } from '../../src/scenarios/oriel/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(OR_SIM.title).toBe(SCENARIO_TITLE);
    expect(OR_SIM.title).toBe('Training Simulation 025: Shards of Oriel');
    const a = OR_SIM.create(42);
    expect(a).toEqual(OR_SIM.create(42));
    expect(a.scenarioId).toBe('shards-of-oriel');
    expect(a.provenance.timeline).toBe('simulation');
    expect(OR_SIM.create(43)).not.toEqual(a);
  });

  it('setup: an ISA lander on the ice, a Directorate science vessel with soldiers, the archive and the orders hidden', () => {
    const s = OR_SIM.create(9);
    expect(s.ships.kestrel.name).toBe('Lapwing');
    expect(s.ships.kestrel.classification).toMatch(/ISA survey lander/);
    expect(s.ships.cruiser.name).toBe('Axiom');
    expect(s.ships.cruiser.classification).toMatch(/Directorate science vessel/);
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    for (const f of ['rhythm', 'source', 'nature', 'theirs', 'doctored', 'orders']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.find.known).toBe(true);
    for (const c of ['prentice', 'falk', 'steiner']) expect(s.characters[c], c).toBeDefined();
    const v = orl(s);
    expect(v.crestAt - v.moveAt).toBeGreaterThanOrEqual(4);
    expect(v.sampleAt).toBeLessThan(v.moveAt + 1);
  });

  it('the intro plays with objectives, and the exercise objective is labelled', () => {
    const s = startO(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['lives', 'archive', 'claim', 'evidence']);
    expect(s.objectives.find((o) => o.id === 'evidence')!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/the ISA/);
    expect(t).toMatch(/Captain/);
  });

  it('seed sweep: what the archive is, the Savant, the orders, the lean, the clocks and the numbers all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 150; i++) {
      const v = orl(OR_SIM.create(i));
      add('nature', v.nature);
      add('savant', v.savant);
      add('orders', v.orders);
      add('lean', v.lean);
      add('crest', v.crestAt);
      add('move', v.crestAt - v.moveAt);
      add('sample', v.sampleAt);
      add('evac', v.evacTurns);
      add('read', v.readTurns);
      add('team', v.team);
      add('soldiers', v.soldiers);
    }
    expect(sets.nature.size).toBe(3);
    expect(sets.savant.size).toBe(3);
    expect(sets.orders.size).toBe(3);
    expect(sets.lean.size).toBe(2);
    expect(sets.crest.size).toBe(4);
    expect(sets.move.size).toBe(3);
    expect(sets.sample.size).toBe(4);
    expect(sets.evac.size).toBe(2);
    expect(sets.read.size).toBe(2);
    expect(sets.team.size).toBeGreaterThanOrEqual(5);
    expect(sets.soldiers.size).toBeGreaterThanOrEqual(6);
  });

  it('seed sweep: the same plan (stop the sample, wait it out) ends differently across seeds', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 60; i++) ids.add(untilEnd(P(startO(i), 'hail the Lapwing', 'Do not cut a sample.', 'close the channel'), false).outcome!.id);
    expect(ids.has('asleep-and-whole')).toBe(true);
    expect(ids.has('the-pulse')).toBe(true);
    expect(ids.size).toBeGreaterThanOrEqual(3);
  });

  it('seed sweep: doing nothing never succeeds, and the by-the-book plan succeeds on every seed tried', () => {
    for (let i = 1; i <= 80; i++) {
      expect(untilEnd(startO(i), false).outcome!.success, `nothing seed ${i}`).toBe(false);
      const b = byBook(i);
      expect(b.outcome?.success, `book seed ${i}: ${logText(b).slice(-600)}`).toBe(true);
    }
  });

  it('Varga is the way in: a lean is not a finding, and the finding needs readings of the ship\'s own', () => {
    const wrong = seedWhere((v) => v.lean === 'wrong' && v.nature !== 'library');
    let s = P(startO(wrong), 'Varga, study the archive');
    s = until(s, (x) => !!x.flags.e1, 5);
    expect(knows(s, 'nature')).toBe(false);
    expect(logText(s)).toMatch(/That is a lean, not a finding/);
    s = P(s, 'hail the Lapwing', 'Place instruments on the shards.', 'close the channel');
    s = until(s, (x) => knows(x, 'nature'), 5);
    expect(knows(s, 'nature')).toBe(true);
    const theirsOnly = P(startO(seedWhere((v) => v.savant === 'agent')), 'hail the Axiom', 'Savant Falk, what do your scans show?');
    expect(knows(theirsOnly, 'nature')).toBe(false);
  });

  it('boosting the sensors shortens the study', () => {
    const slow = seedWhere((v) => v.readTurns === 3);
    let s = P(startO(slow), 'boost the sensors', 'Varga, study the archive');
    s = P(s, 'wait');
    expect(s.flags.e1, logText(s).slice(-800)).toBe(true);
  });
});

describe('orders, refusals and guards', () => {
  it('orders and questions reach the scenario', () => {
    const s = startO(4);
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    for (const o of ['Varga, study the archive', 'tell the dig team to place instruments on the shards', 'tell the dig team not to cut a sample', "Szabo, listen to the Axiom's traffic", 'order the dig team out of the cavern', 'share our readings with Major Steiner', 'propose a joint expedition to Major Steiner', 'Okafor, feed power to the archive', 'Varga, record everything it sends', 'tell the dig team to pull the tuning shard'])
      expect(interpretSync(o, ctx), o).toMatchObject(imp);
    for (const q of ['Varga, what is it?', 'what are the Major\'s orders?', 'how long until it crests?', 'Marrow, what do you recommend?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startO(5);
    for (let i = 0; i < 18 && !s.outcome; i++) {
      for (const o of OR_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
      }
      s = playO(s, [i === 1 ? 'Varga, study the archive' : i === 2 ? 'tell the dig team not to cut a sample' : i === 3 ? 'tell the dig team to place instruments on the shards' : 'wait']);
    }
  });

  it('Tactical refuses to fire on the archive, and nothing is fired', () => {
    const s = playO(startO(4), ['fire on the archive']);
    expect(s.flags.firedOnAxiom ?? false).toBe(false);
    expect(s.outcome).toBeNull();
    expect(logText(s)).toMatch(/I will not fire on the archive/);
  });

  it('on the Axiom channel, the Major answers when he is named and the Savant otherwise', () => {
    const s = P(prepare(seedWhere((v) => v.savant === 'scholar')), 'hail the Axiom');
    const n = s.log.length;
    const t = P(s, 'Major Steiner, we share our readings with you.');
    expect(t.log.slice(n).some((e) => /Steiner/.test(e.speaker))).toBe(true);
    const u = P(s, 'Savant, what do your scans show?');
    expect(u.log.slice(n).some((e) => /Falk/.test(e.speaker))).toBe(true);
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 10, 19, 31, 44, 55, 66, 77];
    const cmds = [
      ['Varga, study the archive', 'hail the Lapwing', 'Do not cut a sample.', 'Place instruments on the shards.', 'What is it?', 'close the channel', 'wait', 'wait', 'Varga, what is it?', 'how long until it crests?'],
      ['scan the Lapwing', 'scan the area', 'scan the Axiom', 'hail the Axiom', 'What do your scans show?', 'What are your orders?', 'Major Steiner, what are your orders?', 'close the channel'],
      ['hail the Axiom', 'Oriel belongs to the ISA. Leave or we will fire.', 'close the channel', 'red alert', 'raise shields', 'lock weapons on the Axiom', 'wait', 'wait'],
      ['broadcast to all ships: we share our readings', 'broadcast to all ships: propose a joint expedition', 'wait', 'wait'],
      ['Okafor, feed power to the archive', 'Varga, record everything it sends', ...waits(14)],
      ['xyzzy plugh', 'go ahead', 'fire on the archive', 'why?', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help', 'status'],
      ['beam the archive aboard', 'beam the dig team aboard', 'wait', 'wait'],
      ['leave orbit'],
      ['hail the Lapwing', 'Get out of the cavern now.', 'Pull the tuning shard.', 'close the channel', 'wait', 'wait'],
      ['target the Axiom', 'fire', 'fire'],
      ['hail the Axiom', 'Savant, we share our readings.', 'Major Steiner, I propose a joint expedition.', 'Major, your soldiers must not cut it.', 'close the channel'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playO(startO(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed} ${c[0]}`).not.toMatch(LEAK);
        expect(text).not.toMatch(/\[missing|the the\b|a the\b|\bthe The\b|undefined|NaN/i);
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
        if (!s.flags.firedOnAxiom) expect(s.ships.halcyon.souls).toBe(212);
      }
    }
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(byBook(seed).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = prepare(6);
    expect(knows(s, 'nature')).toBe(true);
    expect(s.facts.nature.discoveredTurn).not.toBeNull();
    expect(Object.values(OR_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id)).toEqual(['find']);
  });
});
