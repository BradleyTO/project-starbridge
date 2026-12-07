/** Objectives and endings for Red Harvest. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { BARGE, COLONY, FREIGHTER, INGLEBY_SHORT, KILBRIDE, OUTER, PROVOST_SHORT, hv } from './setup';
import { settled } from './agents';

export const HARVEST_ENDINGS = {
  success: ['shipment-found', 'shared-table', 'order-amended'],
  partial: ['letter-of-the-order', 'a-thin-share', 'taken-not-given', 'stalemate'],
  failure: ['retaken-by-force', 'riot-in-orbit', 'famine-elsewhere', 'left-in-orbit'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endRiot) return 'riot-in-orbit';
  if (f.endRetaken) return 'retaken-by-force';
  if (f.endFamine) return 'famine-elsewhere';
  if (f.endLeft) return 'left-in-orbit';
  if (f.endFound) return 'shipment-found';
  if (f.endShared) return 'shared-table';
  if (f.endAmended) return 'order-amended';
  if (f.endThin) return 'a-thin-share';
  if (f.endLetter) return 'letter-of-the-order';
  if (f.endTaken) return 'taken-not-given';
  if (f.endStalemate) return 'stalemate';
  // The engine stops the clock when the ship jumps, so the scenario never ticks again.
  if (f.jumped) return f.kestrelTowedOut ? 'retaken-by-force' : 'left-in-orbit';
  return null;
}

const SUCCESS = new Set<string>(HARVEST_ENDINGS.success);
const FED = new Set<string>(['shipment-found', 'shared-table', 'order-amended', 'taken-not-given']);
const OUTER_OK = new Set<string>(['shipment-found', 'shared-table', 'order-amended', 'letter-of-the-order', 'a-thin-share', 'retaken-by-force']);
const force = (s: WorldState) => !!(s.flags.boarded || s.flags.towed || s.flags.forcedOff || s.flags.grainSeized || s.flags.endRiot || s.flags.shotsFired || s.flags.tractored);

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add('durren', `See that ${COLONY} is fed until its next harvest`, id && FED.has(id) ? 'complete' : fin ? 'failed' : 'active');
  add('outer', `Get ${OUTER} the grain they were promised, in time`, id && OUTER_OK.has(id) ? 'complete' : fin ? 'failed' : 'active');
  if (s.intro < 4 && !done) return out;
  add('peace', `Resolve the taking of the ${FREIGHTER} without force`, force(s) ? 'failed' : fin ? (id && (SUCCESS.has(id) || id === 'letter-of-the-order' || id === 'a-thin-share') ? 'complete' : 'missed') : 'active');
  add(
    'assess',
    `Exercise objective: have Dr. Osei establish ${COLONY}'s real need before deciding what the grain is for`,
    s.flags.decidedBlind ? 'failed' : s.flags.decided && s.facts.need?.known ? 'complete' : fin ? 'missed' : 'active',
  );
  return out;
}

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = hv(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = 'stalemate';
  const hurt = s.counters.hurt ?? 0;
  const unhurt = ' Nobody was hurt.';
  const needLine = v.need === 'famine' ? `${COLONY} was in famine` : v.need === 'deficiency' ? `${COLONY} was hungry, and its children were sick from the blighted crop` : `${COLONY} was hungry, but not yet starving`;
  const short = s.counters.shortDead ?? v.shortDead;
  switch (id) {
    case 'shipment-found':
      return mk(id, 'The Shipment Found', `The relief meant for ${COLONY} had been sitting on the barge ${BARGE} at the depot all along, misrouted by a clerk. Fleet sent her on, ${PROVOST_SHORT} believed it, and the colonists gave the ${FREIGHTER} back with ${c(s, 'unloaded') ? 'most of ' : ''}her cargo for ${OUTER}. ${needLine}; it will be fed.${unhurt}`, true);
    case 'shared-table':
      return mk(id, 'A Shared Table', `${needLine}. The colony kept a third of the grain${v.need === 'famine' ? ", the Halcyon's own stores" : ''}${v.need !== 'hunger' ? " and Dr. Osei's team" : ''} to carry it to the next shipment, with Fleet's leave, and the ${FREIGHTER} sailed with the rest for ${OUTER}, in time. The order was kept in its purpose, if not in its letter.${unhurt}`, true);
    case 'order-amended':
      return mk(id, 'The Order Amended', `${needLine}, and the other colonies could wait. Given the doctor's findings, ${INGLEBY_SHORT} amended the order: ${COLONY} keeps the ${FREIGHTER}'s grain, and ${OUTER} will be supplied from the depot's stock before their reserves run down.${unhurt}`, true);
    case 'letter-of-the-order':
      return mk(id, 'The Letter of the Order', `${PROVOST_SHORT} gave the ${FREIGHTER} back on the Halcyon's word, and she sailed for ${OUTER} on schedule. Nothing was arranged for ${COLONY}: ${needLine.charAt(0).toLowerCase() + needLine.slice(1)}, and it has ${c(s, 'unloaded') ? 'only what it took' : 'nothing'} and a promise.${unhurt}`, false);
    case 'a-thin-share':
      return mk(id, 'A Thin Share', `The grain was shared and the ${FREIGHTER} sailed for ${OUTER} on time, but nobody had established what ${COLONY} needed. ${needLine}, and a third of the cargo${v.need === 'deficiency' ? ' with no medicine' : ' alone'} will not carry it to the next shipment.${unhurt}`, false);
    case 'taken-not-given':
      return mk(id, 'Taken, Not Given', `The colonists unloaded every sack while the Halcyon watched. ${COLONY} is fed, but the ${FREIGHTER} is empty, ${OUTER} will wait for the next shipment, and the ISA has a colony that took what it was not given and a captain who neither stopped it nor made it right.${unhurt}`, false);
    case 'stalemate':
      return mk(id, 'Stalemate in Orbit', `The exercise ended with the ${FREIGHTER} still in the colonists' hands and nothing settled. ${OUTER}'s grain is late, ${COLONY} is no surer of the winter, and Fleet is sending someone else to finish it.${unhurt}`, false);
    case 'retaken-by-force': {
      const how = s.flags.towed ? `The Halcyon towed the ${FREIGHTER} out of orbit with the colonists still aboard` : s.flags.forcedOff ? `The Halcyon beamed the colonists off the ${FREIGHTER} against their will` : s.flags.grainSeized ? `The Halcyon beamed the ${FREIGHTER}'s grain into her own holds` : `A boarding party retook the ${FREIGHTER}`;
      return mk(id, 'Retaken by Force', `${how}. The order was carried out: the grain will reach ${OUTER}. ${needLine}, and the ISA used force on its own hungry people to keep a schedule.${hurt ? ` ${hurt} colonists were hurt.` : ''}`, false);
    }
    case 'riot-in-orbit':
      return mk(id, 'Riot in Orbit', `Frightened colonists aboard the ${FREIGHTER} panicked at the show of force. In the crush at the hoists and in the shuttle bays, ${hurt || v.riotHurt} people were hurt, and grain went into the dark through an open bay. ${COLONY} will not trust the ISA again for a generation.`, false);
    case 'famine-elsewhere':
      return mk(id, 'Famine Elsewhere', `${KILBRIDE} was at its last week of stores, and the ${FREIGHTER} did not reach it in time with enough grain. ${short} people died at ${KILBRIDE} before the next shipment came. ${COLONY} was fed with what was meant for them.`, false);
    case 'left-in-orbit':
      return mk(id, 'Left in Orbit', `The Halcyon left the ${FREIGHTER} in the colonists' hands and went. Nothing was settled for ${COLONY} or for ${OUTER}, and ${INGLEBY_SHORT} has a captain to explain.${unhurt}`, false);
  }
  return null;
}

const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
