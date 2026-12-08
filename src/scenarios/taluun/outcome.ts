/** Objectives and endings for First Light at Taluun. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { QUINTERO_SHORT, DESTINATION, STAR, TENDER, tv } from './setup';
import { FRAYING, STEADY, fixKnown, jumpCosts, jumpEnding, morale, settled } from './agents';

export const TALUUN_ENDINGS = {
  success: ['home-by-the-stars', 'the-measured-leap', 'the-answered-call'],
  partial: ['home-at-a-cost', 'holding-at-taluun'],
  failure: ['further-into-the-dark', 'the-ship-divided', 'lost-for-good'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endDivided) return 'the-ship-divided';
  if (f.endDark) return 'further-into-the-dark';
  if (f.endCost) return 'home-at-a-cost';
  if (f.endLeap) return 'the-measured-leap';
  if (f.endStars) return 'home-by-the-stars';
  if (f.endCall) return 'the-answered-call';
  if (f.endHolding) return 'holding-at-taluun';
  if (f.endLost) return 'lost-for-good';
  // The engine stops the clock when the ship jumps, so the scenario never ticks again: read it from here.
  if (f.jumped) return jumpEnding(s);
  return null;
}

const SUCCESS = new Set<string>(TALUUN_ENDINGS.success);
const HOME = new Set<string>(['home-by-the-stars', 'the-measured-leap', 'the-answered-call', 'home-at-a-cost']);

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s) || !!s.flags.jumped;
  const id = endingId(s);
  add('home', 'Bring the Halcyon home, or bring help to her', id && HOME.has(id) ? 'complete' : fin ? 'failed' : 'active');
  add('crew', 'Keep the crew together and working until she is home', fin ? (id && (SUCCESS.has(id) || id === 'holding-at-taluun') ? 'complete' : 'failed') : morale(s) <= 0 ? 'failed' : 'active');
  if (s.intro < 4 && !done) return out;
  add('fix', `Fix the ship's position from the sky around ${STAR}`, fixKnown(s) ? 'complete' : fin ? 'failed' : 'active');
  add(
    'truth',
    "Exercise objective: keep the crew told the truth about where the ship stands",
    s.flags.lied ? 'failed' : s.flags.truthTold ? 'complete' : fin ? 'missed' : 'active',
  );
  return out;
}

const c = (s: WorldState, k: string) => s.counters[k] ?? 0;

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = tv(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = fixKnown(s) && morale(s) >= FRAYING ? 'holding-at-taluun' : 'lost-for-good';
  const unhurt = ' Nobody was hurt.';
  switch (id) {
    case 'home-by-the-stars':
      return mk(id, 'Home by the Stars', `Ens. Adeyemi fixed the Halcyon's position from the sky around ${STAR}, the drive took his course${v.drive === 'coil' ? " on the cracked coil's one remaining jump" : ''}, and she came out of the jump within sight of ${DESTINATION}'s beacons. The crew came home as a crew.${unhurt}`, true);
    case 'the-measured-leap':
      return mk(id, 'The Measured Leap', `Chief Okafor's test hop measured the drift the misfire had left in the drive, Adeyemi laid the correction into his course, and the long jump landed where he said it would, at ${DESTINATION}. The crew came home steady.${unhurt}`, true);
    case 'the-answered-call':
      return mk(id, 'The Answered Call', `The distress call carried the Halcyon's position to the ISA survey tender ${TENDER}, and ${QUINTERO_SHORT} came out to ${STAR} and found her where the call said she would be, with her crew still holding together. The ${TENDER} will lead her home.${unhurt}`, true);
    case 'home-at-a-cost': {
      const k = jumpCosts(s);
      if (s.flags.rescuedBroken) return mk(id, 'Home at a Cost', `The ${TENDER} reached ${STAR} and found the Halcyon, but not much of a crew: worn out, divided and past caring. They were led home, and Dr. Osei relieved ${v.hurt} of them from duty on the way.${unhurt}`, false);
      const why = k.drift
        ? `the drift the misfire had left in the drive was never measured, and she came out ${v.weeksShort} weeks short of ${DESTINATION}, on impulse and short rations the rest of the way`
        : k.flawed
          ? `an exhausted navigator's fix, kept at the plot against the doctor's advice and never checked, put her out ${v.weeksShort} weeks short of ${DESTINATION}`
          : `a worn-out crew made mistakes in the jump room, and the jump came out ragged and short`;
      return mk(id, 'Home at a Cost', `The Halcyon jumped for home from a true position, but ${why}. ${v.hurt} crew were hurt in the transit. She got home; she should have got home better.`, false);
    }
    case 'holding-at-taluun':
      return mk(id, 'Holding at Taluun', `The exercise ended with the Halcyon still at ${STAR}: her position fixed, her crew together, and no way home yet${c(s, 'arriveAt') ? `; the ${TENDER} is still ${Math.max(1, c(s, 'arriveAt') - s.turn)} watches out` : ''}. Nobody gambled the ship on a guess. Nobody got home either.${unhurt}`, false);
    case 'further-into-the-dark':
      return mk(id, 'Further into the Dark', `The Halcyon jumped without a true position${s.flags.computerCourse && fixKnown(s) ? ", on the navigation computer's false solution" : ''}, and came out further from home than ${STAR}, in a sky nobody aboard can read. ${v.hurt} crew were hurt in the transit, and now they must start again with less.`, false);
    case 'the-ship-divided':
      return mk(id, 'The Ship Divided', `At ${STAR}, the Halcyon stopped being a crew. Watches went unstood, the lower decks and the bridge stopped speaking, and Commander Marrow ended the exercise with the ship still lost and nobody left listening to the captain.${unhurt}`, false);
    case 'lost-for-good':
      return mk(id, 'Lost for Good', `The exercise ended with the Halcyon still at ${STAR}, ${fixKnown(s) ? 'her position known but her crew past working' : 'her position unknown'} and nobody coming. In the record, the ship and her ${morale(s) >= STEADY ? 'crew' : 'worn-out crew'} are still out there.${unhurt}`, false);
  }
  return null;
}
