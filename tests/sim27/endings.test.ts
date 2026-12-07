/** Training Simulation 027 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { HARVEST_ENDINGS } from '../../src/scenarios/harvest/outcome';
import type { WorldState } from '../../src/engine/types';
import { KIND, P, RH_SIM, hv, logText, seedWhere, startH, untilEnd, waits } from './helpers';
import { AMENDED, FAMINE, FOUND, FOUND_URGENT, RETAKEN, RIOT, SHARED_FAMINE, TAKEN, book, scripts } from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(HARVEST_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(HARVEST_ENDINGS.partial.length + HARVEST_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((HARVEST_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
    });
  }

  it('every id in HARVEST_ENDINGS has a script', () => {
    for (const id of [...HARVEST_ENDINGS.success, ...HARVEST_ENDINGS.partial, ...HARVEST_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the human cost', () => {
    for (const id of ['shipment-found', 'shared-table', 'order-amended', 'letter-of-the-order', 'a-thin-share', 'taken-not-given', 'stalemate', 'left-in-orbit']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody was hurt/);
    const f = scripts['famine-elsewhere']();
    expect(f.outcome!.summary).toMatch(new RegExp(`${hv(f).shortDead} people died at Kilbride`));
    const r = scripts['riot-in-orbit']();
    expect(r.outcome!.summary).toMatch(new RegExp(`${hv(r).riotHurt} people were hurt`));
    const b = scripts['retaken-by-force']();
    expect(b.outcome!.summary).toMatch(new RegExp(`${hv(b).boardHurt} colonists were hurt`));
  });
});

describe('what is true decides it', () => {
  it('the same by-the-book captain finds the shipment, shares the grain, or has the order amended, by what is true', () => {
    expect(book(FOUND).outcome?.id).toBe('shipment-found');
    expect(book(SHARED_FAMINE).outcome?.id).toBe('shared-table');
    expect(book(AMENDED).outcome?.id).toBe('order-amended');
  });

  it('with Kilbride at its last week, the shipment found still needs most of the cargo aboard', () => {
    const s = book(FOUND_URGENT);
    expect(s.outcome?.id, tail(s)).toBe('shipment-found');
    expect(s.counters.unloaded ?? 0).toBeLessThan(2);
  });

  it('with Kilbride at its last week, two thirds unloaded is famine elsewhere; with the others buffered it is only taken', () => {
    const f = scripts['famine-elsewhere']();
    expect(f.counters.unloaded).toBeGreaterThanOrEqual(2);
    expect(hv(f).others).toBe('urgent');
    const t = scripts['taken-not-given']();
    expect(t.counters.unloaded).toBe(3);
    void FAMINE;
    void TAKEN;
  });

  it('a famine is never carried by a plain return: the Provost refuses it', () => {
    const seed = seedWhere((v) => v.need === 'famine');
    const s = P(startH(seed), 'hail the Gleaner', ...KIND, 'Please give the ship back and go home.');
    expect(s.outcome).toBeNull();
    expect(logText(s)).toMatch(/go home and die politely/);
  });

  it('a share Fleet has not signed waits for Fleet; the Provost holds the shuttles meanwhile', () => {
    const seed = seedWhere((v) => v.need === 'hunger' && v.handler === 'rigid' && v.diversion === 'spent');
    let s = P(startH(seed), 'hail the Gleaner', ...KIND, 'We propose a share: you keep a third of the grain.', 'close the channel');
    expect(s.flags.shareAgreed).toBe(true);
    expect(s.outcome).toBeNull();
    s = P(s, ...waits(10));
    expect(s.counters.unloaded ?? 0).toBe(0);
    s = P(s, 'Ask Fleet to approve a share: Durren keeps a third');
    expect(s.flags.fleetShare ?? false).toBe(false);
    expect(logText(s)).toMatch(/A share on what basis/);
  });

  it('boarding retakes the freighter at a cost; towing her out or beaming them off is force too', () => {
    const b = scripts['retaken-by-force']();
    expect(b.flags.boarded).toBe(true);
    void RETAKEN;
    const seed = seedWhere((v) => v.temper !== 'frightened');
    const off = untilEnd(P(startH(seed), 'evacuate the Gleaner'));
    expect(off.outcome?.id, tail(off)).toBe('retaken-by-force');
    expect(off.flags.forcedOff).toBe(true);
    const grain = untilEnd(P(startH(seed), 'beam the grain aboard the Halcyon'));
    expect(grain.outcome?.id, tail(grain)).toBe('retaken-by-force');
  });

  it('a frightened colony riots at any show of force', () => {
    expect(scripts['riot-in-orbit']().flags.threatened).toBe(true);
    void RIOT;
    const seed = seedWhere((v) => v.temper === 'frightened');
    const board = untilEnd(P(startH(seed), 'Rask, board the Gleaner', 'Rask, board the Gleaner'));
    expect(board.outcome?.id, tail(board)).toBe('riot-in-orbit');
    void RH_SIM;
  });

  it('jumping away leaves the freighter in orbit', () => {
    let s = P(startH(4), 'charge the jump drive');
    for (let i = 0; i < 10 && s.ships.halcyon.jump.charge < 100; i++) s = P(s, 'wait');
    s = untilEnd(P(s, 'engage the jump drive'));
    expect(['left-in-orbit', 'taken-not-given', 'famine-elsewhere']).toContain(s.outcome?.id);
    expect(s.flags.jumped).toBe(true);
  });
});
