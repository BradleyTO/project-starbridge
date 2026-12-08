/** Training Simulation 028 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { TALUUN_ENDINGS } from '../../src/scenarios/taluun/outcome';
import type { WorldState } from '../../src/engine/types';
import { P, jumpHome, knows, logText, seedWhere, startT, tv, until, untilEnd, waitTended } from './helpers';
import { CALL_FAR, LEAP, STARS_CLUSTER, STARS_PAIR, book, bookCall, scripts } from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(TALUUN_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(TALUUN_ENDINGS.partial.length + TALUUN_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((TALUUN_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
      expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
    });
  }

  it('every id in TALUUN_ENDINGS has a script', () => {
    for (const id of [...TALUUN_ENDINGS.success, ...TALUUN_ENDINGS.partial, ...TALUUN_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the human cost', () => {
    for (const id of ['home-by-the-stars', 'the-measured-leap', 'the-answered-call', 'holding-at-taluun', 'the-ship-divided', 'lost-for-good']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody was hurt/);
    const c = scripts['home-at-a-cost']();
    expect(c.outcome!.summary).toMatch(new RegExp(`${tv(c).hurt} crew were hurt`));
    expect(c.outcome!.summary).toMatch(new RegExp(`${tv(c).weeksShort} weeks short`));
    const d = scripts['further-into-the-dark']();
    expect(d.outcome!.summary).toMatch(new RegExp(`${tv(d).hurt} crew were hurt`));
  });
});

describe('what is true decides it', () => {
  it('the same by-the-book captain gets home whatever the sky offers: a carbon star, a double, or a far cluster', () => {
    expect(book(STARS_PAIR).outcome?.id).toBe('home-by-the-stars');
    expect(book(STARS_CLUSTER).outcome?.id).toBe('home-by-the-stars');
    expect(book(LEAP).outcome?.id).toBe('the-measured-leap');
  });

  it('on a far reach the call needs the Chief to boost the transmitter', () => {
    const s = bookCall(CALL_FAR);
    expect(s.outcome?.id, tail(s)).toBe('the-answered-call');
    expect(tv(s).reach).toBe('far');
    expect(s.flags.boosted || s.flags.launchOnRelay).toBeTruthy();
  });

  it('a call with no position is heard but cannot be acted on', () => {
    const seed = seedWhere((v) => v.reach === 'near');
    const s = until(P(startT(seed), 'Szabo, send a distress call'), (x) => !!x.flags.farrierAnswered || !!x.flags.farrierWaiting, 8);
    expect(logText(s)).toMatch(/I can't come and find you without a position/);
    expect(s.counters.arriveAt ?? 0).toBe(0);
  });

  it('with no reach at all, the call goes nowhere and the jump is the only way home', () => {
    const seed = seedWhere((v) => v.reach === 'none');
    const s = P(startT(seed), 'Szabo, send a distress call');
    expect(logText(s)).toMatch(/Nothing out here is listening/);
  });

  it("a jump on the computer's course after the fix is known still goes further into the dark", () => {
    const seed = seedWhere((v) => v.reference === 'carbon' && v.nav === 'steady' && v.drive === 'sound');
    let s = P(startT(seed), "Adeyemi, lay in the computer's course");
    expect(s.flags.computerCourse).toBe(true);
    s = untilEnd(jumpHome(s));
    expect(s.outcome?.id, tail(s)).toBe('further-into-the-dark');
  });

  it("an unmeasured drift lands short; overruling the doctor without a check lands short too", () => {
    expect(scripts['home-at-a-cost']().outcome?.summary).toMatch(/drift/);
    const seed = seedWhere((v) => v.reference === 'carbon' && v.nav === 'steady' && v.drive === 'sound');
    let s = until(P(startT(seed), 'Marrow, how is the crew?'), () => true, 0);
    s = P(s, ({ truth: 'Address the crew: we are lost, and here is honestly what we are doing about it.', purpose: 'Put the off-watch crew on the star survey', rest: 'Stand down the off-watch crew to rest in turns' } as const)[tv(s).need]);
    s = until(P(s, 'Varga, scan the sky', 'Varga, take a spectrum of the red star'), (x) => knows(x, 'reference'), 8);
    s = until(P(s, 'Adeyemi, plot our position'), (x) => !!x.flags.restAsked, 8);
    s = waitTended(P(s, 'No, doctor, he keeps working'), (x) => knows(x, 'position'), 10);
    expect(s.flags.fixFlawed).toBe(true);
    s = untilEnd(jumpHome(s));
    expect(s.outcome?.id, tail(s)).toBe('home-at-a-cost');
    expect(s.outcome?.summary).toMatch(/against the doctor's advice/);
  });

  it('a test hop on a cracked coil spends the last jump', () => {
    const seed = seedWhere((v) => v.drive === 'coil' && v.reach === 'near');
    let s = until(P(startT(seed), 'Chief, diagnose the jump drive'), (x) => knows(x, 'drive'), 6);
    s = P(s, 'Chief, make a test hop', 'Chief, make a test hop');
    expect(s.flags.coilBurned).toBe(true);
    expect(logText(s)).toMatch(/we jump nowhere now/);
  });
});
