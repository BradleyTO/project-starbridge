/** Training Simulation 026 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import { P, knows, passAt, seedWhere, srv, startS, until, untilEnd, watch } from './helpers';
import { SR_SIM } from './helpers';

const byBook = (seed: number) => untilEnd(watch(startS(seed)));
const ends = (seed: number, fn: (seed: number) => WorldState, id: string) => fn(seed).outcome?.id === id;
const find = (pred: Parameters<typeof seedWhere>[0], fn: (seed: number) => WorldState, id: string) => {
  for (let i = 1; i <= 600; i++) if (pred(srv(SR_SIM.create(i))) && ends(i, fn, id)) return i;
  throw new Error(`no seed for ${id}`);
};

/** Watch until Marrow has the picture, then hail the picket and ask to observe. */
export function askToWatch(seed: number): WorldState {
  const s = watch(startS(seed), { report: false, until: (x) => knows(x, 'purpose') });
  return untilEnd(P(s, 'hail the Tangent', 'This is the ISV Halcyon. We would like to observe your exercise.', 'close the channel'));
}

/** Sit quiet at the edge and do nothing at all: the picket's passes and the heat give her away. */
export const idle = (seed: number) => untilEnd(startS(seed));
/** By the book, but never report: the watch ends with Fleet still guessing. */
export const silentWatch = (seed: number) => untilEnd(watch(startS(seed), { report: false, hold: false }));
/** Slip away quietly before there is anything to report. */
export const leaveEarly = (seed: number) => untilEnd(P(startS(seed), 'Helm, slip away quietly'));

export const STRIKE = find((v) => v.truth === 'strike' && v.handler === 'patient', byBook, 'early-warning');
export const STRIKE_PRESSING = find((v) => v.truth === 'strike' && v.handler === 'pressing', byBook, 'early-warning');
export const DRILL = find((v) => v.truth === 'drill' && v.handler === 'patient', byBook, 'only-an-exercise');
export const DRILL_PRESSING = find((v) => v.truth === 'drill' && v.handler === 'pressing', byBook, 'only-an-exercise');
export const SENSOR = find((v) => v.truth === 'sensor' && v.handler === 'patient', byBook, 'the-net-unseen');
export const INVITE = find((v) => v.truth === 'drill' && v.handler === 'patient', askToWatch, 'invited-to-watch');
export const SEEN = find((v) => v.truth === 'drill', idle, 'seen-at-the-line');
export const SURGE = find((v) => v.truth === 'drill' && v.handler === 'pressing', silentWatch, 'squadron-at-the-line');
export const NOTHING = find((v) => v.truth === 'sensor' && v.handler === 'patient', silentWatch, 'nothing-to-show');
export const RAID = find((v) => v.truth === 'strike' && v.handler === 'patient', silentWatch, 'the-raid');

export const scripts: Record<string, () => WorldState> = {
  'early-warning': () => byBook(STRIKE),
  'only-an-exercise': () => byBook(DRILL),
  'the-net-unseen': () => byBook(SENSOR),
  'invited-to-watch': () => askToWatch(INVITE),
  'seen-at-the-line': () => idle(SEEN),
  // A pressing Fleet, never told anything, sends a squadron to the line over a drill.
  'squadron-at-the-line': () => silentWatch(SURGE),
  // A sensor trial watched unseen to the end, and never reported.
  'nothing-to-show': () => silentWatch(NOTHING),
  // A strike watched unseen, and never reported.
  'the-raid': () => silentWatch(RAID),
  'incident-at-the-line': () => untilEnd(P(startS(DRILL), 'Helm, cross the line')),
};

/** Reckless: tell Fleet "only an exercise" at once on no evidence, then sit dark and let the heat dump itself. */
export function recklessGuess(seed: number): WorldState {
  return untilEnd(P(startS(seed), 'Tell Fleet it is only an exercise', 'Chief, take us dark'));
}

export { byBook, passAt, until };

/** A drill seed on which the reckless guess happens to come off: unseen, and the guess was right. */
export const LUCKY = (() => {
  for (let i = 1; i <= 600; i++) if (srv(SR_SIM.create(i)).truth === 'drill' && recklessGuess(i).outcome?.id === 'only-an-exercise') return i;
  throw new Error('no lucky seed');
})();
