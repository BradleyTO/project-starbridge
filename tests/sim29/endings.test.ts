/** Training Simulation 029 — every ending reached by a scripted playthrough, and the details that decide them. */
import { describe, expect, it } from 'vitest';
import { NEUTRAL_ENDINGS } from '../../src/scenarios/neutral/outcome';
import type { WorldState } from '../../src/engine/types';
import { P, knows, logText, nv, seedWhere, startN, until, untilEnd } from './helpers';
import {
  BAD_OURS, BEAM, CLEAN_IMPLANT, CLEAN_SNATCH, CLEAN_SWITCH, CLIMB_PROUD, QUIET_IMPLANT, QUIET_SEAL, answerProbe, beam, book, bookCatch, bookSeal, climb, findOurs, foldOurs, keepOurs, scripts,
} from './scripts';

const tail = (s: WorldState) => logText(s).slice(-1500);

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(NEUTRAL_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(NEUTRAL_ENDINGS.partial.length + NEUTRAL_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((NEUTRAL_ENDINGS.success as readonly string[]).includes(id));
      expect(s.outcome?.summary.length).toBeGreaterThan(40);
      expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
    });
  }

  it('every id in NEUTRAL_ENDINGS has a script', () => {
    for (const id of [...NEUTRAL_ENDINGS.success, ...NEUTRAL_ENDINGS.partial, ...NEUTRAL_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('every summary states the human cost', () => {
    for (const id of ['clean-exchange', 'quiet-correction', 'climb-down', 'bad-bargain', 'adjourned', 'back-to-cells', 'walked-away']) expect(scripts[id]().outcome!.summary, id).toMatch(/Nobody was hurt/);
    const sh = scripts['concourse-shooting']();
    expect(sh.outcome!.summary).toMatch(new RegExp(`${nv(sh).shootHurt} people were hurt`));
    const se = scripts['station-seized']();
    expect(se.outcome!.summary).toMatch(new RegExp(`detail of ${nv(se).detail}`));
  });
});

describe('what is true decides it', () => {
  it('the same by-the-book captain gets a clean exchange whatever the Directorate planned', () => {
    for (const seed of [CLEAN_SWITCH, CLEAN_SNATCH, CLEAN_IMPLANT]) {
      const s = book(seed);
      expect(s.outcome?.id, tail(s)).toBe('clean-exchange');
      expect(s.flags.theirsBy_leverage).toBe(true);
      expect(s.flags.sourceShown).toBeFalsy();
    }
  });

  it('a double cross is caught at the hall by the doctor, or the bay sealed by an honest Stationmaster, and handled quietly', () => {
    expect(bookCatch(QUIET_IMPLANT).outcome?.id).toBe('quiet-correction');
    expect(bookCatch(QUIET_IMPLANT).flags.implantFound).toBe(true);
    const s = bookSeal(QUIET_SEAL);
    expect(s.outcome?.id, tail(s)).toBe('quiet-correction');
    expect(s.flags.baySealed).toBe(true);
    expect(nv(s).master).toBe('neutral');
  });

  it('a caught switch said aloud in front of the station collapses the exchange', () => {
    const seed = seedWhere((v) => v.dir === 'switch' && v.legate !== 'wary');
    let s = until(P(startN(seed), 'Doctor, meet our people at the crossing'), (x) => !!x.flags.caught || !!x.outcome, 25);
    expect(s.flags.caught, tail(s)).toBe(true);
    s = untilEnd(P(s, 'Tell the Legate in front of everyone that the Directorate is a cheat and a liar.'));
    expect(s.outcome?.id, tail(s)).toBe('back-to-cells');
  });

  it("on a warned bay a bought Stationmaster tips the Legate off: she stands it down, but trusts the ISA less", () => {
    const seed = seedWhere((v) => v.dir === 'snatch' && v.master === 'bought');
    let s = findOurs(startN(seed));
    s = foldOurs(s);
    const t0 = s.characters.vossberg.trust;
    s = P(s, 'Tell the Stationmaster there is an armed detail in the sealed bay.');
    expect(s.flags.masterTipped).toBe(true);
    expect(s.flags.theirsDown).toBe(true);
    expect(s.characters.vossberg.trust).toBeLessThan(t0);
  });

  it('a proud Legate climbs down only when her own trick is named as well', () => {
    const s = climb(CLIMB_PROUD);
    expect(s.outcome?.id, tail(s)).toBe('climb-down');
    expect(knows(s, 'dirTrick')).toBe(true);
    const seed = seedWhere((v) => v.legate === 'proud' && v.kin === 'officer');
    const t = P(findOurs(startN(seed)), 'Tell the Legate we both brought something to this exchange; let us both put it away.');
    expect(t.flags.climbDown).toBeFalsy();
    expect(logText(t)).toMatch(/nothing to put away/);
  });

  it('our own card left in play goes across on a proud Legate, and is found by a wary one', () => {
    const a = keepOurs(BAD_OURS);
    expect(a.outcome?.id, tail(a)).toBe('bad-bargain');
    expect(a.flags.oursThrough).toBe(true);
    expect(a.outcome?.summary).toMatch(/broke the terms of its own exchange/);
    const seed = seedWhere((v) => v.legate === 'wary');
    const b = keepOurs(seed);
    expect(b.outcome?.id).toBe('back-to-cells');
    expect(b.flags.oursFound).toBe(true);
  });

  it('beaming the exchange, one for two, leaves an armed detail nothing to seize', () => {
    const s = beam(BEAM);
    expect(s.outcome?.id, tail(s)).toBe('clean-exchange');
    expect(s.flags.beamExchange).toBe(true);
    expect(s.outcome?.summary).toMatch(/transporter/);
  });

  it('naming the wrong trick insults the Legate; twice, a proud one walks out', () => {
    const seed = seedWhere((v) => v.legate === 'proud' && v.dir !== 'implant');
    const s = untilEnd(P(startN(seed), 'Tell the Legate we know about the implants in our people.', 'Tell the Legate we know about the implants in our people.'));
    expect(s.outcome?.id).toBe('back-to-cells');
    expect(s.flags.guessedWrong).toBe(true);
  });

  it('a pure bluff folds a wary Legate, is asked to be named by a pragmatic one, and is scorned by a proud one', () => {
    const say = (seed: number) => P(startN(seed), 'Tell the Legate we know what you have planned.');
    expect(say(seedWhere((v) => v.legate === 'wary')).flags.theirsDown).toBe(true);
    const p = say(seedWhere((v) => v.legate === 'pragmatic'));
    expect(p.flags.theirsDown).toBeFalsy();
    expect(logText(p)).toMatch(/Name it/);
    const q = say(seedWhere((v) => v.legate === 'proud'));
    expect(q.flags.theirsDown).toBeFalsy();
    expect(logText(q)).toMatch(/You are fishing/);
  });

  it('telling the Legate how her traffic was read loses the source, and a proud Legate ends it', () => {
    const seed = seedWhere((v) => v.legate === 'proud');
    let s = until(P(startN(seed), "Szabo, listen to the courier's traffic"), (x) => knows(x, 'dirTrick'), 8);
    s = untilEnd(P(s, 'Tell the Legate we decoded your traffic and we know what you have planned.'));
    expect(s.outcome?.id).toBe('back-to-cells');
    expect(s.flags.sourceShown).toBe(true);
  });

  it("the Legate's question about Albrecht: an honest answer once ours is stood down, a false assurance while it is not", () => {
    const seed = seedWhere((v) => v.isa === 'tracer' && v.legate === 'proud');
    const a = answerProbe(foldOurs(findOurs(startN(seed))));
    expect(a.flags.honestAssurance).toBe(true);
    const b = answerProbe(startN(seed));
    expect(b.flags.falseAssurance).toBe(true);
    expect(b.objectives.find((o) => o.id === 'word')!.status).toBe('failed');
  });

  it('asking the Stationmaster for more time three times adjourns the exchange; a bought one refuses', () => {
    const seed = seedWhere((v) => v.master === 'bought');
    const s = P(startN(seed), 'Ask the Stationmaster to delay the walk');
    expect(s.counters.delays ?? 0).toBe(0);
    expect(logText(s)).toMatch(/anxious to proceed/);
    expect(scripts.adjourned().counters.delays).toBe(3);
  });
});
