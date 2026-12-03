/** Training Simulation 025 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { ORIEL_ENDINGS } from '../../src/scenarios/oriel/outcome';
import type { WorldState } from '../../src/engine/types';
import { P, actOn, byBook, knows, logText, orl, prepare, seedWhere, shareAndJoin, startO, toTurn, until, untilEnd } from './helpers';
import { AGENT, DENY, ENGINE_OBSERVE, ENGINE_SECURE, FAILING_OBSERVE, FAILING_SECURE, LIB_OBSERVE, LIB_SECURE, messageLate, scripts } from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(ORIEL_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(ORIEL_ENDINGS.partial.length + ORIEL_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((ORIEL_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
    });
  }

  it('every id in ORIEL_ENDINGS has a script', () => {
    for (const id of [...ORIEL_ENDINGS.success, ...ORIEL_ENDINGS.partial, ...ORIEL_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the cost in lives', () => {
    for (const id of ['joint-expedition', 'asleep-and-whole', 'message-shared', 'shattered', 'gone-silent', 'seized']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody on the moon was hurt/);
    const p = scripts['the-pulse']();
    expect(p.outcome!.summary).toMatch(/\d+/);
    expect((p.counters.teamDead ?? 0) + (p.counters.soldiersDead ?? 0)).toBeGreaterThan(0);
    expect(scripts['shots-on-oriel']().flags.firedOnAxiom).toBe(true);
  });
});

describe('what the archive is decides it', () => {
  it('the same order (feed it power) keeps a dying library and shatters a waking one', () => {
    const fed = untilEnd(P(prepare(FAILING_OBSERVE), 'Okafor, feed power to the archive'));
    expect(fed.outcome?.id, tail(fed)).toBe('asleep-and-whole');
    const blind = untilEnd(P(startO(LIB_OBSERVE), 'hail the Lapwing', 'Do not cut a sample.', 'close the channel', 'Okafor, feed power to the archive'));
    expect(blind.outcome?.id, tail(blind)).toBe('shattered');
    expect(blind.flags.poweredBlind).toBe(true);
  });

  it('once Varga knows it is a library, the Chief refuses to feed it power', () => {
    const s = P(prepare(LIB_OBSERVE), 'Okafor, feed power to the archive');
    expect(s.flags.powerOrdered ?? false).toBe(false);
    expect(logText(s)).toMatch(/I am not rigging that/);
  });

  it('a machine: getting everyone out, or Varga pointing the dig team to the tuning shard, both bring it through', () => {
    const out = byBook(ENGINE_OBSERVE);
    expect(out.outcome?.id, tail(out)).toBe('joint-expedition');
    expect(out.flags.teamOutInTime).toBe(true);
    const tuned = untilEnd(P(prepare(ENGINE_OBSERVE), 'hail the Lapwing', 'Pull the tuning shard.', 'close the channel'));
    expect(tuned.flags.tuned, tail(tuned)).toBe(true);
    expect(tuned.outcome?.id).toBe('asleep-and-whole');
    expect(tuned.outcome?.summary).toMatch(/tuning shard/);
  });

  it('without the finding there is no tuning shard to pull', () => {
    const s = P(startO(ENGINE_OBSERVE), 'hail the Lapwing', 'Pull the tuning shard.');
    expect(s.flags.tuned ?? false).toBe(false);
    expect(logText(s)).toMatch(/Which shard/);
  });

  it('a machine with nobody cleared out kills the people in the cavern', () => {
    const s = untilEnd(P(prepare(ENGINE_OBSERVE)));
    expect(s.outcome?.id, tail(s)).toBe('the-pulse');
    expect(s.counters.teamDead).toBeGreaterThan(0);
  });

  it('a dying library recorded and shared after it goes dark is still its message to both powers', () => {
    const s = messageLate();
    expect(s.outcome?.id, tail(s)).toBe('message-shared');
  });

  it('a dying library recorded and kept for the ISA is a one-sided claim', () => {
    const s = untilEnd(P(prepare(FAILING_OBSERVE), 'Varga, record everything it sends'));
    expect(s.outcome?.id, tail(s)).toBe('seized');
    expect(s.flags.keptRecord).toBe(true);
  });
});

describe('the rival', () => {
  it("a Major under orders to take it home waits only once he has the science, and agrees only when he has it", () => {
    let s = P(prepare(LIB_SECURE), 'hail the Axiom', 'Major Steiner, I propose a joint expedition.');
    expect(s.flags.jointAgreed ?? false).toBe(false);
    expect(logText(s)).toMatch(/Show me what your science officer has found/);
    s = P(s, 'Major Steiner, we share our readings with you.', 'Major Steiner, I propose a joint expedition.');
    expect(s.flags.jointAgreed).toBe(true);
  });

  it('a Major under orders to take it home, never told, cuts into it', () => {
    const s = untilEnd(prepare(LIB_SECURE));
    expect(s.outcome?.id, tail(s)).toBe('shattered');
    expect(s.counters.shatteredBy).toBe(3);
  });

  it('a Major ordered to deny it lays charges unless a joint expedition is agreed', () => {
    const blown = untilEnd(prepare(DENY));
    expect(blown.outcome?.id, tail(blown)).toBe('shattered');
    expect(blown.counters.shatteredBy).toBe(4);
    const joint = byBook(DENY);
    expect(joint.outcome?.id, tail(joint)).toBe('joint-expedition');
  });

  it("the Savant's altered deep scan is caught only against the ship's own readings", () => {
    let s = P(startO(AGENT), 'hail the Axiom', 'Savant Falk, what do your scans show?', 'close the channel');
    expect(knows(s, 'doctored')).toBe(false);
    expect(logText(s)).toMatch(/a machine/);
    s = until(P(s, 'Varga, study the archive', 'hail the Lapwing', 'Do not cut a sample.', 'Place instruments on the shards.', 'close the channel'), (x) => knows(x, 'doctored') || knows(x, 'nature'), 8);
    expect(knows(s, 'doctored'), tail(s)).toBe(true);
  });

  it('a weapons lock on the Axiom hardens the Major, and a pressed claim is answered by escalation', () => {
    const s = P(prepare(seedWhere((v) => v.orders === 'observe' && v.nature === 'library')), 'lock weapons on the Axiom', 'wait');
    expect(s.flags.lockedOnAxiom).toBe(true);
    expect(s.counters.escalated).toBe(1);
    const c = P(prepare(LIB_OBSERVE), 'hail the Axiom', 'Oriel belongs to the ISA, and so does the archive.');
    expect(c.flags.pressedClaim).toBe(true);
  });

  it('leaving orbit before it settles leaves it to the Directorate', () => {
    const s = untilEnd(P(prepare(LIB_OBSERVE), 'leave orbit'));
    expect(['seized', 'shattered']).toContain(s.outcome?.id);
    expect(s.outcome?.success).toBe(false);
  });

  it('by the book on a secure seed of every kind succeeds', () => {
    for (const seed of [LIB_SECURE, ENGINE_SECURE, FAILING_SECURE]) {
      const s = actOn(shareAndJoin(prepare(seed)));
      expect(s.outcome?.success, `${seed} ${JSON.stringify(orl(s))} ${tail(s)}`).toBe(true);
    }
    void toTurn;
  });
});
