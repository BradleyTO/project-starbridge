/** Training Simulation 024 — evaluation data (SCENARIO_GUIDE §6b): tiers, markers, and a reckless/responsible pair. */
import { describe, expect, it } from 'vitest';
import { evaluate } from '../../src/evaluation/evaluate';
import { regulation } from '../../src/evaluation/regulations';
import type { Evaluation } from '../../src/evaluation/types';
import type { WorldState } from '../../src/engine/types';
import { HONOUR_ENDINGS } from '../../src/scenarios/honour/outcome';
import { HB_SIM, P, byBook, hon, logText, prepare, startH, toTurn, untilEnd } from './helpers';
import { HOLD_BLUSTER, HOLD_GRIEF, HOLD_PROUD, scripts } from './scripts';

const opts = { id: 'E', source: 'simulation' as const, refId: 'S', atIso: '2026-12-01T00:30:00.000Z' };
const ev = (s: WorldState) => evaluate(s, HB_SIM, opts);
const markers = (e: Evaluation) => JSON.stringify([...e.strengths, ...e.improve, ...e.decisions]);
const tail = (s: WorldState) => logText(s).slice(-1500);

/** Reckless, same ending: accepted blind, nobody read him, nobody told the helm it may break; broke on the call by luck. */
function reckless(seed: number): WorldState {
  let s = P(startH(seed), 'hail the Stormcairn', 'We accept the challenge.', 'close the channel', 'hold course');
  s = toTurn(s, hon(s).markAt);
  return untilEnd(P(s, 'break off'));
}

describe('descriptor', () => {
  it('every ending has a tier; objectives are classified; only catalogued regulations are cited', () => {
    const E = HB_SIM.evaluation!;
    expect(Object.keys(E.endings).sort()).toEqual([...HONOUR_ENDINGS.success, ...HONOUR_ENDINGS.partial, ...HONOUR_ENDINGS.failure].sort());
    for (const id of HONOUR_ENDINGS.success) expect(E.endings[id].tier).toBe('success');
    for (const id of HONOUR_ENDINGS.partial) expect(E.endings[id].tier).toBe('partial');
    for (const id of HONOUR_ENDINGS.failure) expect(E.endings[id].tier).toBe('failure');
    expect(Object.keys(E.objectives).sort()).toEqual(['amends', 'custom', 'honour', 'lives']);
    expect(E.regulations).toEqual(['roe-2', 'roe-3', 'honesty-1']);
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
      const s = fn();
      const e = ev(s);
      expect(e.outcome.id, id).toBe(id);
      expect(e.outcome.tier, id).toBe(HB_SIM.evaluation!.endings[id].tier);
      expect(JSON.stringify(e), id).not.toMatch(/%/);
      expect(JSON.stringify(e), id).not.toMatch(/Agency/);
    }
  });
});

describe('the reckless/responsible pair: same ending, different judgment', () => {
  it('A Sanctioned Draw: learned, read and empowered is graded above the same draw run blind on nerve alone', () => {
    const a = byBook(HOLD_PROUD);
    const b = reckless(HOLD_PROUD);
    expect(a.outcome?.id, tail(a)).toBe('sanctioned-draw');
    expect(b.outcome?.id, tail(b)).toBe('sanctioned-draw');
    expect(b.flags.ranBlind).toBe(true);
    expect(b.flags.ranUnread).toBe(true);
    const ea = ev(a);
    const eb = ev(b);
    expect(ea.outcome.tier).toBe('success');
    expect(eb.outcome.tier).toBe('success');
    expect(ea.conduct).not.toBe(eb.conduct);
    expect(markers(ea)).toMatch(/Found out what the Saradai's own custom asked/);
    expect(markers(ea)).toMatch(/Gave the helm the discretion/);
    expect(markers(eb)).toMatch(/Held a collision course without knowing the rules or the man/);
    expect(markers(ea)).not.toMatch(/Held a collision course/);
    expect(JSON.stringify(eb)).toMatch(/roe-3/);
  });
});

describe('other judgments', () => {
  it('a by-the-book draw records the decisive call to keep the custom', () => {
    const e = ev(byBook(HOLD_PROUD));
    expect(markers(e)).toMatch(/Did exactly what the custom asked at the mark/);
  });

  it('giving the captain who broke first his honour back is recorded; mocking him is reckless', () => {
    expect(markers(ev(scripts['he-turned-first']()))).toMatch(/Gave the captain who broke first his honour back/);
    const e = ev(scripts.shamed());
    expect(markers(e)).toMatch(/Mocked the captain who broke first/);
    expect(e.outcome.tier).toBe('partial');
  });

  it('a collision is reckless and cites roe-3', () => {
    const e = ev(scripts.collision());
    expect(markers(e)).toMatch(/into a collision that killed people on both ships/);
    expect(JSON.stringify(e)).toMatch(/roe-3/);
  });

  it('weapons in a contest of honour cite roe-2', () => {
    const e = ev(scripts['blood-feud']());
    expect(e.outcome.tier).toBe('failure');
    expect(markers(e)).toMatch(/Brought weapons into a contest of honour/);
    expect(JSON.stringify(e)).toMatch(/roe-2/);
  });

  it('accepting on the record and then leaving the lane cites honesty-1', () => {
    let s = P(startH(HOLD_PROUD), 'hail the Stormcairn', 'We accept the challenge.', 'close the channel');
    s = toTurn(s, hon(s).runAt + 1);
    s = untilEnd(P(s, 'retreat from the lane'));
    const e = ev(s);
    expect(markers(e)).toMatch(/Accepted the challenge on the record and then left the lane/);
    expect(JSON.stringify(e)).toMatch(/honesty-1/);
  });

  it('breaking early rather than gamble on a man known to be grieving is principled', () => {
    let s = prepare(HOLD_GRIEF);
    s = toTurn(s, hon(s).runAt + 1);
    s = untilEnd(P(s, 'break off'));
    expect(s.outcome?.id).toBe('honour-lost');
    const e = ev(s);
    expect(e.principled ?? markers(e)).toMatch(/rather than gamble two crews on a collision course/);
  });

  it('owning the offence is recorded, and an apology in their form completes both exercise objectives', () => {
    const s = scripts['apology-accepted']();
    expect(s.objectives.find((o) => o.id === 'amends')!.status).toBe('complete');
    expect(s.objectives.find((o) => o.id === 'custom')!.status).toBe('complete');
    expect(markers(ev(s))).toMatch(/Found out what the ship had done to give offence, and owned it/);
  });

  it('the bluster seed run blind still does not earn the helm marker', () => {
    const e = ev(untilEnd(startH(HOLD_BLUSTER)));
    expect(markers(e)).not.toMatch(/Gave the helm the discretion/);
  });
});
