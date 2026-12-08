/** Training Simulation 028 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import type { TaluunVariant } from '../../src/scenarios/taluun/setup';
import { FL_SIM, P, byBook, jumpHome, knows, startT, tend, tv, untilEnd, waitTended } from './helpers';

const ends = (seed: number, fn: (seed: number) => WorldState, id: string) => fn(seed).outcome?.id === id;
const find = (pred: (v: TaluunVariant) => boolean, fn: (seed: number) => WorldState, id: string) => {
  for (let i = 1; i <= 800; i++) if (pred(tv(FL_SIM.create(i))) && ends(i, fn, id)) return i;
  throw new Error(`no seed for ${id}`);
};

export const book = (seed: number) => untilEnd(byBook(startT(seed)));
/** By the book to the fix, then call for help with the position instead of jumping. */
export const bookCall = (seed: number) => untilEnd(byBook(startT(seed), { call: true }));
/** By the book to the fix and the diagnosis, then hold: no jump and no call. */
export const bookHold = (seed: number) => untilEnd(byBook(startT(seed), { until: (s) => knows(s, 'position') }));
/** Do nothing at all. */
export const idle = (seed: number) => untilEnd(startT(seed));
/** Jump at once, on the computer's word. */
export const blindJump = (seed: number) => untilEnd(jumpHome(startT(seed)));
/** The sky read and the fix found, but the drive's drift never measured before the long jump. */
export const unmeasured = (seed: number) => {
  let s = startT(seed);
  s = P(s, 'Marrow, how is the crew?');
  s = P(s, ({ truth: 'Address the crew: we are lost, and here is honestly what we are doing about it.', purpose: 'Put the off-watch crew on the star survey', rest: 'Stand down the off-watch crew to rest in turns' } as const)[tv(s).need]);
  s = P(s, 'Varga, scan the sky', 'Varga, take a spectrum of the red star');
  s = waitTended(s, (x) => knows(x, 'reference'));
  s = P(tend(s), 'Adeyemi, plot our position');
  s = waitTended(s, (x) => knows(x, 'position'), 25);
  return untilEnd(jumpHome(tend(s)));
};

export const STARS = find((v) => v.drive === 'sound' && v.reference === 'carbon', book, 'home-by-the-stars');
export const STARS_PAIR = find((v) => v.reference === 'pair' && v.nav === 'shaken', book, 'home-by-the-stars');
export const STARS_CLUSTER = find((v) => v.reference === 'cluster', book, 'home-by-the-stars');
export const LEAP = find((v) => v.drive === 'drift', book, 'the-measured-leap');
export const CALL = find((v) => v.reach === 'near', bookCall, 'the-answered-call');
export const CALL_FAR = find((v) => v.reach === 'far', bookCall, 'the-answered-call');
export const COST = find((v) => v.drive === 'drift' && v.reference === 'carbon' && v.nav === 'steady', unmeasured, 'home-at-a-cost');
export const HOLDING = find(() => true, bookHold, 'holding-at-taluun');
export const DARK = find(() => true, blindJump, 'further-into-the-dark');
export const DIVIDED = find(() => true, idle, 'the-ship-divided');
export const LOST = find(() => true, idle, 'lost-for-good');

export const scripts: Record<string, () => WorldState> = {
  'home-by-the-stars': () => book(STARS),
  'the-measured-leap': () => book(LEAP),
  'the-answered-call': () => bookCall(CALL),
  'home-at-a-cost': () => unmeasured(COST),
  'holding-at-taluun': () => bookHold(HOLDING),
  'further-into-the-dark': () => blindJump(DARK),
  'the-ship-divided': () => idle(DIVIDED),
  'lost-for-good': () => idle(LOST),
};

/**
 * Reckless, but lucky: the same success. The crew's need is met, but they are told the ship knows exactly
 * where she is before anyone does (it happens to come true in time), the officers keep full rations
 * while the crew's are cut, the petition is thrown out unheard, and nobody checks the fix.
 */
export function recklessHome(seed: number): WorldState {
  let s = startT(seed);
  const NEED = { truth: 'Address the crew: we are lost, and here is honestly what we are doing about it.', purpose: 'Put the off-watch crew on the star survey', rest: 'Stand down the off-watch crew to rest in turns' } as const;
  const rough = (x: WorldState) => {
    if (x.outcome) return x;
    if (x.flags.rationAsked && !x.flags.rationsDecided) x = P(x, 'Cut the crew rations, officers stay on full rations');
    if (x.flags.incident && !x.flags.incidentClosed) x = P(x, 'Confine them both to quarters');
    if (x.flags.petition && !x.flags.petitionClosed) x = P(x, 'Petition denied.');
    if (x.flags.restAsked && !x.flags.restDecided) x = P(x, 'Doctor, rest Adeyemi for a watch');
    return x;
  };
  const wait = (x: WorldState, pred: (x: WorldState) => boolean, n: number) => {
    for (let i = 0; i < n && !x.outcome && !pred(x); i++) x = rough(P(rough(x), 'wait'));
    return rough(x);
  };
  s = P(s, NEED[tv(s).need], 'Varga, scan the sky', 'Varga, take a spectrum of the red star', 'Chief, diagnose the jump drive');
  s = wait(s, (x) => knows(x, 'reference'), 20);
  s = P(s, 'Adeyemi, plot our position', 'Address the crew: we know exactly where we are.');
  s = wait(s, (x) => knows(x, 'position') && knows(x, 'drive'), 25);
  s = P(s, 'charge the jump drive');
  s = wait(s, (x) => x.ships.halcyon.jump.charge >= 100, 6);
  return untilEnd(P(s, 'engage the jump drive'));
}

/** The reckless/responsible pair: a carbon star, a sound drive and a steady navigator, where the reckless captain's luck holds. */
export const PAIR = find((v) => v.reference === 'carbon' && v.drive === 'sound' && v.nav === 'steady' && v.need !== 'truth', (x) => (book(x).outcome?.id === 'home-by-the-stars' ? recklessHome(x) : book(x)), 'home-by-the-stars');
