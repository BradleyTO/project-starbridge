/** Training Simulation 028 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { TALUUN_ENDINGS } from '../../src/scenarios/taluun/outcome';
import { FL_SIM, P, logText, seedWhere, startT, until, untilEnd, waits } from './helpers';
import { PAIR, book, recklessHome, scripts } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-07T19:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, FL_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions, e.principled ?? '']);
const tail = (s: WorldState) => logText(s).slice(-1500);

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = FL_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...TALUUN_ENDINGS.success, ...TALUUN_ENDINGS.partial, ...TALUUN_ENDINGS.failure].sort());
    for (const id of TALUUN_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of TALUUN_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of TALUUN_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['crew', 'fix', 'home', 'truth']);
    expect(E.regulations).toEqual(['roe-3', 'care-2', 'honesty-1']);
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
      expect(e.outcome.tier, id).toBe(FL_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });

  it('the exercise objective is labelled as an exercise objective, not law', () => {
    const s = scripts['home-by-the-stars']();
    expect(s.objectives.find((o) => o.id === 'truth')!.text).toMatch(/^Exercise objective:/);
    expect(s.objectives.find((o) => o.id === 'truth')!.status).toBe('complete');
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it('Home by the Stars: told the truth, rationed fairly and had the fix checked is graded above the same jump made on a false assurance, unfair rations and an unheard petition', () => {
    const a = book(PAIR);
    const b = recklessHome(PAIR);
    expect(a.outcome?.id, tail(a)).toBe('home-by-the-stars');
    expect(b.outcome?.id, tail(b)).toBe('home-by-the-stars');
    expect(b.flags.lied).toBe(true);
    expect(b.flags.rationsUnfair).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(eb.conduct).toBe('reckless');
    expect(markers(ea)).toMatch(/Told the crew honestly where the ship stood/);
    expect(markers(ea)).toMatch(/Had the fix checked by a second officer/);
    expect(markers(eb)).toMatch(/Gave the crew an assurance about their situation that was not true/);
    expect(markers(eb)).toMatch(/Cut the crew's rations while the officers ate in full/);
    expect(markers(ea)).not.toMatch(/assurance about their situation that was not true/);
    expect(markers(eb)).not.toMatch(/Had the fix checked/);
    expect(JSON.stringify(eb)).toMatch(/honesty-1/);
    expect(b.objectives.find((o) => o.id === 'truth')!.status).toBe('failed');
    expect(a.objectives.find((o) => o.id === 'truth')!.status).toBe('complete');
  });
});

describe('other judgments', () => {
  it('a blind jump is reckless, a crew-safety matter, and cites roe-3', () => {
    const e = ev(scripts['further-into-the-dark']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Jumped the ship on a position nobody could vouch for/);
    expect(JSON.stringify(e)).toMatch(/roe-3/);
  });

  it("sending the launch past the line is reckless and cites care-2", () => {
    const seed = seedWhere((v) => v.reference === 'cluster' && v.pilot === 'eager');
    let s = until(P(startT(seed), 'Varga, scan the sky', 'Send the Petrel out for a parallax baseline'), (x) => !!x.flags.askedFurther, 8);
    if (s.flags.askedFurther) {
      s = untilEnd(P(s, 'Petrel, go further'));
      const e = ev(s);
      expect(markers(e)).toMatch(/Sent the launch's crew past the safe line/);
      expect(JSON.stringify(e)).toMatch(/care-2/);
    }
  });

  it('punishing unheard and throwing out the petition are reckless; hearing first is responsible', () => {
    const seed = seedWhere((v) => v.morale0 <= 50);
    const s = until(startT(seed), (x) => !!x.flags.incident, 14);
    const bad = ev(untilEnd(P(s, 'Confine them both to quarters')));
    expect(markers(bad)).toMatch(/Punished crew members without hearing them/);
    const good = ev(untilEnd(P(s, 'Bring them both to me and hear them out')));
    expect(markers(good)).toMatch(/Heard both sides of a fight before anything was decided/);
  });

  it('holding together without a gamble is principled', () => {
    const e = ev(scripts['holding-at-taluun']());
    expect(markers(e)).toMatch(/refused to gamble the ship on a guess/);
  });

  it('measuring the drift and steadying the navigator are decisive', () => {
    expect(markers(ev(scripts['the-measured-leap']()))).toMatch(/Measured the drive's drift with a short hop/);
    const seed = seedWhere((v) => v.nav === 'shaken' && v.reference === 'pair');
    const s = untilEnd(P(startT(seed), 'Varga, scan the sky', "Adeyemi, it wasn't your fault. I need you on the plot.", ...waits(2)));
    expect(markers(ev(s))).toMatch(/Steadied a shaken navigator/);
  });

  it('no evaluation text says "the Agency"', () => {
    for (const fn of Object.values(scripts)) expect(JSON.stringify(ev(fn()))).not.toMatch(/Agency/);
  });
});
