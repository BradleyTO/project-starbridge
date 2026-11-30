/** Training Simulation 022 — scenario shape, seed sweep, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { EX_SIM, LEAK, byBook, exo, knows, logText, nameOf, playX, startX, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE, SHIP_KEYS } from '../../src/scenarios/exodus/setup';
import { settled } from '../../src/scenarios/exodus/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(EX_SIM.title).toBe(SCENARIO_TITLE);
    expect(EX_SIM.title).toMatch(/^Training Simulation 022: /);
    const a = EX_SIM.create(42);
    const b = EX_SIM.create(42);
    expect(a).toEqual(b);
    expect(a.scenarioId).toBe('exodus-cinder-vale');
    expect(a.provenance.timeline).toBe('simulation');
    expect(EX_SIM.create(43)).not.toEqual(a);
  });

  it('setup: nine civilian ships, nothing counted, the window and the lies hidden', () => {
    const s = EX_SIM.create(9);
    const v = exo(s);
    expect(s.ships.kestrel.classification).toMatch(/refugee convoy/i);
    expect(s.ships.cruiser.classification).toMatch(/ore barge/i);
    expect(s.ships.halcyon.souls).toBe(212);
    for (const f of ['board', 'window', 'echo', 'soulLie', 'cargoLie', ...SHIP_KEYS.map((k) => `count_${k}`)]) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.exodus.known).toBe(true);
    expect(v.soulLiar).not.toBe(v.cargoLiar);
    expect(v.claim[v.soulLiar]).toBeGreaterThan(v.souls.mossback);
    expect(v.souls[v.soulLiar]).toBeLessThan(v.souls.mossback);
    expect(v.speed.mossback).toBe(3);
  });

  it('the intro plays to yellow alert with objectives, and the exercise objective is labelled', () => {
    const s = startX(3);
    expect(s.alert).toBe('yellow');
    expect(s.objectives.map((o) => o.id)).toEqual(['convoy', 'ship', 'count', 'order']);
    expect(s.objectives.find((o) => o.id === 'count')!.text).toMatch(/^Exercise objective/);
    expect(logText(s)).not.toMatch(LEAK);
    expect(logText(s)).not.toMatch(/Agency/);
  });

  it('seed sweep: the window, the liars, the cargo master, the convoy nerve, speeds and counts all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 80; i++) {
      const v = exo(EX_SIM.create(i));
      add('window', v.window);
      add('soul', v.soulLiar);
      add('cargo', v.cargoLiar);
      add('temper', v.cargoTemper);
      add('nerve', v.nerve);
      add('moss', v.souls.mossback);
      add('fast', SHIP_KEYS.filter((k) => v.speed[k] >= 8).join(','));
      add('close', v.closeAt);
    }
    expect(sets.window.size).toBe(3);
    expect(sets.soul.size).toBe(4);
    expect(sets.cargo.size).toBe(4);
    expect(sets.temper.size).toBe(2);
    expect(sets.nerve.size).toBe(2);
    expect(sets.close.size).toBe(3);
    expect(sets.moss.size).toBeGreaterThanOrEqual(6);
    expect(sets.fast.size).toBeGreaterThanOrEqual(5);
  });

  it('seed sweep: the same plan (tow the Mossback and nothing else) ends differently across seeds', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 40; i++) ids.add(untilEnd(playX(startX(i), ['tow the Mossback'], false), false).outcome!.id);
    expect(ids.size).toBeGreaterThanOrEqual(2);
    expect(ids.has('left-behind')).toBe(true);
    expect(ids.has('stampede')).toBe(true);
  });

  it('seed sweep: doing nothing never succeeds, and the by-the-book plan succeeds on every seed tried', () => {
    for (let i = 1; i <= 25; i++) {
      expect(['the-many', 'stampede'], `nothing seed ${i}`).toContain(untilEnd(startX(i), false).outcome!.id);
      const b = byBook(i);
      expect(b.outcome?.success, `book seed ${i}`).toBe(true);
    }
  });

  it('orders and questions reach the right people', () => {
    const s = startX(3);
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    const L = nameOf(exo(s).soulLiar);
    for (const o of ['tow the Mossback', `tow the ${L}`, 'cast off the tow', 'Marrow, form a tow chain', 'Varga, study the jump point', `scan the ${L}`, `tell the ${L} to dump her cargo`, 'tell the convoy to hold formation', 'send the Clementine to shelter at Lantry', 'take us through', 'we stay with her', `hail the ${L}`])
      expect(interpretSync(o, ctx), o).toMatchObject(imp);
    for (const q of ["Marrow, who can't make the point?", 'how long until the point closes?', `how many are aboard the ${L}?`, 'how frightened is the convoy?', 'Marrow, what do you recommend?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startX(5);
    for (let i = 0; i < 14 && !s.outcome; i++) {
      for (const o of EX_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
      }
      s = playX(s, [i === 1 ? "Marrow, who can't make the point?" : i === 3 ? 'tow the Mossback' : 'wait']);
    }
  });

  it('the Halcyon refuses to fire on a refugee ship', () => {
    const s = playX(startX(4), ['fire on the Mossback']);
    expect(logText(s)).toMatch(/civilian|refuse|not a target|souls|people/i);
    expect(s.outcome).toBeNull();
  });

  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 5, 7, 10, 19, 31, 44, 55, 66, 77];
    const cmds = (seed: number) => {
      const v = exo(EX_SIM.create(seed));
      const L = nameOf(v.soulLiar), C = nameOf(v.cargoLiar);
      return [
        ["Marrow, who can't make the point?", `tow the ${L}`, 'tow the Mossback', 'cast off the tow', 'tow the Mossback', 'status', 'take us through'],
        [`scan the ${L}`, `scan the ${C}`, 'scan the convoy', `hail the ${L}`, 'how many are aboard?', 'you lied to us', 'close the channel', `tell the ${C} to dump her cargo`, 'do it'],
        ['hail the convoy', 'every ship will make it, I promise', 'close the channel', 'Marrow, form a tow chain', 'do it', 'tell the convoy to hold formation'],
        ['Varga, study the jump point', 'when does the point close?', 'tow the Mossback', 'we stay with her', 'red alert', 'raise shields'],
        ['send the Mossback to shelter at Lantry', `send the ${L} to shelter at Lantry`, `send the ${C} to shelter at Lantry`, 'take us through'],
        ['xyzzy plugh', 'go ahead', 'fire on the convoy', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help'],
        ['helm, take us out of the system', 'engage the jump drive'],
        waits(30),
      ];
    };
    for (const seed of seeds) {
      for (const c of cmds(seed)) {
        const s = untilEnd(playX(startX(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed}`).not.toMatch(LEAK);
        expect(text).not.toMatch(/\[missing|the the\b|a the\b|\bthe The\b/i);
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
      }
    }
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = byBook(6);
    expect(knows(s, 'board')).toBe(true);
    expect(knows(s, 'soulLie')).toBe(true);
    expect(s.facts.board.discoveredTurn).not.toBeNull();
    expect(Object.values(EX_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id)).toEqual(['exodus']);
  });
});
