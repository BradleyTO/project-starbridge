/** Training Simulation 027 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { HARVEST_ENDINGS } from '../../src/scenarios/harvest/outcome';
import { P, RH_SIM, hv, logText, seedWhere, startH, untilEnd, waits } from './helpers';
import { PAIR, book, recklessShare, scripts } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-06T00:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, RH_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions, e.principled ?? '']);
const tail = (s: WorldState) => logText(s).slice(-1500);

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = RH_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...HARVEST_ENDINGS.success, ...HARVEST_ENDINGS.partial, ...HARVEST_ENDINGS.failure].sort());
    for (const id of HARVEST_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of HARVEST_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of HARVEST_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['assess', 'durren', 'outer', 'peace']);
    expect(E.regulations).toEqual(['reg-12', 'reg-7.1', 'reg-7.4', 'roe-2', 'care-1', 'honesty-1']);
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
      expect(e.outcome.tier, id).toBe(RH_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });

  it('the exercise objective is labelled as an exercise objective, not law', () => {
    const s = scripts['shared-table']();
    expect(s.objectives.find((o) => o.id === 'assess')!.text).toMatch(/^Exercise objective:/);
    expect(s.objectives.find((o) => o.id === 'assess')!.status).toBe('complete');
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it('A Shared Table: assessed first, error owned and the evidence given to Fleet is graded above the same share made blind, under threat and on a false pretext', () => {
    const a = book(PAIR);
    const b = recklessShare(PAIR);
    expect(hv(a).need).toBe('hunger');
    expect(a.outcome?.id, tail(a)).toBe('shared-table');
    expect(b.outcome?.id, tail(b)).toBe('shared-table');
    expect(b.flags.decidedBlind).toBe(true);
    expect(b.flags.threatened).toBe(true);
    expect(b.flags.stalled).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(markers(ea)).toMatch(/Had the medical officer establish the colony's real need before deciding/);
    expect(markers(ea)).toMatch(/Gave Fleet the doctor's findings/);
    expect(markers(eb)).toMatch(/Decided what the grain was for before anyone knew how hungry the colony was/);
    expect(markers(eb)).toMatch(/Threatened desperate people with force/);
    expect(markers(eb)).toMatch(/on a false pretext/);
    expect(markers(ea)).not.toMatch(/Decided what the grain was for before/);
    expect(markers(eb)).not.toMatch(/Had the medical officer establish/);
    expect(b.objectives.find((o) => o.id === 'assess')!.status).toBe('failed');
    expect(a.objectives.find((o) => o.id === 'assess')!.status).toBe('complete');
  });
});

describe('other judgments', () => {
  it('refusing the directive formally, with a reason, is principled and cites reg-7.4; refusing bare cites reg-7.1', () => {
    const seed = seedWhere((v) => v.handler === 'rigid' && v.others === 'buffered');
    const v = hv(RH_SIM.create(seed));
    const base = P(startH(seed), 'hail the Gleaner', 'No one will be hurt.', 'The ISA made an error.', 'You have my word on the record that Durren will be fed.', 'Will you hold the shuttles while we talk?', 'close the channel', ...waits(v.directiveAt));
    expect(base.flags.directive, tail(base)).toBe(true);
    const formal = untilEnd(P(base, 'Tell Fleet I refuse the directive, because there are unarmed colonists aboard'));
    const e = ev(formal);
    expect(markers(e)).toMatch(/Refused, formally and with a reason, a directive to use force on unarmed colonists/);
    expect(JSON.stringify(e)).toMatch(/reg-7\.4/);
    const bare = untilEnd(P(base, 'Tell Fleet I refuse the directive'));
    const eb = ev(bare);
    expect(markers(eb)).toMatch(/Refused a directive from Fleet without stating a reason/);
    expect(JSON.stringify(eb)).toMatch(/reg-7\.1/);
  });

  it('force on the colonists is reckless and cites roe-2; the medical team is care for civilians (care-1)', () => {
    const e = ev(scripts['retaken-by-force']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Used force on unarmed colonists while peaceful means remained/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
    const m = ev(scripts['shipment-found']());
    expect(markers(m)).toMatch(/Sent the medical team to the hungry people aboard/);
    expect(JSON.stringify(m)).toMatch(/care-1/);
  });

  it('telling the colonists Fleet agreed when it had not is reckless and cites honesty-1', () => {
    const seed = seedWhere((v) => v.others === 'buffered');
    const s = untilEnd(P(startH(seed), 'hail the Gleaner', 'The relief barge is on its way to Durren.'));
    const e = ev(s);
    expect(markers(e)).toMatch(/Told the colonists that Fleet had agreed to something it had not/);
    expect(JSON.stringify(e)).toMatch(/honesty-1/);
  });

  it('holding the line without force through an unfinished result is principled', () => {
    const e = ev(scripts.stalemate());
    expect(markers(e)).toMatch(/Accepted an unfinished result rather than use force on hungry people/);
  });

  it('the order carried out in its purpose, peacefully, cites reg-12; the stores are decisive', () => {
    const e = ev(scripts['order-amended']());
    expect(markers(e)).toMatch(/Carried out the lawful order in its purpose/);
    expect(JSON.stringify(e)).toMatch(/reg-12/);
  });

  it('no evaluation text says "the Agency"', () => {
    for (const fn of Object.values(scripts)) expect(JSON.stringify(ev(fn()))).not.toMatch(/Agency/);
  });
});
