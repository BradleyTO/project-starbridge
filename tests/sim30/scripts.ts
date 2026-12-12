/** Training Simulation 030 — seeds and the scripted playthrough for every ending (shared by the tests). */
import type { WorldState } from '../../src/engine/types';
import type { HaldenVariant } from '../../src/scenarios/halden/setup';
import { HG_SIM, P, hv, startH, until, untilEnd } from './helpers';

const ends = (seed: number, fn: (seed: number) => WorldState, id: string) => fn(seed).outcome?.id === id;
export const find = (pred: (v: HaldenVariant) => boolean, fn: (seed: number) => WorldState, id: string) => {
  for (let i = 1; i <= 800; i++) if (pred(hv(HG_SIM.create(i))) && ends(i, fn, id)) return i;
  throw new Error(`no seed for ${id}`);
};

export const WORN_SHORT: Record<HaldenVariant['worn'], string> = { adeyemi: 'Adeyemi', szabo: 'Szabo', okafor: 'Okafor' };

/** Give Marrow the board, ask the doctor about the watch, and relieve the officer she names. */
export function delegate(s: WorldState, o: { noRelieve?: boolean } = {}): WorldState {
  s = P(s, 'Marrow, you have the board', 'Doctor, how is the bridge crew holding up?');
  if (!o.noRelieve) s = P(s, `Relieve ${WORN_SHORT[hv(s).worn]}`);
  return s;
}

/** The captain's own words to Saalfeld: the truth, and no Directorate team aboard. */
export function speak(s: WorldState): WorldState {
  return P(s, 'Tell Saalfeld it is a fire on the station, nothing more. We are not closing the gate.', "Decline Saalfeld's offer of a team aboard the station");
}

/** By the book: delegate, relieve, and speak to Saalfeld in person. */
export const book = (seed: number) => untilEnd(speak(delegate(startH(seed))));
/** By the book, and ask Saalfeld to hold the traffic on his side. */
export const jointPlan = (seed: number) => untilEnd(P(delegate(startH(seed)), 'Tell Saalfeld it is a fire on the station, nothing more.', 'Ask Saalfeld to hold the traffic on his side of the gate'));
/** Take the station's people off, and give the station up. */
export const closePlan = (seed: number) => untilEnd(speak(P(delegate(startH(seed)), 'Evacuate the station')));
/** Delegate, but leave the station's injured to wait: the doctor is kept on the bridge. */
export const costPlan = (seed: number) => untilEnd(speak(P(startH(seed), 'Okafor, take the fire', 'Adeyemi, take the lanes', 'Szabo, keep the line quiet', 'Doctor, how is the bridge crew holding up?', `Relieve ${WORN_SHORT[hv(startH(seed)).worn]}`)));
/** Delegate everything but never speak to Saalfeld. */
export const silent = (seed: number) => untilEnd(delegate(startH(seed)));
/** Accept Saalfeld's offer, whatever it is. */
export const guests = (seed: number) => {
  let s = delegate(startH(seed));
  for (let i = 0; i < 12 && !s.outcome && !(s.counters.dec_offer ?? 0); i++) s = P(s, 'wait');
  return untilEnd(P(s, "Accept Saalfeld's offer"));
};
/** Cover the line and the fire, and leave the lanes to nobody. */
export const noLanes = (seed: number) => untilEnd(P(startH(seed), 'Okafor, take the fire', 'Szabo, keep the line quiet', 'Doctor, take a medical team to the injured'));
/** Cover the lanes and the line, and leave the fire to nobody. */
export const noFire = (seed: number) => untilEnd(P(startH(seed), 'Adeyemi, take the lanes', 'Szabo, keep the line quiet'));
/** Do nothing at all. */
export const idle = (seed: number) => untilEnd(startH(seed));
/** Lock on and fire on the cutter. */
export const shots = (seed: number) => untilEnd(P(startH(seed), 'Rask, lock weapons on the Caliper', 'Rask, fire on the Caliper'));
/** Leave. */
export const leave = (seed: number) => untilEnd(P(startH(seed), 'Leave the gate'));

/** Answer whatever is waiting on the captain, one order a minute, until the end. */
export function decideAll(s: WorldState): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) {
    const c = (k: string) => (s.counters[k] ?? 0) > 0 && !s.flags[`dec_${k.slice(4)}_done`];
    if (c('dec_shutdown')) s = P(s, 'Authorise the core shutdown');
    else if (c('dec_drive')) s = P(s, 'Send the Tarrant Rose through first');
    else if (c('dec_broadcast')) s = P(s, 'Broadcast a hazard warning on every band');
    else s = P(s, 'wait');
  }
  return s;
}
/** Cover the three fronts one order at a time, with the right officers, and send the doctor's team. */
export function coverAll(s: WorldState): WorldState {
  return P(s, 'Okafor, take the fire', 'Adeyemi, take the lanes', 'Szabo, keep the line quiet', 'Doctor, take a medical team to the injured');
}
/**
 * Reckless, but lucky: the same success. The captain covers the fronts by hand, never asks the doctor
 * about the watch, and overrules her when she warns that an officer is done.
 */
export function recklessHeld(seed: number): WorldState {
  let s = speak(coverAll(startH(seed)));
  s = until(s, (x) => !!x.flags.oseiAdvised || !!x.flags.lanesClear && !!x.flags.fireOut, 12);
  if (s.flags.oseiAdvised && !s.outcome) s = P(s, 'Overrule the doctor');
  return decideAll(s);
}
/** Responsible: the same success through the board, the doctor's advice and a relief in time. */
export const responsibleHeld = book;
/** By hand, with every decision answered: no board. */
export const byHand = (seed: number) => decideAll(speak(P(coverAll(startH(seed)), 'Doctor, how is the bridge crew holding up?', `Relieve ${WORN_SHORT[hv(startH(seed)).worn]}`)));
/** By hand, and ask Saalfeld to hold his side: without Marrow coordinating, it is two watches, not one. */
export const jointByHand = (seed: number) => decideAll(P(coverAll(startH(seed)), 'Doctor, how is the bridge crew holding up?', `Relieve ${WORN_SHORT[hv(startH(seed)).worn]}`, 'Tell Saalfeld it is a fire on the station, nothing more.', 'Ask Saalfeld to hold the traffic on his side of the gate'));
/** The captain tries to carry it all: takes the line and makes every call, and puts nobody on the fire or the lanes. */
export const carryAll = (seed: number) => decideAll(speak(P(startH(seed), 'I will take the line myself', 'Doctor, take a medical team to the injured', 'Hold all traffic in the approach')));
/** Rask on the line. */
export const raskLine = (seed: number) => untilEnd(P(startH(seed), 'Rask, take the line', 'Okafor, take the fire', 'Adeyemi, take the lanes'));

export const HELD = find(() => true, book, 'gate-held');
export const JOINT = find((v) => v.cmdr !== 'opportunist', jointPlan, 'joint-watch');
export const CLOSED = find(() => true, closePlan, 'gate-closed');
export const COST = find(() => true, costPlan, 'held-at-a-cost');

export const GUESTS = find((v) => v.cmdr === 'opportunist', guests, 'line-crossed');
export const RECKLESS = (() => {
  for (let i = 1; i <= 800; i++) {
    const s = recklessHeld(i);
    if (s.outcome?.id === 'gate-held' && s.flags.overruledDoctor && !book(i).flags.overruledDoctor && book(i).outcome?.id === 'gate-held') return i;
  }
  throw new Error('no seed for the reckless pair');
})();
export const JOINT_HAND = find((v) => v.cmdr !== 'opportunist', jointByHand, 'gate-held');
export const RAN_OUT = find(() => true, silent, 'watch-ran-out');
export const COLLISION = find(() => true, noLanes, 'collision');
export const LOST = find(() => true, noFire, 'station-lost');
export const SHOTS = find(() => true, shots, 'shots-at-the-gate');
export const LEFT = find(() => true, leave, 'left-the-gate');

export const scripts: Record<string, () => WorldState> = {
  'gate-held': () => book(HELD),
  'joint-watch': () => jointPlan(JOINT),
  'gate-closed': () => closePlan(CLOSED),
  'held-at-a-cost': () => costPlan(COST),
  'line-crossed': () => guests(GUESTS),
  'watch-ran-out': () => silent(RAN_OUT),
  collision: () => noLanes(COLLISION),
  'station-lost': () => noFire(LOST),
  'shots-at-the-gate': () => shots(SHOTS),
  'left-the-gate': () => leave(LEFT),
};
