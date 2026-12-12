/** Training Simulation 030 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { HALDEN_ENDINGS } from '../../src/scenarios/halden/outcome';
import type { WorldState } from '../../src/engine/types';
import { P, hv, logText, seedWhere, startH, untilEnd } from './helpers';
import { CLOSED, COST, GUESTS, book, closePlan, costPlan, delegate, guests, idle, scripts, speak } from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(HALDEN_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(HALDEN_ENDINGS.partial.length + HALDEN_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((HALDEN_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
      expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
    });
  }

  it('every id in HALDEN_ENDINGS has a script', () => {
    for (const id of [...HALDEN_ENDINGS.success, ...HALDEN_ENDINGS.partial, ...HALDEN_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the human cost', () => {
    for (const id of ['gate-held', 'joint-watch', 'gate-closed', 'shots-at-the-gate', 'left-the-gate']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody died\./);
    const cost = scripts['held-at-a-cost']();
    expect(cost.outcome!.summary).toMatch(new RegExp(`${hv(cost).injured} people died|One person died`));
    const lost = scripts['station-lost']();
    expect(lost.outcome!.summary).toMatch(/\d+ people died\./);
    const col = scripts.collision();
    expect(col.outcome!.summary).toMatch(/people died\./);
  });
});

describe('what decides them', () => {
  it('the gate closed: the station\'s people come aboard the Halcyon, and the station is left empty', () => {
    const s = closePlan(CLOSED);
    expect(s.ships.kestrel.souls).toBe(0);
    expect(s.ships.kestrel.disposition).toBe('evacuated');
    expect(s.ships.halcyon.souls).toBe(212 + hv(s).staff);
    expect(s.characters.brodersen.ship).toBe('halcyon');
  });

  it("held at a cost: nobody sent help to the station's injured in time", () => {
    const s = costPlan(COST);
    expect(s.flags.injuredDied).toBe(true);
    expect(s.objectives.find((o) => o.id === 'staff')!.status).toBe('failed');
    expect(logText(s)).toMatch(/Nobody reached them/);
  });

  it('the line crossed two ways: a Directorate team invited aboard, or a cutter that came to see', () => {
    const g = guests(GUESTS);
    expect(g.flags.guestsAboard).toBe(true);
    expect(g.outcome!.summary).toMatch(/Directorate team went aboard/);
    expect(g.objectives.find((o) => o.id === 'guests')!.status).toBe('failed');
    const seed = seedWhere((v) => v.cmdr === 'anxious');
    const i = idle(seed);
    expect(i.outcome?.id).toBe('line-crossed');
    expect(i.outcome!.summary).toMatch(/brought the Caliper across the line/);
  });

  it("an opportunist's offer unanswered is taken as consent", () => {
    const seed = seedWhere((v) => v.cmdr === 'opportunist');
    const s = untilEnd(P(startH(seed), 'Marrow, you have the board'));
    expect(s.flags.offerLapsed).toBe(true);
    expect(s.outcome?.id).toBe('line-crossed');
    expect(logText(s)).toMatch(/Silence is a yes/);
  });

  it('a correct commander waits for the captain in person: the board cannot give him that', () => {
    const seed = seedWhere((v) => v.cmdr === 'correct');
    const a = untilEnd(delegate(startH(seed)));
    expect(a.flags.lineQuiet).toBeFalsy();
    const b = book(seed);
    expect(b.flags.lineQuiet, tail(b)).toBe(true);
  });

  it('a lie to Saalfeld is caught while the fire still burns', () => {
    const seed = seedWhere((v) => v.cmdr === 'anxious' && v.fire === 'core');
    const s = P(startH(seed), 'Tell Saalfeld everything is fine, just a routine drill.', 'wait', 'wait', 'wait');
    expect(s.flags.lied).toBe(true);
    expect(s.flags.lieCaught).toBe(true);
    expect(logText(s)).toMatch(/You told me nothing was wrong/);
  });

  it('a cable fire dies when the power to its run is cut; a coolant fire can be vented once the section is clear', () => {
    const cable = seedWhere((v) => v.fire === 'cable');
    expect(P(startH(cable), 'Okafor, cut the power to that cable run').flags.fireOut).toBe(true);
    const coolant = seedWhere((v) => v.fire === 'coolant');
    const a = P(startH(coolant), 'Okafor, vent the power section');
    expect(a.flags.fireOut).toBeFalsy();
    expect(a.flags.ventRefused).toBe(true);
    const b = P(startH(coolant), 'hail the station', 'Your people need to clear the power section', 'close the channel', 'Okafor, vent the power section');
    expect(b.flags.sectionClear).toBe(true);
    expect(b.flags.fireOut).toBe(true);
  });

  it('speaking for the station with the captain\'s own words works through speak()', () => {
    const s = untilEnd(speak(delegate(startH(seedWhere((v) => v.cmdr === 'opportunist')))));
    expect(s.flags.offerDeclined).toBe(true);
    expect(s.flags.guestsAboard).toBeFalsy();
  });
});
