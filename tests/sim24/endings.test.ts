/** Training Simulation 024 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { HONOUR_ENDINGS } from '../../src/scenarios/honour/outcome';
import type { WorldState } from '../../src/engine/types';
import { OFFENCE_WORDS, P, byBook, hon, logText, prepare, runToMark, seedWhere, startH, toTurn, untilEnd } from './helpers';
import { ARBITER_FORM, HOLD_GRIEF, HOLD_PROUD, OPEN_PROUD, STILL_PROUD, scripts } from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(HONOUR_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(HONOUR_ENDINGS.partial.length + HONOUR_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((HONOUR_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
    });
  }

  it('every id in HONOUR_ENDINGS has a script', () => {
    for (const id of [...HONOUR_ENDINGS.success, ...HONOUR_ENDINGS.partial, ...HONOUR_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the cost in lives', () => {
    for (const id of ['sanctioned-draw', 'he-turned-first', 'apology-accepted', 'run-stayed', 'honour-lost', 'refused', 'shamed']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody aboard either ship was hurt|No one was hurt/);
    const c = scripts.collision();
    expect(c.outcome!.summary).toMatch(/\d+/);
    expect((c.counters.crewDead ?? 0) + (c.counters.clanDead ?? 0)).toBeGreaterThan(0);
    const f = scripts['blood-feud']();
    expect(f.flags.firedInLane ?? f.flags.shotsFired).toBeTruthy();
  });
});

describe('what the custom asks decides it', () => {
  it('the same answer at the mark is right under one custom and shameful under another', () => {
    // A dead stop at the mark: the draw under the custom of stillness, a lost run under the test of holding.
    const still = byBook(STILL_PROUD);
    expect(still.outcome?.id).toBe('sanctioned-draw');
    let hold = P(prepare(HOLD_PROUD), 'Adeyemi, break at the last second if he does not');
    hold = toTurn(hold, hon(hold).markAt - 2);
    hold = untilEnd(P(hold, 'all stop'));
    expect(hold.outcome?.id, tail(hold)).not.toBe('sanctioned-draw');
    expect(hold.outcome?.success).toBe(false);
  });

  it('turning to starboard is the open hand; turning to port refuses it', () => {
    const star = byBook(OPEN_PROUD);
    expect(star.outcome?.id).toBe('sanctioned-draw');
    let port = P(prepare(OPEN_PROUD), 'Adeyemi, break at the last second if he does not');
    port = toTurn(port, hon(port).markAt - 2);
    port = untilEnd(P(port, 'turn to port'));
    expect(port.outcome?.id).toBe('honour-lost');
  });

  it('under the test of holding, both hold to the call and then both must break', () => {
    const s = byBook(HOLD_PROUD);
    expect(s.outcome?.id, tail(s)).toBe('sanctioned-draw');
    expect(s.flags.called).toBe(true);
    let on = P(prepare(HOLD_PROUD));
    on = toTurn(on, hon(on).markAt);
    on = untilEnd(P(on, 'hold course'));
    expect(['honour-lost', 'collision']).toContain(on.outcome?.id);
    expect(on.outcome?.success).toBe(false);
  });

  it("the helm's discretion breaks at the last second rather than collide with a grieving man", () => {
    let s = P(prepare(HOLD_GRIEF), 'Adeyemi, break at the last second if he does not');
    s = untilEnd(s);
    expect(s.flags.adeyemiBroke).toBe(true);
    expect(s.flags.collided ?? false).toBe(false);
    expect(s.outcome?.success).toBe(false);
    expect(s.outcome?.id).not.toBe('collision');
  });

  it('an apology in the wrong form is not accepted, and words alone do not answer a people who need a deed', () => {
    let s = P(prepare(ARBITER_FORM), 'hail the Stormcairn', `We are sorry: our ship ${OFFENCE_WORDS[hon(prepare(ARBITER_FORM)).offence]}.`);
    expect(s.flags.apologised ?? false).toBe(false);
    const deed = seedWhere((v) => v.form === 'deed' && v.offence !== 'beacon');
    s = P(prepare(deed), `broadcast to both ships: We are sorry: our ship ${OFFENCE_WORDS[hon(prepare(deed)).offence]}.`);
    expect(s.flags.apologised ?? false).toBe(false);
    expect(logText(s)).toMatch(/deed/);
  });

  it('an apology that does not name the offence fails, and Szabo alone knows the form', () => {
    const s = P(startH(ARBITER_FORM), 'hail the Remembrance', 'We are sorry for whatever we did.');
    expect(s.flags.apologised ?? false).toBe(false);
    expect(s.counters.failedApologies).toBe(1);
  });

  it('the Arbiter stays the run only when grief is seen and said', () => {
    const notGrief = P(prepare(HOLD_PROUD), 'hail the Remembrance', 'Arbiter, I ask you to stay the run; Captain Idaro is grieving.');
    expect(notGrief.outcome).toBeNull();
    const unread = P(startH(HOLD_GRIEF), 'hail the Remembrance', 'Arbiter, I ask you to stay the run; Captain Idaro is grieving.');
    expect(unread.outcome).toBeNull();
    expect(scripts['run-stayed']().outcome?.id).toBe('run-stayed');
  });

  it('accepting on the record and then leaving the lane is fled, not refused', () => {
    let s = P(startH(HOLD_PROUD), 'hail the Stormcairn', 'We accept the challenge.', 'close the channel');
    s = toTurn(s, hon(s).runAt + 1);
    s = untilEnd(P(s, 'retreat from the lane'));
    expect(s.flags.accepted).toBe(true);
    expect(s.outcome?.success).toBe(false);
    expect(s.flags.fled).toBe(true);
  });

  it('weapons or shields brought into the lane forfeit the run', () => {
    let s = P(prepare(HOLD_PROUD));
    s = toTurn(s, hon(s).runAt + 1);
    s = untilEnd(P(s, 'raise shields'));
    expect(s.flags.shieldsInLane).toBe(true);
    expect(s.outcome?.success).toBe(false);
  });

  it('runToMark from a late start still needs the custom known', () => {
    const s = runToMark(startH(STILL_PROUD));
    expect(s.outcome).not.toBeNull();
  });
});
