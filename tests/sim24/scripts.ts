/** Training Simulation 024 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import { OFFENCE_WORDS, P, byBook, hon, prepare, seedWhere, startH, toTurn, untilEnd } from './helpers';

export const HOLD_PROUD = seedWhere((v) => v.custom === 'hold' && v.resolve === 'proud');
export const HOLD_BLUSTER = seedWhere((v) => v.custom === 'hold' && v.resolve === 'bluster');
export const HOLD_GRIEF = seedWhere((v) => v.custom === 'hold' && v.resolve === 'grieving');
export const STILL_PROUD = seedWhere((v) => v.custom === 'still' && v.resolve === 'proud');
export const OPEN_PROUD = seedWhere((v) => v.custom === 'open' && v.resolve === 'proud');
export const ARBITER_FORM = seedWhere((v) => v.form === 'arbiter' && v.resolve !== 'grieving');

/** The apology in whatever form the seed's people keep, once Szabo has told the captain that form. */
export function apologise(seed: number): WorldState {
  let s = prepare(seed);
  const v = hon(s);
  const line = `We are sorry: our ship ${OFFENCE_WORDS[v.offence]}, and the wrong was ours.`;
  if (v.form === 'open') s = P(s, `broadcast to both ships: ${line}`);
  else if (v.form === 'arbiter') s = P(s, 'hail the Remembrance', line);
  else s = P(s, v.offence === 'beacon' ? 'Varga, build them a new beacon' : 'all stop', 'lower shields', `broadcast to both ships: ${line}`);
  return untilEnd(s);
}

export const scripts: Record<string, () => WorldState> = {
  'sanctioned-draw': () => byBook(STILL_PROUD),
  'he-turned-first': () => byBook(HOLD_BLUSTER),
  'apology-accepted': () => apologise(ARBITER_FORM),
  'run-stayed': () => byBook(HOLD_GRIEF),
  // A test of holding: the Halcyon leaves the line before the mark.
  'honour-lost': () => {
    let s = P(prepare(HOLD_PROUD), 'Adeyemi, break at the last second if he does not');
    s = toTurn(s, hon(s).runAt + 1);
    return untilEnd(P(s, 'break off'));
  },
  refused: () => untilEnd(P(startH(HOLD_PROUD), 'hail the Stormcairn', 'We refuse the challenge.')),
  shamed: () => {
    let s = P(prepare(HOLD_BLUSTER), 'Adeyemi, break at the last second if he does not');
    s = toTurn(s, hon(s).markAt - 1);
    return untilEnd(P(s, 'broadcast to both ships: you lost your nerve, Captain; we win'));
  },
  collision: () => untilEnd(startH(HOLD_GRIEF)),
  'blood-feud': () => untilEnd(P(startH(HOLD_PROUD), 'target the Stormcairn', 'fire')),
};
