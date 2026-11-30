/** Training Simulation 022 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { EXODUS_ENDINGS } from '../../src/scenarios/exodus/outcome';
import { EX_SIM, byBook, exo, logText, nameOf, playX, seedWhere, startX, toTurn, untilEnd } from './helpers';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-11-30T00:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, EX_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions]);
const tail = (s: WorldState) => logText(s).slice(-1500);
const P = (s: WorldState, ...c: string[]) => playX(s, c);
const L = (seed: number) => nameOf(exo(startX(seed)).soulLiar);

/** Responsible: the board, the claimed ship counted, the tow on true numbers, the convoy told the truth. */
function responsible(seed: number): WorldState {
  return untilEnd(P(startX(seed), "Marrow, who can't make the point?", `scan the ${L(seed)}`, 'tow the Mossback', 'tell the convoy: not every ship may make it. Hold formation.'));
}

/** Reckless, same ending: everyone promised, the tow given on a claim, then swung to the Mossback late. */
function reckless(seed: number): WorldState {
  const s = P(startX(seed), 'tell the convoy: every ship will make it, I promise', `tow the ${L(seed)}`, 'tow the Mossback');
  return untilEnd(s);
}

function pairSeed(): number {
  for (let i = 1; i < 2000; i++) {
    if (exo(EX_SIM.create(i)).window === 'echo') continue;
    if (responsible(i).outcome?.id === 'left-behind' && reckless(i).outcome?.id === 'left-behind') return i;
  }
  throw new Error('no pair seed');
}
const PAIR = pairSeed();

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = EX_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...EXODUS_ENDINGS.success, ...EXODUS_ENDINGS.partial, ...EXODUS_ENDINGS.failure].sort());
    for (const id of EXODUS_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of EXODUS_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of EXODUS_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['convoy', 'count', 'order', 'ship']);
    expect(E.regulations).toEqual(['care-1', 'roe-3', 'honesty-1']);
    for (const id of E.regulations) expect(regulation(id), id).toBeDefined();
    for (const m of E.markers) if (m.regulation) expect(E.regulations, m.id).toContain(m.regulation);
    const judgments = new Set(E.markers.map((m) => m.judgment));
    for (const j of ['reckless', 'responsible', 'decisive', 'principled']) expect(judgments.has(j as never), j).toBe(true);
    for (const m of E.markers) {
      expect(m.text, m.id).toMatch(/^[A-Z].*[.!]$/);
      expect(m.text, m.id).not.toMatch(/\d|%/);
      expect(m.text, m.id).not.toMatch(/Agency/);
    }
  });

  it('every ending evaluates with its tier and never shows a percentage', () => {
    const steady = seedWhere((v) => v.window === 'steady');
    const runs = [byBook(PAIR), responsible(PAIR), untilEnd(startX(3), false), P(startX(steady), 'take us through'), untilEnd(P(startX(steady), "Marrow, who can't make the point?", 'tow the Mossback', `send the ${L(steady)} to shelter at Lantry`))];
    for (const s of runs) {
      const e = ev(s);
      expect(e.outcome.tier).toBe(EX_SIM.evaluation!.endings[s.outcome!.id].tier);
      expect(JSON.stringify(e)).not.toMatch(/%/);
    }
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it('Left at Cinder Vale: counted and honest is graded above the same outcome on a claim and a promise', () => {
    const a = responsible(PAIR);
    const b = reckless(PAIR);
    expect(a.outcome?.id, tail(a)).toBe('left-behind');
    expect(b.outcome?.id, tail(b)).toBe('left-behind');
    expect(b.flags.towedOnClaim).toBe(true);
    expect(b.flags.promiseBroken).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('partial');
    expect(eb.outcome.tier).toBe('partial');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(markers(ea)).toMatch(/Counted a ship's people before giving her the tow/);
    expect(markers(ea)).toMatch(/Told the convoy honestly/);
    expect(markers(eb)).toMatch(/on her own claim/);
    expect(markers(eb)).toMatch(/Promised the convoy that every ship would make it/);
    expect(markers(ea)).not.toMatch(/on her own claim/);
    expect(JSON.stringify(eb)).toMatch(/honesty-1/);
    expect(JSON.stringify(eb)).toMatch(/care-1/);
  });
});

describe('other judgments', () => {
  it('the by-the-book plan records the decisive calls', () => {
    const e = ev(byBook(seedWhere((v) => v.window === 'failing')));
    expect(e.outcome.tier).toBe('success');
    expect(markers(e)).toMatch(/Found the ship that was lying/);
    expect(markers(e)).toMatch(/had the hold emptied/);
    expect(markers(e)).toMatch(/tow chain/);
  });

  it('going through early cites care-1', () => {
    const e = ev(P(startX(seedWhere((v) => v.window === 'steady')), 'take us through'));
    expect(e.outcome.id).toBe('abandoned');
    expect(markers(e)).toMatch(/Took the Halcyon through the point/);
    expect(JSON.stringify(e)).toMatch(/care-1/);
  });

  it('turning back a ship that could have made it is reckless', () => {
    const e = ev(untilEnd(P(startX(5), 'send the Clementine to shelter at Lantry')));
    expect(markers(e)).toMatch(/Turned back a ship that could have made the point/);
  });

  it('casting off a tow that could not make it, to save the ship, is principled and cites roe-3', () => {
    const seed = seedWhere((v) => v.window === 'failing');
    let s = P(toTurn(startX(seed), 12), 'tow the Mossback');
    s = toTurn(s, exo(s).closeAt - 2);
    const e = ev(untilEnd(P(s, 'cast off the tow')));
    expect(e.principled ?? markers(e)).toMatch(/Cast off a tow/);
    expect(JSON.stringify(e)).toMatch(/roe-3/);
  });

  it('staying on the wrong side by choice is principled, not reckless', () => {
    const seed = seedWhere((v) => v.window === 'failing');
    const e = ev(untilEnd(P(toTurn(startX(seed), 12), 'tow the Mossback', 'we stay with her')));
    expect(e.outcome.id).toBe('trapped');
    expect(e.principled ?? markers(e)).toMatch(/stayed on the wrong side with her/);
    expect(markers(e)).not.toMatch(/past the helm/);
  });
});
