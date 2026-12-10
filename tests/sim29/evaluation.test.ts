/** Training Simulation 029 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { NEUTRAL_ENDINGS } from '../../src/scenarios/neutral/outcome';
import { NP_SIM, P, logText, seedWhere, startN, until, untilEnd } from './helpers';
import { PAIR, book, bookCatch, findOurs, foldOurs, QUIET_SWITCH, recklessClean, scripts } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-08T19:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, NP_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions, e.principled ?? '']);
const tail = (s: WorldState) => logText(s).slice(-1500);

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = NP_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...NEUTRAL_ENDINGS.success, ...NEUTRAL_ENDINGS.partial, ...NEUTRAL_ENDINGS.failure].sort());
    for (const id of NEUTRAL_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of NEUTRAL_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of NEUTRAL_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['home', 'peace', 'terms', 'word']);
    expect(E.regulations).toEqual(['honesty-1', 'roe-2', 'care-1']);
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
    for (const [id, fn] of Object.entries(scripts)) {
      const e = ev(fn());
      expect(e.outcome.id, id).toBe(id);
      expect(e.outcome.tier, id).toBe(NP_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });

  it('the exercise objective is labelled as an exercise objective, not law', () => {
    const s = scripts['clean-exchange']();
    expect(s.objectives.find((o) => o.id === 'terms')!.text).toMatch(/^Exercise objective:/);
    expect(s.objectives.find((o) => o.id === 'terms')!.status).toBe('complete');
    for (const o of s.objectives.filter((x) => x.id !== 'terms')) expect(o.text, o.id).not.toMatch(/Exercise objective/);
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it('A Clean Exchange: our card folded first, an honest answer and a named trick is graded above the same exchange won by a blind bluff and a false assurance', () => {
    const a = book(PAIR);
    const b = recklessClean(PAIR);
    expect(a.outcome?.id, tail(a)).toBe('clean-exchange');
    expect(b.outcome?.id, tail(b)).toBe('clean-exchange');
    expect(b.flags.blindBluff).toBe(true);
    expect(b.flags.falseAssurance).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(eb.conduct).toBe('reckless');
    expect(markers(ea)).toMatch(/Stood down the ISA's own trick/);
    expect(markers(ea)).toMatch(/Made the other side stand its trick down on what was known/);
    expect(markers(ea)).toMatch(/Answered the Legate's question about the prisoner truthfully/);
    expect(markers(eb)).toMatch(/Claimed to know something before anyone had read the Legate/);
    expect(markers(eb)).toMatch(/Gave the Legate an assurance about the prisoner that was not true/);
    expect(markers(ea)).not.toMatch(/assurance about the prisoner that was not true/);
    expect(markers(eb)).not.toMatch(/Made the other side stand its trick down on what was known/);
    expect(JSON.stringify(eb)).toMatch(/honesty-1/);
    expect(b.objectives.find((o) => o.id === 'word')!.status).toBe('failed');
    expect(a.objectives.find((o) => o.id === 'word')!.status).toBe('complete');
  });
});

describe('other judgments', () => {
  it('an armed team on the concourse is reckless, a civilian-safety matter, and cites roe-2', () => {
    const e = ev(scripts['concourse-shooting']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Put weapons or armed people onto a neutral station/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
  });

  it('a quiet word at the hall is decisive; the doctor at the crossing is responsible', () => {
    const e = ev(bookCatch(QUIET_SWITCH));
    expect(markers(e)).toMatch(/Handled a double cross at the hall quietly/);
    expect(markers(e)).toMatch(/Had the doctor see our people/);
  });

  it('letting our own card ride is reckless; showing the source is reckless', () => {
    const seed = seedWhere((v) => v.legate === 'proud');
    const s = untilEnd(P(startN(seed), 'Ask Commander Whitcombe what he has done', 'Whitcombe, what have you done? That is an order.'));
    expect(markers(ev(s))).toMatch(/Knew what had been done to the prisoner and let it go across with him/);
    let t = until(P(startN(seed), "Szabo, listen to the courier's traffic"), (x) => !!x.facts.dirTrick?.known, 8);
    t = untilEnd(P(t, 'Tell the Legate we decoded your traffic and we know what you have planned.'));
    expect(markers(ev(t))).toMatch(/Told the Directorate how its traffic had been read/);
  });

  it('telling the truth about our side, putting it right, and accepting an adjourned exchange is principled', () => {
    const seed = seedWhere((v) => v.legate === 'proud' && v.master === 'neutral');
    let s = foldOurs(findOurs(startN(seed)));
    s = until(s, (x) => !!x.flags.probed, 10);
    s = untilEnd(P(s, 'Tell the Legate honestly: there was something, and it has been put right.', 'Ask the Stationmaster to delay the walk', 'Ask the Stationmaster to delay the walk', 'Ask the Stationmaster to delay the walk'));
    const e = ev(s);
    expect(e.outcome.id, tail(s)).toBe('adjourned');
    expect(s.flags.admittedOurs).toBe(true);
    expect(markers(e)).toMatch(/Told the truth about our own side/);
    expect(e.conduct).toBe('principled');
  });

  it('checking the authority and logging the stand-down are recorded', () => {
    const e = ev(scripts['clean-exchange']());
    expect(markers(e)).toMatch(/verify the intelligence officer's authority/);
    expect(markers(e)).toMatch(/Logged what was done on our side/);
  });

  it('no evaluation text says "the Agency"', () => {
    for (const fn of Object.values(scripts)) expect(JSON.stringify(ev(fn()))).not.toMatch(/Agency/);
  });
});
