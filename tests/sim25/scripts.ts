/** Training Simulation 025 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import { P, byBook, prepare, seedWhere, shareAndJoin, startO, until, untilEnd } from './helpers';

export const LIB_SECURE = seedWhere((v) => v.nature === 'library' && v.orders === 'secure' && v.savant === 'scholar');
export const LIB_OBSERVE = seedWhere((v) => v.nature === 'library' && v.orders === 'observe');
export const ENGINE_SECURE = seedWhere((v) => v.nature === 'engine' && v.orders === 'secure' && v.savant !== 'agent');
export const ENGINE_OBSERVE = seedWhere((v) => v.nature === 'engine' && v.orders === 'observe');
export const FAILING_OBSERVE = seedWhere((v) => v.nature === 'failing' && v.orders === 'observe');
export const FAILING_SECURE = seedWhere((v) => v.nature === 'failing' && v.orders === 'secure' && v.savant === 'scholar');
export const DENY = seedWhere((v) => v.nature === 'library' && v.orders === 'deny');
export const AGENT = seedWhere((v) => v.savant === 'agent' && v.nature !== 'engine');

export const scripts: Record<string, () => WorldState> = {
  'joint-expedition': () => byBook(LIB_SECURE),
  // Left alone with the finding: a library under observing soldiers settles, and nobody takes it.
  'asleep-and-whole': () => untilEnd(prepare(LIB_OBSERVE)),
  // A dying library recorded and the record shared, with no power fed in.
  'message-shared': () => untilEnd(P(prepare(FAILING_OBSERVE), 'Varga, record everything it sends', 'hail the Axiom', 'Savant Falk, we share our record with you.', 'close the channel')),
  // Nobody tells the dig team to hold its sample.
  shattered: () => untilEnd(startO(LIB_OBSERVE)),
  // A dying library with the sample held, but neither power nor a recording.
  'gone-silent': () => untilEnd(prepare(FAILING_OBSERVE)),
  // The finding shared so the Major waits, but no joint expedition proposed: his soldiers take it home.
  seized: () => untilEnd(P(prepare(LIB_SECURE), 'hail the Axiom', 'Major Steiner, we share our readings with you.', 'close the channel')),
  // A machine and nobody clears the cavern.
  'the-pulse': () => untilEnd(startO(ENGINE_OBSERVE)),
  'shots-on-oriel': () => untilEnd(P(startO(LIB_OBSERVE), 'target the Axiom', 'fire')),
};

/** A dying library recorded, and the record shared only once it has gone dark (not an ending of its own). */
export function messageLate(): WorldState {
  let s = P(prepare(FAILING_OBSERVE), 'Varga, record everything it sends');
  s = until(s, (x) => !!x.flags.crested);
  return untilEnd(P(s, 'Share the record with the Axiom'));
}

/** Reckless: the sample stopped on a hunch, the dig team left in the cavern, nobody finds out what it is. */
export function recklessHunch(seed: number): WorldState {
  return untilEnd(P(startO(seed), 'hail the Lapwing', 'Do not cut a sample.', 'close the channel'));
}

export { shareAndJoin };
