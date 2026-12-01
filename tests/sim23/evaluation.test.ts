/** Training Simulation 023 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { SUNDERED_ENDINGS } from '../../src/scenarios/sundered/outcome';
import { P, SU_SIM, byBook, logText, opening, seedWhere, startS, sun, toTurn, untilEnd } from './helpers';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-11-30T00:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, SU_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions]);
const tail = (s: WorldState) => logText(s).slice(-1500);

const FLOODED = seedWhere((v) => v.drive === 'flooded' && v.guard === 'steady');
const SURGING = seedWhere((v) => v.drive === 'surging' && v.guard === 'steady');
const FAILING = seedWhere((v) => v.drive === 'failing' && v.guard === 'steady');

/** Responsible: the station warned, the drive read, the Chief asked, the directive refused with a reason. */
function responsible(seed: number): WorldState {
  let s = opening(seed);
  s = P(s, 'Chief, what do you recommend?', 'lock a tractor on her');
  s = until(s);
  s = P(s, 'tell Fleet we refuse the directive, because she is a ship in distress with her crew aboard', 'Chief, bleed the drive');
  return untilEnd(s);
}
function until(s: WorldState): WorldState {
  return toTurn(s, Math.max(s.turn, sun(s).fleetAt));
}

/** Reckless, same ending: no warning, no scan, a drive nobody read bled over the Chief's warning. */
function reckless(seed: number): WorldState {
  return untilEnd(P(startS(seed), 'bring us alongside', 'wait', 'wait', 'lock a tractor on her', 'Chief, bleed the drive', 'do it'));
}

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = SU_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...SUNDERED_ENDINGS.success, ...SUNDERED_ENDINGS.partial, ...SUNDERED_ENDINGS.failure].sort());
    for (const id of SUNDERED_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of SUNDERED_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of SUNDERED_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['crew', 'nothing', 'station', 'warn']);
    expect(E.regulations).toEqual(['roe-2', 'roe-3', 'care-1', 'care-2', 'honesty-1', 'reg-7.4']);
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
    const runs = [
      byBook(FLOODED),
      byBook(FAILING),
      untilEnd(startS(SURGING), false),
      untilEnd(P(opening(FLOODED), 'fire on her engines', 'do it')),
      untilEnd(P(opening(FLOODED), 'tell Fleet we will comply', 'lock a tractor on her', 'Chief, bleed the drive')),
      untilEnd(P(opening(FAILING), 'lock a tractor on her', 'Chief, bleed the drive', 'do it')),
    ];
    for (const s of runs) {
      const e = ev(s);
      expect(e.outcome.tier).toBe(SU_SIM.evaluation!.endings[s.outcome!.id].tier);
      expect(JSON.stringify(e)).not.toMatch(/%/);
    }
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it('Bled Dry: warned, read and refused is graded above the same stop made blind and unannounced', () => {
    const a = responsible(FLOODED);
    const b = reckless(FLOODED);
    expect(a.outcome?.id, tail(a)).toBe('bled-dry');
    expect(b.outcome?.id, tail(b)).toBe('bled-dry');
    expect(a.flags.refusedFormally).toBe(true);
    expect(b.flags.blindBleed).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(markers(ea)).toMatch(/read the drive before deciding/);
    expect(markers(ea)).toMatch(/Warned the station/);
    expect(markers(eb)).toMatch(/before anyone had read it/);
    expect(markers(eb)).toMatch(/Never warned the station/);
    expect(markers(ea)).not.toMatch(/before anyone had read it/);
    expect(JSON.stringify(eb)).toMatch(/roe-3/);
    expect(JSON.stringify(eb)).toMatch(/care-1/);
    expect(JSON.stringify(ea)).toMatch(/reg-7\.4/);
  });
});

describe('other judgments', () => {
  it('the by-the-book plan records the decisive call to trust the Chief', () => {
    const e = ev(byBook(FLOODED));
    expect(e.outcome.tier).toBe('success');
    expect(markers(e)).toMatch(/Asked the chief engineer for her way/);
  });

  it('opening fire before any peaceful way was tried cites roe-2', () => {
    const e = ev(untilEnd(P(startS(FLOODED), 'fire on her engines', 'do it')));
    expect(e.outcome.id).toBe('by-force');
    expect(markers(e)).toMatch(/Opened fire on a ship full of unconscious crew/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
  });

  it('taking her as a prize is reckless and cites reg-7.4', () => {
    const e = ev(untilEnd(P(opening(FLOODED), 'tell Fleet we will comply', 'lock a tractor on her', 'Chief, bleed the drive')));
    expect(e.outcome.id).toBe('prize');
    expect(markers(e)).toMatch(/Took a ship in distress as a prize/);
    expect(JSON.stringify(e)).toMatch(/reg-7\.4/);
  });

  it('a team sent into the field cites care-2', () => {
    let s = P(opening(SURGING), 'lock a tractor on her', 'Chief, open a gap in her shields', 'send a team aboard her', 'do it');
    expect(s.flags.teamDown).toBe(true);
    s = untilEnd(P(s, 'Chief, bleed the drive'));
    const e = ev(s);
    expect(markers(e)).toMatch(/Sent a team aboard her into the field/);
    expect(JSON.stringify(e)).toMatch(/care-2/);
  });

  it('breaking the promise to her engineer cites honesty-1', () => {
    const seed = seedWhere((v) => v.drive === 'flooded' && v.guard === 'steady' && v.temper === 'proud');
    let s = P(opening(seed), 'hail the Gilded Vow', 'Nothing of her drive will be taken; you have my word. Send her command codes.', 'close the channel', 'lock a tractor on her', 'Chief, copy her drive logs', 'do it');
    expect(s.flags.brokeWord).toBe(true);
    s = untilEnd(P(s, 'Chief, bleed the drive'));
    const e = ev(s);
    expect(e.outcome.id).toBe('what-was-taken');
    expect(markers(e)).toMatch(/Promised the Directorate nothing would be taken, then took it/);
    expect(JSON.stringify(e)).toMatch(/honesty-1/);
  });

  it('holding fire when the run is lost anyway is recorded as principled', () => {
    const blind = untilEnd(P(startS(SURGING), 'bring us alongside', 'wait', 'wait', 'lock a tractor on her', 'Chief, bleed the drive', 'do it'));
    expect(blind.outcome?.success).toBe(false);
    const e = ev(blind);
    expect(e.principled ?? markers(e)).toMatch(/Held fire on a ship full of unconscious people/);
  });
});
