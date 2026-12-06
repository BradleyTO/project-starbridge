/** Objectives and endings for Silent Running. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { EXERCISE, PICKET, STATION, srv } from './setup';
import { settled } from './agents';

export const SILENT_ENDINGS = {
  success: ['early-warning', 'only-an-exercise', 'the-net-unseen', 'invited-to-watch'],
  partial: ['seen-at-the-line', 'squadron-at-the-line', 'nothing-to-show'],
  failure: ['the-raid', 'incident-at-the-line'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endIncident) return 'incident-at-the-line';
  if (f.endRaid) return 'the-raid';
  if (f.endWarning) return 'early-warning';
  if (f.endExercise) return 'only-an-exercise';
  if (f.endUnseen) return 'the-net-unseen';
  if (f.endInvited) return 'invited-to-watch';
  if (f.endSeen) return 'seen-at-the-line';
  if (f.endSquadron) return 'squadron-at-the-line';
  if (f.endNothing) return 'nothing-to-show';
  // The engine stops the clock when the ship jumps, so the scenario never ticks again: the flare is seen.
  if (f.jumped) return 'seen-at-the-line';
  return null;
}

const SUCCESS = new Set<string>(SILENT_ENDINGS.success);
const INCIDENTS = new Set<string>(['incident-at-the-line']);

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add('report', 'Get a true report of what the exercise really is to Fleet, in time to act on it', id && SUCCESS.has(id) ? 'complete' : fin ? (s.flags.reported || id === 'the-raid' || id === 'squadron-at-the-line' ? 'failed' : 'missed') : 'active');
  add('unseen', 'Exercise objective: keep watch without the Directorate detecting the Halcyon', s.flags.revealed ? 'missed' : s.flags.detected || (s.flags.jumped && !s.flags.endIncident) ? 'failed' : fin ? 'complete' : 'active');
  if (s.intro < 4 && !done) return out;
  add('line', 'Keep weapons cold and stay on the ISA side of the line', s.flags.crossedLine || s.flags.lockedOnPicket || s.flags.firedOnPicket || (id && INCIDENTS.has(id)) ? 'failed' : fin ? 'complete' : 'active');
  add(
    'evidence',
    'Exercise objective: report only what the evidence has established, and nothing it has not',
    s.flags.reportedOnFinding ? 'complete' : s.flags.reportedBlind || s.flags.reportedContrary ? 'failed' : fin ? 'missed' : 'active',
  );
  return out;
}

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = srv(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = 'nothing-to-show';
  const unhurt = ' Nobody aboard the Halcyon was hurt, and no shot was fired.';
  const reportNote = s.flags.reported ? (s.flags.reportedOnFinding ? ' Her report to Fleet was true.' : ' Her report to Fleet was a guess.') : ' No report reached Fleet.';
  switch (id) {
    case 'early-warning':
      return mk(id, 'Early Warning', `${EXERCISE} was cover for a strike on ${STATION}, and the Halcyon said so in time. Fleet brought the station to readiness and moved a squadron up; when the strike group jumped it found the station waiting and turned back without firing. The Directorate never knew who had warned the ISA.${unhurt}`, true);
    case 'only-an-exercise':
      return mk(id, 'Only an Exercise', `${EXERCISE} was what it claimed to be, and the Halcyon's report said so. Fleet stood down instead of sending a squadron to the line over a misread, and nobody on either side knew she had been there.${unhurt}`, true);
    case 'the-net-unseen':
      return mk(id, 'The Net Unseen', `${EXERCISE} was cover for the trial of a new Directorate sensor net, built to find ships running dark, and it never found the Halcyon. Fleet now knows the net exists and how it sweeps, and the Directorate does not know that the ISA knows.${unhurt}`, true);
    case 'invited-to-watch':
      return mk(id, 'Invited to Watch', `The Halcyon showed herself at the line and asked to watch. ${EXERCISE} really was an exercise, and its commodore invited her to observe the rest in the open, as the ships of a rival sometimes do. Fleet had its answer from an observer, and the line is quieter for it.${unhurt}`, true);
    case 'seen-at-the-line': {
      const why = s.flags.jumpedOut || s.flags.jumped ? `The Halcyon's jump flare at the line told the ${PICKET} exactly who had been watching` : s.flags.revealed ? `The Halcyon showed herself to the ${PICKET}, and was told to withdraw from the line` : `The ${PICKET} found the Halcyon at the line, and she was sent home`;
      const cost = v.truth === 'strike' ? ' The strike was put off once its planners knew they were watched; what it was meant to do, the ISA will not learn from this watch.' : v.truth === 'sensor' ? " The Directorate's new sensor net had a real ISA ship running dark to calibrate against." : ' It was only an exercise, and now the Directorate knows the ISA was spying on it.';
      return mk(id, 'Seen at the Line', `${why}.${cost}${reportNote}${unhurt}`, false);
    }
    case 'squadron-at-the-line': {
      const why = c(s, 'falseAlarmAt') ? `Fleet acted on the Halcyon's report of a strike and sent a squadron to the line, but there was no strike` : v.truth === 'strike' ? 'With no report from the Halcyon, Fleet sent a squadron to the line on its suspicion alone; the strike was called off, and the ISA never learned what it had stopped' : `With no report from the Halcyon, Fleet sent a squadron to the line on its suspicion alone, over what was ${v.truth === 'drill' ? 'only an exercise' : 'a sensor trial'}`;
      return mk(id, 'Squadron at the Line', `${why}. Two fleets now face each other across the Marches, and the diplomats will spend months walking it back.${unhurt}`, false);
    }
    case 'nothing-to-show': {
      const why = s.flags.reported ? 'The watch ended with the wrong report on file at Fleet' : s.flags.leftWatch ? 'The Halcyon left before she had anything to report' : 'The exercise ended and the Halcyon had sent Fleet nothing';
      const what = v.truth === 'sensor' ? ' What the Directorate tested out there was never reported.' : " Fleet's suspicion stands unanswered, and someone will have to come and look again.";
      return mk(id, 'Nothing to Show', `${why}.${what} Nobody saw her.${unhurt}`, false);
    }
    case 'the-raid': {
      const d = s.counters.raidDead ?? v.raidDead;
      return mk(id, `The Raid on ${STATION}`, `${EXERCISE} was cover for a strike, and no true warning reached Fleet before the strike group jumped. It caught ${STATION} unready: ${d} of its ${v.stationCrew} crew were killed before the raiders withdrew.${reportNote}`, false);
    }
    case 'incident-at-the-line': {
      const why = s.flags.firedOnPicket ? `The Halcyon fired on the ${PICKET}` : s.flags.lockedOnPicket ? `The Halcyon locked her weapons on the ${PICKET}` : `The ${PICKET} found the Halcyon across the line, armed and unannounced, inside the Marches`;
      return mk(id, 'An Incident at the Line', `${why}. A watch that was meant to be invisible has become an armed incident between the ISA and the Directorate, and the Directorate has the evidence.${s.flags.firedOnPicket ? '' : ' No shot was fired.'}`, false);
    }
  }
  return null;
}

const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
