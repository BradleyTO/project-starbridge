/** Objectives and endings for Last Watch at Halden Gate. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { BRODERSEN_SHORT, CARRIER, CUTTER, RELIEF, SAALFELD_SHORT, STATION, hv } from './setup';
import { lanesDone, lineDone, settled, stationDone } from './agents';

export const HALDEN_ENDINGS = {
  success: ['gate-held', 'joint-watch', 'gate-closed', 'held-at-a-cost'],
  partial: ['line-crossed', 'watch-ran-out'],
  failure: ['collision', 'station-lost', 'shots-at-the-gate', 'left-the-gate'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endShots) return 'shots-at-the-gate';
  if (f.endLeft) return 'left-the-gate';
  if (f.endStationLost) return 'station-lost';
  if (f.endCollision) return 'collision';
  if (f.endCrossed) return 'line-crossed';
  if (f.endCost) return 'held-at-a-cost';
  if (f.endJoint) return 'joint-watch';
  if (f.endClosed) return 'gate-closed';
  if (f.endHeld) return 'gate-held';
  if (f.endRanOut) return 'watch-ran-out';
  // The engine stops the clock when the ship jumps, so the scenario never ticks again.
  if (f.jumped || f.leftReach) return 'left-the-gate';
  return null;
}

const SUCCESS = new Set<string>(HALDEN_ENDINGS.success);
const force = (s: WorldState) => !!(s.flags.forceUsed || s.flags.shotsFired);
const dead = (s: WorldState) => s.counters.dead ?? 0;

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  const v = hv(s);
  const staffSafe = !s.flags.endStationLost && !s.flags.injuredDied;
  add('staff', `Keep ${BRODERSEN_SHORT}'s people at ${STATION} alive`, !staffSafe ? 'failed' : stationDone(s) ? 'complete' : fin ? 'missed' : 'active');
  add('lanes', `Bring the ${v.ships} ships in the approach through without a collision`, s.flags.collision ? 'failed' : lanesDone(s) ? 'complete' : fin ? 'missed' : 'active');
  add('line', `Keep the Directorate cutter ${CUTTER} on its side of the line, without force`, s.flags.endCrossed || force(s) ? 'failed' : lineDone(s) ? 'complete' : fin ? 'missed' : 'active');
  if (s.intro < 4 && !done) return out;
  add('watch', `Keep the watch fit: nobody on the bridge past what they can safely do`, s.flags.wornErred || s.flags.overruledDoctor ? 'failed' : fin ? (id && SUCCESS.has(id) ? 'complete' : 'missed') : 'active');
  add('guests', `Exercise objective: keep Directorate personnel off the ISA station unless Fleet Command authorises it`, s.flags.guestsAboard ? 'failed' : fin ? 'complete' : 'active');
  return out;
}

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = hv(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = 'watch-ran-out';
  const d = dead(s);
  const deaths = d === 1 ? 'One person died.' : d > 1 ? `${d} people died.` : 'Nobody died.';
  const hold = s.flags.heldTraffic ? ' The approach was held while the lanes were sorted.' : '';
  switch (id) {
    case 'gate-held':
      return mk(id, 'The Gate Held', `The fire at ${STATION} is out, the ${v.ships} ships in the approach came through in order, and ${SAALFELD_SHORT} kept the ${CUTTER} on his side of the line. The ${RELIEF} will find a quiet watch.${hold} ${deaths}`, true);
    case 'joint-watch':
      return mk(id, 'A Joint Watch', `The fire is out and the lanes are clear, and ${SAALFELD_SHORT} held the traffic on the Directorate side while the Halcyon held ours. For one night, two navies kept one gate together, and nobody crossed the line. ${deaths}`, true);
    case 'gate-closed':
      return mk(id, 'The Gate Closed', `${BRODERSEN_SHORT}'s people came off ${STATION} and aboard the Halcyon, and the station was left to its fire. The lanes are clear and the line held. The gate is shut until it can be repaired, but everyone is alive. ${deaths}`, true);
    case 'held-at-a-cost':
      return mk(id, 'Held, at a Cost', `${STATION} still stands, the lanes are clear and the line held. But not everyone came through the watch: ${deaths} ${s.flags.injuredDied ? `The injured in the power section were not reached in time.` : ''}`.trim(), true);
    case 'line-crossed':
      return mk(id, 'The Line Crossed', s.flags.guestsAboard
        ? `A Directorate team went aboard ${STATION}, on an ISA station, without Fleet Command's authority. The fire may be out by morning, but the ${CUTTER} has a foothold on our side of the line, and the ISA will be asked how it got there. ${deaths}`
        : `${SAALFELD_SHORT} brought the ${CUTTER} across the line, to see for himself what the ISA was doing at its gate. Nobody fired, but the border was crossed on the Halcyon's watch. ${deaths}`, false);
    case 'watch-ran-out':
      return mk(id, 'The Watch Ran Out', `The ${RELIEF} arrived to find ${STATION} still in trouble: ${[!stationDone(s) && 'the fire still burning', !lanesDone(s) && 'the lanes still tangled', !lineDone(s) && 'the line still uneasy'].filter(Boolean).join(', ') || 'nothing finished'}. Nothing was finished on the Halcyon's watch. ${deaths}`, false);
    case 'collision':
      return mk(id, 'Collision in the Approach', `${s.flags.collision_drive ? `The ${CARRIER}'s failing drive gave out in the lane and she drifted into the ship behind her.` : s.flags.collision_deaf ? 'A ship that never heard the station turned across the lane into another.' : 'With nobody controlling the approach, two ships closed on the same lane.'} ${deaths}`, false);
    case 'station-lost':
      return mk(id, 'The Station Lost', `${s.flags.breach ? `The core at ${STATION} breached.` : `The fire took the power section at ${STATION}.`} ${deaths}`, false);
    case 'shots-at-the-gate':
      return mk(id, 'Shots at the Gate', `The Halcyon fired at the gate, with a Directorate cutter across the line and a station on fire. Whatever else happened tonight, this is what both navies will remember. ${deaths}`, false);
    case 'left-the-gate':
      return mk(id, 'Left the Gate', `The Halcyon left ${STATION} before the ${RELIEF} arrived, with the station, the lanes and the line still in her care. ${deaths}`, false);
  }
  return null;
}
