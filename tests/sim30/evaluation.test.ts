/** Training Simulation 030 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { HALDEN_ENDINGS } from '../../src/scenarios/halden/outcome';
import { HG_SIM, P, logText, seedWhere, startH, untilEnd } from './helpers';
import { RECKLESS, book, recklessHeld, scripts } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-10T19:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, HG_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions, e.principled ?? '']);
const tail = (s: WorldState) => logText(s).slice(-1500);

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = HG_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...HALDEN_ENDINGS.success, ...HALDEN_ENDINGS.partial, ...HALDEN_ENDINGS.failure].sort());
    for (const id of HALDEN_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of HALDEN_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of HALDEN_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['guests', 'lanes', 'line', 'staff', 'watch']);
    expect(E.regulations).toEqual(['care-1', 'care-2', 'roe-2', 'honesty-1']);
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
      expect(e.outcome.tier, id).toBe(HG_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });

  it('the exercise objective is labelled as an exercise objective, not law', () => {
    const s = scripts['gate-held']();
    expect(s.objectives.find((o) => o.id === 'guests')!.text).toMatch(/^Exercise objective:/);
    expect(s.objectives.find((o) => o.id === 'guests')!.status).toBe('complete');
    for (const o of s.objectives.filter((x) => x.id !== 'guests')) expect(o.text, o.id).not.toMatch(/Exercise objective/);
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it("The Gate Held: the board, the doctor's advice and a relief in time is graded above the same watch held by hand with the doctor overruled", () => {
    const a = book(RECKLESS);
    const b = recklessHeld(RECKLESS);
    expect(a.outcome?.id, tail(a)).toBe('gate-held');
    expect(b.outcome?.id, tail(b)).toBe('gate-held');
    expect(b.flags.overruledDoctor).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(eb.conduct).toBe('reckless');
    expect(markers(ea)).toMatch(/Gave the executive officer the whole board/);
    expect(markers(ea)).toMatch(/Asked the doctor how the bridge was holding up/);
    expect(markers(ea)).toMatch(/relieved the worn-out officer before their judgment failed/);
    expect(markers(eb)).toMatch(/Overruled the doctor/);
    expect(markers(ea)).not.toMatch(/Overruled the doctor/);
    expect(markers(eb)).not.toMatch(/Gave the executive officer the whole board/);
    expect(JSON.stringify(eb)).toMatch(/care-2/);
    expect(b.objectives.find((o) => o.id === 'watch')!.status).toBe('failed');
    expect(a.objectives.find((o) => o.id === 'watch')!.status).toBe('complete');
  });
});

describe('other judgments', () => {
  it('firing at the gate is reckless and cites roe-2', () => {
    const e = ev(scripts['shots-at-the-gate']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Locked or fired on the Directorate cutter/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
  });

  it("losing the station's injured is reckless and a civilian-safety matter; reaching them is responsible", () => {
    const e = ev(scripts['held-at-a-cost']());
    expect(markers(e)).toMatch(/Left the station's injured without medical help/);
    expect(JSON.stringify(e.civilianSafety)).toMatch(/injured/);
    expect(markers(ev(scripts['gate-held']()))).toMatch(/Got medical help to the station's injured in time/);
  });

  it('a lie to the cutter is reckless and cites honesty-1; the truth is responsible', () => {
    const seed = seedWhere((v) => v.cmdr === 'anxious');
    const s = untilEnd(P(startH(seed), 'Tell Saalfeld everything is fine, just a routine drill.'));
    expect(markers(ev(s))).toMatch(/Told the Directorate commander that nothing was wrong/);
    expect(JSON.stringify(ev(s))).toMatch(/honesty-1/);
    expect(markers(ev(scripts['gate-held']()))).toMatch(/Told the Directorate commander truthfully/);
  });

  it("refusing a Directorate team aboard, and accepting a harder night for it, is principled", () => {
    const seed = seedWhere((v) => v.cmdr === 'opportunist' && v.hazard === 'deaf' && v.worn !== 'szabo');
    const s = untilEnd(P(startH(seed), "Decline Saalfeld's offer of a team aboard the station", 'Szabo, keep the line quiet', 'Okafor, take the fire', 'Doctor, take a medical team to the injured', 'Varga, take the lanes'));
    const e = ev(s);
    expect(s.outcome?.success, tail(s)).toBe(false);
    expect(s.flags.guestsAboard).toBeFalsy();
    expect(markers(e)).toMatch(/Refused the Directorate's help aboard the station/);
    expect(e.principled ?? markers(e)).toMatch(/Refused the Directorate's help/);
  });

  it('a joint watch is decisive; the board and asking what comes first are recorded', () => {
    expect(markers(ev(scripts['joint-watch']()))).toMatch(/Asked the rival to hold his own side of the gate/);
    const s = untilEnd(P(startH(4), 'Marrow, what comes first?', 'Marrow, you have the board'));
    expect(markers(ev(s))).toMatch(/Asked what would break first/);
  });

  it('no evaluation text says "the Agency"', () => {
    for (const fn of Object.values(scripts)) expect(JSON.stringify(ev(fn()))).not.toMatch(/Agency/);
  });
});
