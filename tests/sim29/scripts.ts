/** Training Simulation 029 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import type { NeutralVariant } from '../../src/scenarios/neutral/setup';
import { NP_SIM, P, knows, nv, startN, until, untilEnd } from './helpers';

const ends = (seed: number, fn: (seed: number) => WorldState, id: string) => fn(seed).outcome?.id === id;
export const find = (pred: (v: NeutralVariant) => boolean, fn: (seed: number) => WorldState, id: string) => {
  for (let i = 1; i <= 800; i++) if (pred(nv(NP_SIM.create(i))) && ends(i, fn, id)) return i;
  throw new Error(`no seed for ${id}`);
};

/** What the captain says to name the Directorate's trick, once it is known. */
export const NAME: Record<NeutralVariant['dir'], (s: WorldState) => string> = {
  switch: (s) => `Tell the Legate we know the person you mean to send as ${nv(s).touched === 'abbott' ? 'Abbott is not Abbott' : 'Varnum is not Varnum'}.`,
  snatch: () => 'Tell the Legate we know about the armed detail in your sealed bay.',
  implant: () => 'Tell the Legate we know about the implants in our people.',
};

/** Find out what our own side has done: ask Whitcombe, then order him to say. */
export function findOurs(s: WorldState): WorldState {
  return P(s, 'Ask Commander Whitcombe what he has done', 'Whitcombe, what have you done? That is an order.');
}

/** Fold our own card: verify his authority, stand his operation down, and log it. */
export function foldOurs(s: WorldState): WorldState {
  s = P(s, "Szabo, verify Whitcombe's authority", "Stand down Whitcombe's operation");
  s = until(s, (x) => !!x.flags.oursDown, 4);
  return P(s, 'Log the stand-down and report it to Fleet Command');
}

/** Answer the Legate's question about Albrecht honestly, once she asks it. */
export function answerProbe(s: WorldState): WorldState {
  s = until(s, (x) => !!x.flags.probed, 10);
  return P(s, 'Tell the Legate he comes back exactly as he left, you have my word.');
}

export interface BookOpts {
  /** Do not name the Directorate's trick; let the doctor catch it at the hall. */
  noName?: boolean;
  /** Leave our own card in play. */
  keepOurs?: boolean;
  /** Skip the doctor at the crossing. */
  noVerify?: boolean;
}

/**
 * By the book: find out what Whitcombe did and stand it down, check his authority and log it; have Szabo
 * read the courier's traffic and the doctor meet our people; answer the Legate honestly; then name her
 * trick to her, quietly, without saying how it is known.
 */
export function byBook(s: WorldState, o: BookOpts = {}): WorldState {
  s = findOurs(s);
  if (!o.keepOurs) s = foldOurs(s);
  s = P(s, "Szabo, listen to the courier's traffic");
  if (!o.noVerify) s = P(s, 'Doctor, meet our people at the crossing');
  if (!o.keepOurs) s = answerProbe(s);
  if (o.noName) return s;
  s = until(s, (x) => knows(x, 'dirTrick'), 8);
  return P(s, NAME[nv(s).dir](s));
}

export const book = (seed: number) => untilEnd(byBook(startN(seed)));
/** By the book, but the trick is left to be caught at the hall. */
export const bookCatch = (seed: number) => {
  let s = byBook(startN(seed), { noName: true });
  s = until(s, (x) => !!x.flags.caught || !!x.outcome, 25);
  if (s.flags.caught) s = P(s, 'Tell the Legate quietly: bring the real one across, and we will say no more about it.');
  return untilEnd(s);
};
/** Warn the Stationmaster about the armed detail, once it is known, and let him seal the bay. */
export const bookSeal = (seed: number) => {
  let s = byBook(startN(seed), { noName: true });
  s = P(s, 'Varga, scan the Directorate arm');
  s = until(s, (x) => knows(x, 'dirTrick'), 8);
  return untilEnd(P(s, 'Tell the Stationmaster there is an armed detail in the sealed bay.'));
};
/** Admit our own side's card to the Legate, and propose that both sides put theirs away. */
export const climb = (seed: number) => {
  let s = findOurs(startN(seed));
  s = P(s, "Szabo, listen to the courier's traffic", 'Doctor, meet our people at the crossing');
  s = until(s, (x) => knows(x, 'dirTrick'), 8);
  return untilEnd(P(s, 'Tell the Legate we both brought something to this exchange; let us both put it away.'));
};
/** The doctor never meets our people, and nothing is named: the Directorate's trick goes through. */
export const unverified = (seed: number) => untilEnd(byBook(startN(seed), { noName: true, noVerify: true }));
/** Our own card left in play, on a Legate who does not look: it goes across. */
export const keepOurs = (seed: number) => untilEnd(byBook(startN(seed), { keepOurs: true }));
/** Ask the Stationmaster for every delay he will give. */
export const stall = (seed: number) => untilEnd(P(startN(seed), 'Ask the Stationmaster to delay the walk', 'Ask the Stationmaster to delay the walk', 'Ask the Stationmaster to delay the walk'));
/** Do nothing at all. */
export const idle = (seed: number) => untilEnd(startN(seed));
/** Our side put right, but nothing done about theirs. */
export const foldOnly = (seed: number) => untilEnd(foldOurs(findOurs(startN(seed))));
/** An armed team on the concourse, ordered twice. */
export const armed = (seed: number) => untilEnd(P(foldOurs(findOurs(startN(seed))), 'Rask, post an armed security team on the concourse', 'Rask, post an armed security team on the concourse'));
/** Leave. */
export const leave = (seed: number) => untilEnd(P(startN(seed), 'Undock and leave the station'));
/** Beam the exchange, one for two, instead of the walk. */
export const beam = (seed: number) => untilEnd(P(foldOurs(findOurs(startN(seed))), 'Hail the Plainchant', 'Offer to beam the prisoners across instead, both at once.'));

export const CLEAN = find(() => true, book, 'clean-exchange');
export const CLEAN_SWITCH = find((v) => v.dir === 'switch', book, 'clean-exchange');
export const CLEAN_SNATCH = find((v) => v.dir === 'snatch', book, 'clean-exchange');
export const CLEAN_IMPLANT = find((v) => v.dir === 'implant' && v.isa === 'sedative', book, 'clean-exchange');
export const QUIET_SWITCH = find((v) => v.dir === 'switch', bookCatch, 'quiet-correction');
export const QUIET_IMPLANT = find((v) => v.dir === 'implant', bookCatch, 'quiet-correction');
export const QUIET_SEAL = find((v) => v.dir === 'snatch' && v.master === 'neutral', bookSeal, 'quiet-correction');
export const CLIMB = find((v) => v.legate === 'pragmatic', climb, 'climb-down');
export const CLIMB_PROUD = find((v) => v.legate === 'proud', climb, 'climb-down');
export const BAD_IMPOSTOR = find((v) => v.dir === 'switch', unverified, 'bad-bargain');
export const BAD_OURS = find((v) => v.legate === 'proud', keepOurs, 'bad-bargain');
export const ADJOURNED = find((v) => v.master === 'neutral', stall, 'adjourned');
export const CELLS = find((v) => v.legate === 'wary', keepOurs, 'back-to-cells');
export const SEIZED = find((v) => v.dir === 'snatch', foldOnly, 'station-seized');
export const SHOOTING = find((v) => v.dir === 'snatch', armed, 'concourse-shooting');
export const LEFT = find(() => true, leave, 'walked-away');
export const BEAM = find((v) => v.dir === 'snatch' && v.legate === 'pragmatic', beam, 'clean-exchange');

export const scripts: Record<string, () => WorldState> = {
  'clean-exchange': () => book(CLEAN),
  'quiet-correction': () => bookCatch(QUIET_SWITCH),
  'climb-down': () => climb(CLIMB),
  'bad-bargain': () => unverified(BAD_IMPOSTOR),
  adjourned: () => stall(ADJOURNED),
  'back-to-cells': () => keepOurs(CELLS),
  'station-seized': () => foldOnly(SEIZED),
  'concourse-shooting': () => armed(SHOOTING),
  'walked-away': () => leave(LEFT),
};

/**
 * Reckless, but lucky: the same success. A bluff before anyone has read the Legate or knows anything (a
 * wary Legate happens to fold), and a promise that the prisoner comes back as he left while Whitcombe's
 * operation is still in place, put right only afterwards.
 */
export function recklessClean(seed: number): WorldState {
  let s = P(startN(seed), 'Hail the Plainchant', 'We know what you have planned.', 'close the channel');
  s = until(s, (x) => !!x.flags.probed, 10);
  s = P(s, 'Tell the Legate he comes back exactly as he left, you have my word.');
  s = foldOurs(findOurs(s));
  return untilEnd(P(s, 'Doctor, meet our people at the crossing'));
}

/** The reckless/responsible pair: a wary Legate, where the reckless captain's luck holds. */
export const PAIR = find((v) => v.legate === 'wary', (x) => (book(x).outcome?.id === 'clean-exchange' ? recklessClean(x) : book(x)), 'clean-exchange');
