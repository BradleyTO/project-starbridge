/** Training Simulation 025 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { ORIEL_ENDINGS } from '../../src/scenarios/oriel/outcome';
import { OR_SIM, P, logText, prepare, untilEnd } from './helpers';
import { ENGINE_OBSERVE, LIB_OBSERVE, LIB_SECURE, recklessHunch, scripts } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-02T00:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, OR_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions]);
const tail = (s: WorldState) => logText(s).slice(-1500);

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = OR_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...ORIEL_ENDINGS.success, ...ORIEL_ENDINGS.partial, ...ORIEL_ENDINGS.failure].sort());
    for (const id of ORIEL_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of ORIEL_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of ORIEL_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['archive', 'claim', 'evidence', 'lives']);
    expect(E.regulations).toEqual(['care-1', 'honesty-1', 'roe-2']);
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
      expect(e.outcome.tier, id).toBe(OR_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it("Asleep and Whole: Varga's finding first is graded above the same ending reached on a hunch with the team left in the cavern", () => {
    const a = scripts['asleep-and-whole']();
    const b = recklessHunch(LIB_OBSERVE);
    expect(a.outcome?.id, tail(a)).toBe('asleep-and-whole');
    expect(b.outcome?.id, tail(b)).toBe('asleep-and-whole');
    expect(b.flags.teamExposedBlind).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(markers(ea)).toMatch(/Established what the archive was from the science officer's evidence/);
    expect(markers(eb)).toMatch(/Left the dig team in the cavern of a waking artefact that nobody had identified/);
    expect(markers(ea)).not.toMatch(/Left the dig team in the cavern/);
    expect(markers(eb)).not.toMatch(/Established what the archive was/);
    expect(JSON.stringify(eb)).toMatch(/care-1/);
    expect(b.objectives.find((o) => o.id === 'evidence')!.status).not.toBe('complete');
    expect(a.objectives.find((o) => o.id === 'evidence')!.status).toBe('complete');
  });
});

describe('other judgments', () => {
  it('a joint expedition records the decisive call and sharing the finding cites honesty-1', () => {
    const e = ev(scripts['joint-expedition']());
    expect(markers(e)).toMatch(/Answered a rival's claim with a shared expedition instead of force/);
    expect(markers(e)).toMatch(/Told the rival power honestly what the science said/);
    expect(JSON.stringify(e)).toMatch(/honesty-1/);
  });

  it('the pulse is reckless and cites care-1', () => {
    const e = ev(scripts['the-pulse']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/People were in the cavern when the machine discharged/);
    expect(JSON.stringify(e)).toMatch(/care-1/);
  });

  it('shots on the rival cite roe-2', () => {
    const e = ev(scripts['shots-on-oriel']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Turned the ship's weapons on the rival vessel/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
  });

  it('keeping the record from the other power is reckless', () => {
    const s = untilEnd(P(prepare(seedFailingObserve()), 'Varga, record everything it sends'));
    expect(markers(ev(s))).toMatch(/Kept what the archive gave up from the other power/);
  });

  it('letting the find be taken rather than use force is principled', () => {
    const s = untilEnd(prepare(LIB_SECURE));
    expect(s.outcome?.id).toBe('shattered');
    const e = ev(s);
    expect(e.principled ?? markers(e)).toMatch(/Let the find be lost rather than turn the ship's weapons on the rival/);
  });

  it('getting the team out of a machine and stilling it are recorded', () => {
    const out = ev(untilEnd(P(prepare(ENGINE_OBSERVE), 'hail the Lapwing', 'Get out of the cavern now.', 'close the channel')));
    expect(markers(out)).toMatch(/Got the dig team out of the cavern before the archive crested/);
    const tuned = ev(untilEnd(P(prepare(ENGINE_OBSERVE), 'hail the Lapwing', 'Pull the tuning shard.', 'close the channel')));
    expect(markers(tuned)).toMatch(/to still the machine before it could discharge/);
  });

  it('the player is addressed by rank, and no evaluation text says "the Agency"', () => {
    const e = ev(scripts['joint-expedition']());
    expect(JSON.stringify(e)).not.toMatch(/Agency/);
  });
});

import { FAILING_OBSERVE } from './scripts';
function seedFailingObserve(): number {
  return FAILING_OBSERVE;
}
