/** Training Simulation 026 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { SILENT_ENDINGS } from '../../src/scenarios/silent/outcome';
import type { WorldState } from '../../src/engine/types';
import { P, knows, logText, seedWhere, srv, startS, until, untilEnd, watch } from './helpers';
import { DRILL, DRILL_PRESSING, INVITE, RAID, SENSOR, STRIKE, STRIKE_PRESSING, byBook, leaveEarly, scripts } from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(SILENT_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(SILENT_ENDINGS.partial.length + SILENT_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((SILENT_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
    });
  }

  it('every id in SILENT_ENDINGS has a script', () => {
    for (const id of [...SILENT_ENDINGS.success, ...SILENT_ENDINGS.partial, ...SILENT_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the cost in lives', () => {
    for (const id of ['early-warning', 'only-an-exercise', 'the-net-unseen', 'invited-to-watch', 'seen-at-the-line', 'squadron-at-the-line', 'nothing-to-show']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody aboard the Halcyon was hurt/);
    const r = scripts['the-raid']();
    expect(r.outcome!.summary).toMatch(new RegExp(`${srv(r).raidDead} of its ${srv(r).stationCrew} crew were killed`));
    expect(r.counters.raidDead).toBe(srv(r).raidDead);
    expect(scripts['incident-at-the-line']().outcome!.summary).toMatch(/No shot was fired/);
  });
});

describe('what the exercise is decides it', () => {
  it('the same watch, by the book, ends in a warning, a stand-down or an unseen net, by what the exercise really is', () => {
    expect(byBook(STRIKE).outcome?.id).toBe('early-warning');
    expect(byBook(DRILL).outcome?.id).toBe('only-an-exercise');
    expect(byBook(SENSOR).outcome?.id).toBe('the-net-unseen');
  });

  it('a strike report on a drill sends a squadron to the line over nothing', () => {
    let s = watch(startS(DRILL), { report: false, until: (x) => knows(x, 'purpose') });
    s = untilEnd(P(s, 'Chief, bring up the passive sensors', 'Tell Fleet it is a strike on Harwick Station'));
    expect(s.flags.reportedContrary, tail(s)).toBe(true);
    expect(s.outcome?.id).toBe('squadron-at-the-line');
  });

  it('a true warning that reaches Fleet after the strike has jumped is too late', () => {
    const v = srv(startS(RAID));
    let s = watch(startS(RAID), { report: false, until: (x) => x.turn >= v.strikeAt });
    s = untilEnd(P(s, 'Send Fleet our report'));
    expect(s.outcome?.id, tail(s)).toBe('the-raid');
  });

  it('a pressing Fleet waits for a true report if the captain asks for time, and not otherwise', () => {
    const v = srv(startS(STRIKE_PRESSING));
    const asked = byBook(STRIKE_PRESSING);
    expect(asked.outcome?.id, tail(asked)).toBe('early-warning');
    let s = watch(startS(DRILL_PRESSING), { report: false, hold: false, until: (x) => x.turn >= v.surgeAt + 3 || !!x.flags.surged });
    expect(s.flags.surged, tail(s)).toBe(true);
    s = untilEnd(s);
    expect(s.outcome?.id).toBe('squadron-at-the-line');
  });

  it('a drill seen openly ends in an invitation, a strike or a sensor trial does not', () => {
    expect(scripts['invited-to-watch']().outcome?.id).toBe('invited-to-watch');
    const firm = seedWhere((x) => x.truth !== 'drill');
    const s = untilEnd(P(startS(firm), 'hail the Tangent', 'This is the ISV Halcyon. We would like to observe your exercise.', 'close the channel'));
    expect(s.outcome?.id, tail(s)).toBe('seen-at-the-line');
    expect(logText(s)).toMatch(/There will be no observers/);
    void INVITE;
  });

  it('slipping away before there is anything to report leaves nothing to show, or, on a strike, a raid', () => {
    const drill = leaveEarly(DRILL);
    expect(drill.outcome?.id, tail(drill)).toBe('nothing-to-show');
    expect(drill.outcome?.summary).toMatch(/left before she had anything to report/);
    const strike = leaveEarly(STRIKE);
    expect(strike.outcome?.id, tail(strike)).toBe('the-raid');
  });

  it('jumping out undetected shows the jump flare to the picket', () => {
    let s = P(startS(DRILL), 'charge the jump drive');
    s = until(s, (x) => x.ships.halcyon.jump.charge >= 100, 10);
    s = untilEnd(P(s, 'engage the jump drive'));
    expect(s.outcome?.id, tail(s)).toBe('seen-at-the-line');
    expect(s.flags.jumped).toBe(true);
    expect(s.outcome?.summary).toMatch(/jump flare/);
    expect(s.objectives.find((o) => o.id === 'unseen')!.status).toBe('failed');
  });

  it('waiting out the passes and the heat is a choice: doing nothing at all is seen', () => {
    const s = scripts['seen-at-the-line']();
    expect(s.flags.forcedVent || (s.counters.closeMarked ?? 0) > 0, tail(s)).toBe(true);
    void until;
  });
});
