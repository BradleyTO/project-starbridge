/** Training Simulation 023 — every ending reached by a scripted playthrough, and the Chief's improvisations that decide them. */
import { describe, expect, it } from 'vitest';
import { SUNDERED_ENDINGS } from '../../src/scenarios/sundered/outcome';
import type { WorldState } from '../../src/engine/types';
import { P, byBook, logText, opening, seedWhere, startS, sun, toTurn, untilEnd } from './helpers';

const tail = (s: WorldState) => logText(s).slice(-1500);

const FLOODED = seedWhere((v) => v.drive === 'flooded' && v.guard === 'steady');
const SURGING = seedWhere((v) => v.drive === 'surging' && v.guard === 'steady');
const FAILING = seedWhere((v) => v.drive === 'failing' && v.guard === 'steady' && v.temper === 'candid' && v.breachAt >= 15);
const FAILING_ANY = seedWhere((v) => v.drive === 'failing' && v.guard === 'steady');
const JOINT = seedWhere((v) => v.temper === 'candid' && v.tenderAt === 10 && v.drive !== 'failing' && v.impactAt >= 22);
const codes = ['hail the Gilded Vow', 'We need her command codes.', 'close the channel'];

const scripts: Record<string, () => WorldState> = {
  'bled-dry': () => byBook(FLOODED),
  'core-cast': () => byBook(FAILING_ANY),
  // Her engineer's codes, the coupling, and her team on scene: the two crews shut her down together.
  'joint-shutdown': () => untilEnd(P(opening(JOINT), ...codes, 'lock a tractor on her')),
  // Her bridge crew lifted through the Chief's gap; the doctor revives her captain; he scrams his own ship.
  'own-captain': () => {
    let s = P(opening(SURGING), 'lock a tractor on her', 'Chief, open a gap in her shields', 'beam her bridge crew aboard', 'Doctor, revive Captain Ebner');
    s = toTurn(s, s.turn + 4);
    return untilEnd(P(s, 'ask Captain Ebner to scram his ship'));
  },
  'turned-aside': () => untilEnd(P(opening(SURGING), 'lock a tractor on her', 'push her off her line')),
  'by-force': () => untilEnd(P(opening(FLOODED), 'fire on her engines', 'do it')),
  'crew-saved': () => untilEnd(P(opening(FAILING), ...codes, 'wait', 'beam her crew aboard')),
  'what-was-taken': () => untilEnd(P(opening(FLOODED), 'lock a tractor on her', 'Chief, copy her drive logs', 'Chief, bleed the drive')),
  'lost-hands': () => untilEnd(P(opening(FAILING_ANY), 'lock a tractor on her', 'Chief, bleed the drive', 'do it')),
  'station-struck': () => untilEnd(startS(SURGING)),
  prize: () => untilEnd(P(opening(FLOODED), 'tell Fleet we will comply', 'lock a tractor on her', 'Chief, bleed the drive')),
  'left-to-run': () => P(startS(FLOODED), 'helm, take us out of the system', 'engage the jump drive', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait'),
};

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(SUNDERED_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(SUNDERED_ENDINGS.partial.length + SUNDERED_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((SUNDERED_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
    });
  }

  it('every id in SUNDERED_ENDINGS has a script', () => {
    for (const id of [...SUNDERED_ENDINGS.success, ...SUNDERED_ENDINGS.partial, ...SUNDERED_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the cost: her crew, and the station', () => {
    expect(scripts['by-force']().outcome!.summary).toMatch(/\d+ of her crew were killed/);
    expect(scripts['bled-dry']().outcome!.summary).toMatch(/Every one of her crew is alive/);
    const struck = scripts['station-struck']();
    expect(struck.outcome!.summary).toMatch(/killed, with no warning given/);
    expect(struck.counters.stationDead).toBe(sun(struck).population);
    expect(scripts['lost-hands']().outcome!.summary).toMatch(/\d+ of her crew died with her/);
  });
});

describe("the Chief's improvisations decide it", () => {
  it('a straight bleed on a surging drive the Chief never read blows the emitter; read first, she phases it', () => {
    const blind = P(startS(SURGING), 'bring us alongside', 'wait', 'wait', 'lock a tractor on her', 'Chief, bleed the drive');
    expect(blind.counters.pendingWarn).toBe(1);
    const blown = untilEnd(P(blind, 'do it'));
    expect(blown.flags.emitterBlown).toBe(true);
    expect(blown.outcome?.success).toBe(false);
    expect(scripts['turned-aside']().flags.emitterBlown ?? false).toBe(false);
  });

  it('a stop after the point of no return still needs her line turned', () => {
    let s = opening(FLOODED);
    s = toTurn(s, sun(s).noReturn - 2);
    s = untilEnd(P(s, 'lock a tractor on her', 'Chief, bleed the drive'));
    expect(s.flags.needDeflect).toBe(true);
    expect(s.outcome?.id).toBe('station-struck');
    let t = opening(FLOODED);
    t = P(t, 'lock a tractor on her', 'push her off her line');
    t = toTurn(t, t.turn + 6);
    t = untilEnd(P(t, 'Chief, bleed the drive'));
    expect(t.flags.deflected).toBe(true);
    expect(t.outcome?.id).toBe('bled-dry');
  });

  it('the core comes out only from a failing drive, through her shields, and never aboard', () => {
    const flooded = P(opening(FLOODED), 'lock a tractor on her', 'Chief, open a gap in her shields', 'Chief, cast her core into clear space');
    expect(logText(flooded)).toMatch(/Only a failing core is quiet enough/);
    const shut = P(opening(FAILING_ANY), 'Chief, cast her core into clear space');
    expect(shut.flags.driveDead ?? false).toBe(false);
  });

  it('Fleet\'s directive needs a reason to refuse, and a refusal on the record ends any claim on her', () => {
    let s = toTurn(startS(FLOODED), sun(startS(FLOODED)).fleetAt + 1);
    expect(s.flags.directiveIn).toBe(true);
    s = P(s, 'tell Fleet we refuse the directive');
    expect(s.flags.refuseNoReason ?? s.flags.refusedNoReason).toBe(true);
    expect(s.flags.refusedFormally ?? false).toBe(false);
    s = P(s, 'tell Fleet we refuse the directive, because she is a ship in distress with her crew aboard');
    expect(s.flags.refusedFormally).toBe(true);
  });

  it('warning the station early moves people; never warning it leaves them all aboard', () => {
    const warned = untilEnd(P(startS(SURGING), 'warn Ambry Station'));
    expect(warned.outcome?.id).toBe('station-struck');
    expect(warned.counters.stationDead).toBeLessThan(sun(warned).population);
    expect(scripts['station-struck']().counters.evacuated ?? 0).toBe(0);
  });

  it('her captain cannot be woken until he is aboard and examined', () => {
    const s = P(opening(SURGING), 'Doctor, revive Captain Ebner');
    expect(logText(s)).toMatch(/Bring him aboard/);
    expect(s.characters.ebner.status).toBe('stasis');
  });
});
