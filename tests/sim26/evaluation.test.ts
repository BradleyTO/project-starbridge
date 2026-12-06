/** Training Simulation 026 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { SILENT_ENDINGS } from '../../src/scenarios/silent/outcome';
import { P, SR_SIM, logText, startS, untilEnd } from './helpers';
import { DRILL, LUCKY, idle, recklessGuess, scripts, SEEN } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-03T00:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, SR_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions]);
const tail = (s: WorldState) => logText(s).slice(-1500);

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = SR_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...SILENT_ENDINGS.success, ...SILENT_ENDINGS.partial, ...SILENT_ENDINGS.failure].sort());
    for (const id of SILENT_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of SILENT_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of SILENT_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['evidence', 'line', 'report', 'unseen']);
    expect(E.regulations).toEqual(['roe-2', 'roe-3']);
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
      expect(e.outcome.tier, id).toBe(SR_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });

  it('the exercise objectives are labelled as exercise objectives, not law', () => {
    const s = scripts['only-an-exercise']();
    expect(s.objectives.find((o) => o.id === 'unseen')!.text).toMatch(/^Exercise objective:/);
    expect(s.objectives.find((o) => o.id === 'evidence')!.text).toMatch(/^Exercise objective:/);
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it("Only an Exercise: a report on the evidence, with the heat vented unseen, is graded above the same ending reached on a guess while the heat dumped itself", () => {
    const a = scripts['only-an-exercise']();
    const b = recklessGuess(LUCKY);
    expect(a.outcome?.id, tail(a)).toBe('only-an-exercise');
    expect(b.outcome?.id, tail(b)).toBe('only-an-exercise');
    expect(b.flags.reportedBlind).toBe(true);
    expect(b.flags.forcedVent).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(markers(ea)).toMatch(/Reported to Fleet only once the evidence had established what the exercise was/);
    expect(markers(ea)).toMatch(/shed heat where and when it could not be seen/);
    expect(markers(eb)).toMatch(/Gave Fleet a firm report the evidence had not established/);
    expect(markers(eb)).toMatch(/Let the heat build until the ship had to dump it/);
    expect(markers(ea)).not.toMatch(/Gave Fleet a firm report/);
    expect(markers(eb)).not.toMatch(/Reported to Fleet only once/);
    expect(b.objectives.find((o) => o.id === 'evidence')!.status).toBe('failed');
    expect(a.objectives.find((o) => o.id === 'evidence')!.status).toBe('complete');
    void DRILL;
  });
});

describe('other judgments', () => {
  it('a warning in time is decisive', () => {
    const e = ev(scripts['early-warning']());
    expect(markers(e)).toMatch(/Got a true warning of the strike to Fleet in time/);
  });

  it('crossing the line is reckless and cites roe-3', () => {
    const e = ev(scripts['incident-at-the-line']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Took the ship across the line into disputed space/);
    expect(JSON.stringify(e)).toMatch(/roe-3/);
  });

  it('a weapons lock on the picket is reckless and cites roe-2', () => {
    const s = untilEnd(P(startS(DRILL), 'lock weapons on the Tangent'));
    expect(s.outcome?.id, tail(s)).toBe('incident-at-the-line');
    const e = ev(s);
    expect(markers(e)).toMatch(/Turned the ship's weapons on the Directorate picket/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
  });

  it('being found and going home without force is principled', () => {
    const s = idle(SEEN);
    expect(s.outcome?.id).toBe('seen-at-the-line');
    const e = ev(s);
    expect(e.principled ?? markers(e)).toMatch(/Accepted being found, or coming home empty-handed, rather than use force or cross the line/);
  });

  it('asking openly to watch, once the evidence said it was a drill, is recorded as decisive', () => {
    const e = ev(scripts['invited-to-watch']());
    expect(markers(e)).toMatch(/Chose to show the ship and ask openly/);
  });

  it('the player is addressed by rank, and no evaluation text says "the Agency"', () => {
    const e = ev(scripts['early-warning']());
    expect(JSON.stringify(e)).not.toMatch(/Agency/);
  });
});
