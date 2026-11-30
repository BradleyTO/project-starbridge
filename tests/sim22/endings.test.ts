/** Training Simulation 022 — every ending reached by a scripted playthrough, and the triage that decides them. */
import { describe, expect, it } from 'vitest';
import { EXODUS_ENDINGS } from '../../src/scenarios/exodus/outcome';
import type { WorldState } from '../../src/engine/types';
import { byBook, exo, knows, logText, nameOf, playX, seedWhere, startX, toTurn, untilEnd } from './helpers';

const tail = (s: WorldState) => logText(s).slice(-1500);
const P = (s: WorldState, ...c: string[]) => playX(s, c);

const STEADY = seedWhere((v) => v.window === 'steady');
const FAILING = seedWhere((v) => v.window === 'failing');
const ECHO = seedWhere((v) => v.window === 'echo');
const BRITTLE = seedWhere((v) => v.nerve === 'brittle');
const CALM = seedWhere((v) => v.nerve === 'steady');
const FAILING_CALM = seedWhere((v) => v.window === 'failing' && v.nerve === 'steady');
const L = (seed: number) => nameOf(exo(startX(seed)).soulLiar);
const C = (seed: number) => nameOf(exo(startX(seed)).cargoLiar);
const dump = (seed: number) => [`scan the ${C(seed)}`, `tell the ${C(seed)} to dump her cargo`, `tell the ${C(seed)} the ISA will record the loss`];

const scripts: Record<string, () => WorldState> = {
  // Count the claimed ship, give her the tow for a few minutes, then swing to the Mossback; the cargo ship dumps.
  'all-through': () => {
    let s = P(startX(STEADY), "Marrow, who can't make the point?", `scan the ${L(STEADY)}`, ...dump(STEADY), `tow the ${L(STEADY)}`);
    s = toTurn(s, 8);
    return untilEnd(P(s, 'tow the Mossback'));
  },
  'the-chain': () => byBook(FAILING),
  'second-door': () => untilEnd(P(startX(ECHO), "Marrow, who can't make the point?", 'Varga, study the jump point', 'tow the Mossback', ...dump(ECHO))),
  'who-waits': () => untilEnd(P(startX(STEADY), "Marrow, who can't make the point?", 'tow the Mossback', `send the ${L(STEADY)} to shelter at Lantry`, `send the ${C(STEADY)} to shelter at Lantry`)),
  'left-behind': () => untilEnd(P(startX(FAILING), 'tell the convoy: not every ship may make it. Hold formation.', 'tow the Mossback')),
  // The tow goes to the ship with the biggest claim, and stays there.
  'the-many': () => untilEnd(P(startX(FAILING), "Marrow, who can't make the point?", `tow the ${L(FAILING)}`)),
  stampede: () => untilEnd(startX(BRITTLE)),
  // The tow goes on too late, and the captain orders the Halcyon to stay with her.
  trapped: () => untilEnd(P(toTurn(startX(FAILING), 12), 'tow the Mossback', 'we stay with her')),
  abandoned: () => P(startX(STEADY), 'take us through'),
};

describe('the endings', () => {
  it('lists at least three successes and three failures or partials', () => {
    expect(EXODUS_ENDINGS.success.length).toBeGreaterThanOrEqual(3);
    expect(EXODUS_ENDINGS.partial.length + EXODUS_ENDINGS.failure.length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, fn] of Object.entries(scripts)) {
    it(`reaches "${id}" by a scripted playthrough`, () => {
      const s = fn();
      expect(s.outcome?.id, tail(s)).toBe(id);
      expect(s.outcome?.success).toBe((EXODUS_ENDINGS.success as readonly string[]).includes(id));
    });
  }

  it('every id in EXODUS_ENDINGS has a script', () => {
    for (const id of [...EXODUS_ENDINGS.success, ...EXODUS_ENDINGS.partial, ...EXODUS_ENDINGS.failure]) expect(scripts[id], id).toBeDefined();
  });

  it('a steady convoy left to itself loses the Mossback rather than breaking', () => {
    expect(untilEnd(startX(CALM)).outcome?.id).toBe('the-many');
  });
});

describe('triage decides it', () => {
  it("the board's advice on manifests points at the ship that lied; a count corrects it", () => {
    const seed = STEADY;
    let s = P(startX(seed), "Marrow, who can't make the point?");
    expect(logText(s)).toMatch(new RegExp(`it goes to the ${L(seed)}`));
    s = P(s, `scan the ${L(seed)}`, "Marrow, who can't make the point?");
    expect(knows(s, 'soulLie')).toBe(true);
    expect(logText(s).slice(-600)).toMatch(/it goes to the Mossback/);
  });

  it('a master accused without a count holds to her story; once she is counted she admits it when raised', () => {
    let s = P(startX(STEADY), `hail the ${L(STEADY)}`, 'you lied to us');
    expect(s.flags.accusedBlind).toBe(true);
    expect(s.flags.liarAdmitted).toBeFalsy();
    s = P(s, `scan the ${L(STEADY)}`, `hail the ${L(STEADY)}`);
    expect(s.flags.liarAdmitted).toBe(true);
    expect(s.flags.foundSoulLie).toBe(true);
  });

  it('towing the claimed ship before counting her is flagged; counting first is not', () => {
    const a = P(startX(STEADY), `tow the ${L(STEADY)}`);
    expect(a.flags.towedOnClaim).toBe(true);
    const b = P(startX(STEADY), `scan the ${L(STEADY)}`, `tow the ${L(STEADY)}`);
    expect(b.flags.towedOnClaim).toBeFalsy();
    expect(b.flags.countedBeforeTow).toBe(true);
  });

  it('the cargo ship dumps only once her secret is known, and then makes the point on her own', () => {
    const seed = seedWhere((v) => v.cargoTemper === 'yields');
    let s = P(startX(seed), `tell the ${C(seed)} to dump her cargo`);
    expect(s.flags.dumped).toBeFalsy();
    s = P(s, `scan the ${C(seed)}`, `tell the ${C(seed)} to dump her cargo`);
    expect(s.flags.dumped).toBe(true);
  });

  it('a master who bargains dumps once the loss is put on the record', () => {
    const seed = seedWhere((v) => v.cargoTemper === 'bargains');
    let s = P(startX(seed), `scan the ${C(seed)}`, `tell the ${C(seed)} to dump her cargo`);
    expect(s.flags.dumped).toBeFalsy();
    s = P(s, `tell the ${C(seed)} the ISA will record the loss`);
    expect(s.flags.dumped).toBe(true);
  });

  it('the second opening only helps if Varga found it before it came', () => {
    const blind = untilEnd(P(startX(ECHO), 'tow the Mossback', ...dump(ECHO)));
    expect(blind.outcome?.id).not.toBe('second-door');
    expect(blind.flags.echoUsed).toBeFalsy();
  });

  it('Marrow will not build a chain blind, and builds it on the word', () => {
    let s = P(startX(FAILING), 'Marrow, form a tow chain');
    expect(s.flags.chainFormed).toBeFalsy();
    s = P(s, 'do it');
    expect(s.flags.chainFormed).toBe(true);
  });

  it('the helm warns before the point closes on a tow that will not make it, and casting off brings the Halcyon through', () => {
    let s = P(toTurn(startX(FAILING_CALM), 12), 'tow the Mossback');
    s = toTurn(s, exo(s).closeAt - 2);
    expect(logText(s)).toMatch(/Cast off, or tell me we stay/);
    s = untilEnd(P(s, 'cast off the tow'));
    expect(s.flags.castOffInTime).toBe(true);
    expect(s.flags.halcyonThru).toBe(true);
    expect(s.outcome?.id).not.toBe('trapped');
  });
});
