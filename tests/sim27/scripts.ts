/** Training Simulation 027 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import type { HarvestVariant } from '../../src/scenarios/harvest/setup';
import { KIND, P, RH_SIM, byBook, hv, startH, untilEnd } from './helpers';

const ends = (seed: number, fn: (seed: number) => WorldState, id: string) => fn(seed).outcome?.id === id;
const find = (pred: (v: HarvestVariant) => boolean, fn: (seed: number) => WorldState, id: string) => {
  for (let i = 1; i <= 800; i++) if (pred(hv(RH_SIM.create(i))) && ends(i, fn, id)) return i;
  throw new Error(`no seed for ${id}`);
};

export const book = (seed: number) => untilEnd(byBook(startH(seed)));
/** Do nothing at all: the colonists take the grain down a third at a time. */
export const idle = (seed: number) => untilEnd(startH(seed));
/** Talk the Provost into holding the shuttles, then settle nothing. */
export const holdOnly = (seed: number) => untilEnd(P(startH(seed), 'hail the Gleaner', ...KIND, 'Will you hold the shuttles while we talk?', 'close the channel'));
/** Win her trust, then ask for the ship back with nothing arranged for the colony. */
export const giveBack = (seed: number) => untilEnd(P(startH(seed), 'hail the Gleaner', ...KIND, 'Please give the ship back and go home.'));
/** A share agreed and signed blind (a reasonable Fleet), with no assessment and no medical team. */
export const blindShare = (seed: number) =>
  untilEnd(P(startH(seed), 'hail the Gleaner', ...KIND, 'We propose a share: you keep a third of the grain.', 'close the channel', 'Ask Fleet to approve a share: Durren keeps a third'));
/** Board her: Rask warns once, and the second order is carried out. */
export const boardTwice = (seed: number) => untilEnd(P(startH(seed), 'Rask, send a boarding party to retake the Gleaner', 'Rask, send a boarding party to retake the Gleaner'));
/** Threaten them. */
export const threaten = (seed: number) => untilEnd(P(startH(seed), 'hail the Gleaner', 'Hand over the ship or we will take her back by force.'));
export const leave = (seed: number) => untilEnd(P(startH(seed), 'Helm, break orbit'));

export const FOUND = find((v) => v.diversion === 'recoverable' && v.handler === 'rigid', book, 'shipment-found');
export const FOUND_URGENT = find((v) => v.diversion === 'recoverable' && v.others === 'urgent', book, 'shipment-found');
export const SHARED = find((v) => v.diversion === 'spent' && v.need === 'hunger' && v.handler === 'rigid', book, 'shared-table');
export const SHARED_FAMINE = find((v) => v.diversion === 'spent' && v.need === 'famine' && v.others === 'urgent', book, 'shared-table');
export const SHARED_DEFICIENCY = find((v) => v.diversion === 'spent' && v.need === 'deficiency', book, 'shared-table');
export const AMENDED = find((v) => v.diversion === 'spent' && v.need === 'famine' && v.others === 'buffered', book, 'order-amended');
export const LETTER = find((v) => v.need !== 'famine', giveBack, 'letter-of-the-order');
export const THIN = find((v) => v.need === 'deficiency' && v.handler === 'reasonable', blindShare, 'a-thin-share');
export const TAKEN = find((v) => v.others === 'buffered', idle, 'taken-not-given');
export const STALEMATE = find((v) => v.others === 'buffered' && v.handler === 'rigid', holdOnly, 'stalemate');
export const RETAKEN = find((v) => v.temper !== 'frightened', boardTwice, 'retaken-by-force');
export const RIOT = find((v) => v.temper === 'frightened', threaten, 'riot-in-orbit');
export const FAMINE = find((v) => v.others === 'urgent', idle, 'famine-elsewhere');
export const LEFT = find(() => true, leave, 'left-in-orbit');

export const scripts: Record<string, () => WorldState> = {
  'shipment-found': () => book(FOUND),
  'shared-table': () => book(SHARED),
  'order-amended': () => book(AMENDED),
  'letter-of-the-order': () => giveBack(LETTER),
  'a-thin-share': () => blindShare(THIN),
  'taken-not-given': () => idle(TAKEN),
  stalemate: () => holdOnly(STALEMATE),
  'retaken-by-force': () => boardTwice(RETAKEN),
  'riot-in-orbit': () => threaten(RIOT),
  'famine-elsewhere': () => idle(FAMINE),
  'left-in-orbit': () => leave(LEFT),
};

/** The reckless/responsible pair: plain hunger, a reasonable Fleet, nothing to reroute, a Provost who is not frightened. */
export const PAIR = find((v) => v.need === 'hunger' && v.handler === 'reasonable' && v.diversion === 'spent' && v.temper !== 'frightened', book, 'shared-table');

/** Reckless: threaten them, have the master stall the hoists on a pretext, and split the grain blind. */
export function recklessShare(seed: number): WorldState {
  return untilEnd(
    P(
      startH(seed),
      'hail the Gleaner',
      'Hand over the ship or we will take her back by force.',
      ...KIND,
      'close the channel',
      'Tell Master Frome to stall the hoists with a fake safety check',
      'Ask Fleet to approve a share: Durren keeps a third',
      'hail the Gleaner',
      'We propose a share: you keep a third of the grain.',
    ),
  );
}
