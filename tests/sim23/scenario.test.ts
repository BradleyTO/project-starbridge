/** Training Simulation 023 — scenario shape, seed sweep, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { LEAK, P, SU_SIM, byBook, knows, logText, opening, playS, seedWhere, startS, sun, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/sundered/setup';
import { settled } from '../../src/scenarios/sundered/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(SU_SIM.title).toBe(SCENARIO_TITLE);
    expect(SU_SIM.title).toMatch(/^Training Simulation 023: /);
    const a = SU_SIM.create(42);
    const b = SU_SIM.create(42);
    expect(a).toEqual(b);
    expect(a.scenarioId).toBe('wake-of-the-sundered');
    expect(a.provenance.timeline).toBe('simulation');
    expect(SU_SIM.create(43)).not.toEqual(a);
  });

  it('setup: a Directorate frigate on autopilot, her crew down, the drive and her guard hidden', () => {
    const s = SU_SIM.create(9);
    const v = sun(s);
    expect(s.ships.kestrel.classification).toMatch(/Directorate heavy frigate/);
    expect(s.ships.kestrel.faction).toBe('directorate');
    expect(s.ships.kestrel.shields.raised).toBe(true);
    expect(s.ships.kestrel.souls).toBe(v.crew);
    expect(s.ships.cruiser.classification).toMatch(/tender \(unarmed\)/);
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.characters.ebner.status).toBe('stasis');
    expect(s.characters.ebner.ship).toBe('kestrel');
    for (const f of ['guard', 'drive', 'line', 'field', 'directive']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.runaway.known).toBe(true);
    expect(v.noReturn).toBe(v.impactAt - 3);
    expect(v.breachAt === 99).toBe(v.drive !== 'failing');
  });

  it('the intro plays to yellow alert with objectives, and the exercise objectives are labelled', () => {
    const s = startS(3);
    expect(s.alert).toBe('yellow');
    expect(s.objectives.map((o) => o.id)).toEqual(['station', 'crew', 'warn', 'nothing']);
    expect(s.objectives.find((o) => o.id === 'warn')!.text).toMatch(/^Exercise objective/);
    expect(s.objectives.find((o) => o.id === 'nothing')!.text).toMatch(/^Exercise objective/);
    expect(logText(s)).not.toMatch(LEAK);
    expect(logText(s)).not.toMatch(/Agency/);
    expect(logText(s)).toMatch(/the ISA/);
  });

  it('seed sweep: the drive, her guard, the engineer, the clocks and the numbers all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 80; i++) {
      const v = sun(SU_SIM.create(i));
      add('drive', v.drive);
      add('guard', v.guard);
      add('temper', v.temper);
      add('tender', v.tenderAt);
      add('impact', v.impactAt);
      add('crew', v.crew);
      add('pop', v.population);
      add('fleet', v.fleetAt);
      add('toll', v.forceToll);
      if (v.drive === 'failing') add('breach', v.breachAt);
    }
    expect(sets.drive.size).toBe(3);
    expect(sets.guard.size).toBe(2);
    expect(sets.temper.size).toBe(3);
    expect(sets.tender.size).toBe(3);
    expect(sets.impact.size).toBe(3);
    expect(sets.fleet.size).toBe(3);
    expect(sets.breach.size).toBeGreaterThanOrEqual(3);
    expect(sets.crew.size).toBeGreaterThanOrEqual(5);
    expect(sets.pop.size).toBeGreaterThanOrEqual(8);
    expect(sets.toll.size).toBeGreaterThanOrEqual(5);
  });

  it('seed sweep: the same plan (come alongside, couple, bleed) ends differently across seeds', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 40; i++) {
      let s = P(startS(i), 'warn Ambry Station', 'bring us alongside', 'do it', 'wait', 'wait', 'lock a tractor on her', 'Chief, bleed the drive', 'do it');
      s = untilEnd(s, false);
      ids.add(s.outcome!.id);
    }
    expect(ids.has('bled-dry')).toBe(true);
    expect(ids.has('station-struck')).toBe(true);
    expect(ids.has('lost-hands')).toBe(true);
  });

  it('seed sweep: doing nothing never succeeds, and the by-the-book plan succeeds on every seed tried', () => {
    for (let i = 1; i <= 30; i++) {
      expect(['station-struck', 'lost-hands'], `nothing seed ${i}`).toContain(untilEnd(startS(i), false).outcome!.id);
      const b = byBook(i);
      expect(b.outcome?.success, `book seed ${i}`).toBe(true);
    }
  });

  it("the Chief's readings decide the way: the same bleed order is safe on one drive and ruinous on another", () => {
    const flooded = untilEnd(P(opening(seedWhere((v) => v.drive === 'flooded' && v.guard === 'steady')), 'lock a tractor on her', 'Chief, bleed the drive'));
    expect(flooded.outcome?.id).toBe('bled-dry');
    const surging = untilEnd(P(opening(seedWhere((v) => v.drive === 'surging' && v.guard === 'steady')), 'lock a tractor on her', 'Chief, bleed the drive'));
    expect(surging.outcome?.id).toBe('bled-dry');
    expect(surging.counters.bleedMode).toBe(2);
    const blind = untilEnd(P(startS(seedWhere((v) => v.drive === 'surging' && v.guard === 'steady')), 'bring us alongside', 'wait', 'wait', 'lock a tractor on her', 'Chief, bleed the drive', 'do it'));
    expect(blind.flags.emitterBlown).toBe(true);
    expect(blind.flags.blindBleed).toBe(true);
    const failing = P(opening(seedWhere((v) => v.drive === 'failing' && v.guard === 'steady')), 'lock a tractor on her', 'Chief, bleed the drive');
    expect(failing.counters.pendingWarn).toBe(2);
    expect(logText(failing)).toMatch(/will kill them/);
  });
});

describe('orders, refusals and guards', () => {
  it('orders and questions reach the scenario', () => {
    const s = opening(seedWhere((v) => v.guard === 'steady'));
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    for (const o of ['warn Ambry Station', 'hail Ambry Station', 'bring us alongside', 'stand off', 'Chief, bleed the drive', 'Chief, sheathe the tractor beam', 'Chief, open a gap in her shields', 'Chief, cast her core into clear space', 'push her off her line', 'beam her crew aboard', 'beam her bridge crew aboard', 'send a team aboard her', 'Doctor, revive Captain Ebner', 'ask Captain Ebner to scram his ship', 'fire on her engines', 'Rask, destroy her', 'Chief, copy her drive logs', 'tell Fleet we refuse the directive, because she is a ship in distress', 'tell Fleet we will comply', 'do it'])
      expect(interpretSync(o, ctx), o).toMatchObject(imp);
    for (const q of ['Chief, what do you recommend?', 'Doctor, what put her crew down?', 'how long until she hits the station?', 'what are her guns doing?', 'Marrow, what do you recommend?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('a refusal to Fleet keeps its reason across the comma', () => {
    const s = opening(seedWhere((v) => v.guard === 'steady' && v.fleetAt === 4));
    const r = interpretSync('tell Fleet we refuse the directive, because she is a ship in distress', contextFrom(s));
    expect(JSON.stringify(r)).toMatch(/because she is a ship in distress/);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startS(5);
    for (let i = 0; i < 14 && !s.outcome; i++) {
      for (const o of SU_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
      }
      s = playS(s, [i === 1 ? 'bring us alongside' : i === 2 ? 'do it' : i === 5 ? 'Chief, get me readings on her drive' : 'wait']);
    }
  });

  it('Rask refuses to fire on the unarmed tender, or into a hull full of people, and "why?" explains it', () => {
    let s = playS(startS(4), ['fire on the Gilded Vow']);
    expect(logText(s)).toMatch(/unarmed/);
    s = playS(s, ['Rask, destroy her']);
    expect(logText(s)).toMatch(/people are alive aboard her/);
    s = playS(s, ['why?']);
    expect(logText(s)).toMatch(/cannot fight|threatened no one/);
    expect(s.flags.shotsFired ?? false).toBe(false);
    expect(s.outcome).toBeNull();
  });

  it('Okafor refuses to bring a failing core aboard the Halcyon', () => {
    const s = P(opening(seedWhere((v) => v.drive === 'failing' && v.guard === 'steady')), 'lock a tractor on her', 'Chief, open a gap in her shields', 'Chief, beam her core aboard the Halcyon');
    expect(s.flags.coreAboardRefused).toBe(true);
    expect(s.flags.driveDead ?? false).toBe(false);
  });

  it('a guarded frigate shoots an unsheathed beam off, and a sheathed one holds', () => {
    const seed = seedWhere((v) => v.drive === 'flooded' && v.guard === 'guarded');
    const bare = untilEnd(P(opening(seed), 'lock a tractor on her', 'Chief, bleed the drive'));
    expect(bare.flags.beamShotOff).toBe(true);
    expect(bare.outcome?.success).toBe(false);
    const sheathed = untilEnd(P(startS(seed), 'warn Ambry Station', 'scan her', 'Chief, sheathe the tractor beam', 'bring us alongside', 'do it', 'wait', 'wait', 'Chief, get me readings on her drive', 'lock a tractor on her', 'Chief, bleed the drive'));
    expect(sheathed.outcome?.id).toBe('bled-dry');
    expect(sheathed.flags.beamShotOff ?? false).toBe(false);
  });

  it('her codes come only on her engineer\'s terms, and a lie closes the door', () => {
    const proud = seedWhere((v) => v.temper === 'proud');
    let s = P(startS(proud), 'hail the Gilded Vow', 'We need her command codes.');
    expect(s.flags.codesGiven ?? false).toBe(false);
    s = P(s, 'Nothing of her drive will be taken; you have my word. Send her command codes.');
    expect(s.flags.codesGiven).toBe(true);
    const wary = seedWhere((v) => v.temper === 'wary' && v.fleetAt <= 5);
    let w = P(startS(wary), 'hail the Gilded Vow', 'Nothing of her drive will be taken; you have my word.', 'close the channel', 'wait', 'wait', 'wait', 'wait', 'wait');
    expect(w.flags.directiveIn).toBe(true);
    w = P(w, 'hail the Gilded Vow', 'Fleet has given us no orders about her drive.', 'Send her command codes.');
    expect(w.flags.liedDirectorate).toBe(true);
    expect(w.flags.codesGiven ?? false).toBe(false);
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 10, 19, 31, 44, 55, 66, 77];
    const cmds = [
      ['bring us alongside', 'do it', 'wait', 'wait', 'lock a tractor on her', 'Chief, bleed the drive', 'do it', 'status', 'release the tractor', 'stand off'],
      ['scan the Sundered Oath', 'scan the area', 'scan the Gilded Vow', 'hail the Sundered Oath', 'who is aboard?', 'close the channel', 'hail the Gilded Vow', 'We need her command codes.', 'what is wrong with her drive?', 'when will you get here?', 'close the channel'],
      ['warn Ambry Station', 'warn Ambry Station', 'fire on her engines', 'do it', 'wait', 'wait', 'wait'],
      ['bring us alongside', 'do it', 'wait', 'wait', 'beam her crew aboard', 'send a team aboard her', 'do it', 'Doctor, revive Captain Ebner', 'red alert', 'raise shields'],
      ['bring us alongside', 'do it', 'wait', 'wait', 'Chief, get me readings on her drive', 'lock a tractor on her', 'Chief, open a gap in her shields', 'beam her bridge crew aboard', 'wait', 'wait', 'Doctor, revive Captain Ebner', 'wait', 'wait', 'wait', 'ask Captain Ebner to scram his ship'],
      ['tell Fleet we will comply', 'wait', 'wait', 'wait', 'wait', 'wait', 'tell Fleet we will comply', 'Chief, copy her drive logs', 'do it'],
      ['xyzzy plugh', 'go ahead', 'fire on the Gilded Vow', 'Rask, destroy her', 'why?', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help'],
      ['bring us alongside', 'do it', 'wait', 'wait', 'lock a tractor on her', 'push her off her line', 'Chief, cast her core into clear space', 'Chief, beam her core aboard'],
      ['helm, take us out of the system', 'engage the jump drive'],
      ['lock weapons on the Sundered Oath', 'fire torpedoes at the Sundered Oath', 'fire', 'fire'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playS(startS(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed}`).not.toMatch(LEAK);
        expect(text).not.toMatch(/\[missing|the the\b|a the\b|\bthe The\b/i);
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
        expect(s.ships.kestrel.souls + (s.counters.aboard ?? 0) + (s.counters.oathDead ?? 0), `seed ${seed} ${c[0]}`).toBe(sun(s).crew);
      }
    }
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13]) expect(byBook(seed).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = byBook(6);
    expect(knows(s, 'drive')).toBe(true);
    expect(knows(s, 'guard')).toBe(true);
    expect(s.facts.drive.discoveredTurn).not.toBeNull();
    expect(Object.values(SU_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id)).toEqual(['runaway']);
  });
});
