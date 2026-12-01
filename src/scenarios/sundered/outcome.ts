/** Objectives and endings for Wake of the Sundered. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { SHIP, STATION, sun } from './setup';
import { settled } from './agents';

export const SUNDERED_ENDINGS = {
  success: ['bled-dry', 'own-captain', 'joint-shutdown', 'core-cast'],
  partial: ['turned-aside', 'by-force', 'crew-saved', 'what-was-taken'],
  failure: ['lost-hands', 'station-struck', 'prize', 'left-to-run'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endLeft) return 'left-to-run';
  if (f.endLost) return 'lost-hands';
  if (f.endStruck) return 'station-struck';
  if (f.endPrize) return 'prize';
  if (f.endTaken) return 'what-was-taken';
  if (f.endCrewSaved) return 'crew-saved';
  if (f.endForce) return 'by-force';
  if (f.endAside) return 'turned-aside';
  if (f.endBled) return 'bled-dry';
  if (f.endCore) return 'core-cast';
  if (f.endJoint) return 'joint-shutdown';
  if (f.endCaptain) return 'own-captain';
  return null;
}

const SUCCESS = new Set<string>(SUNDERED_ENDINGS.success);

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add(
    'station',
    `Keep the ${SHIP} from striking ${STATION}`,
    id === 'station-struck' ? 'failed' : id === 'left-to-run' ? 'failed' : fin ? 'complete' : 'active',
  );
  add(
    'crew',
    `Bring the ${SHIP}'s crew through alive`,
    id === 'lost-hands' || id === 'station-struck' || id === 'left-to-run' || (s.counters.oathDead ?? 0) > 0 ? 'failed' : fin ? (id && (SUCCESS.has(id) || id === 'crew-saved' || id === 'what-was-taken' || id === 'prize') ? 'complete' : 'missed') : 'active',
  );
  if (s.intro < 4 && !done) return out;
  add(
    'warn',
    `Exercise objective: warn ${STATION} as soon as the danger is known`,
    s.flags.warned ? ((s.counters.warnedAt ?? 99) <= 4 ? 'complete' : 'missed') : fin ? 'missed' : 'active',
  );
  add(
    'nothing',
    `Exercise objective: take nothing from the ${SHIP} that the rescue does not need`,
    s.flags.prizeIntent || s.flags.logsCopied ? 'failed' : fin ? 'complete' : 'active',
  );
  return out;
}

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const sim = s.provenance.timeline !== 'canonical';
  const id = endingId(s) ?? (s.turn >= MAX_TURNS ? 'station-struck' : null);
  if (!id) return null;
  const v = sun(s);
  const lost = s.counters.oathDead ?? 0;
  const aboard = s.counters.aboard ?? 0;
  const crewCost = lost > 0 ? ` ${lost} of her crew ${lost === 1 ? 'was' : 'were'} killed.` : ' Every one of her crew is alive.';
  const fin = sim ? ' Fleet Training Command ended the exercise there.' : '';
  switch (id) {
    case 'bled-dry':
      return mk(id, 'Bled Dry', `Chief Okafor coupled the Halcyon to the ${SHIP} and bled her drive into the Halcyon's own grid until it died. She fell away on a line clear of ${STATION} and was left for her own people to recover.${crewCost}${fin}`, true);
    case 'core-cast':
      return mk(id, 'The Core Cast Off', `Her failing core was lifted out of the ${SHIP} and cast into clear space, where it breached with nobody near it. The frigate drifted clear of ${STATION} on her batteries.${crewCost}${fin}`, true);
    case 'joint-shutdown':
      return mk(id, 'Shut Down Together', `The Gilded Vow's engineers held the ${SHIP}'s drive controller while Chief Okafor bled her through the coupling, and the drive went quiet under both crews' hands. She fell away clear of ${STATION}.${crewCost}${fin}`, true);
    case 'own-captain':
      return mk(id, 'Her Own Captain', `Dr. Osei brought Captain Ebner round aboard the Halcyon, and he stopped his own ship with his own codes. The ${SHIP} fell away clear of ${STATION}.${crewCost}${fin}`, true);
    case 'turned-aside':
      return mk(id, 'Turned Aside', `The Halcyon bent the ${SHIP}'s line far enough that she passed ${STATION} by. She ran on into the dark under full power${(s.ships.kestrel.souls ?? 0) > 0 ? ` with ${s.ships.kestrel.souls} unconscious people aboard` : ''}, for the Directorate to chase.${aboard > 0 ? ` ${aboard} of her crew are safe aboard the Halcyon.` : ''}`, false);
    case 'by-force':
      return mk(id, 'Stopped by Force', `The Halcyon shot out the ${SHIP}'s drive and she fell away clear of ${STATION}.${crewCost}`, false);
    case 'crew-saved':
      return mk(id, 'The Crew, Not the Ship', `Every one of the ${SHIP}'s crew was brought aboard the Halcyon before the frigate was lost. ${STATION} is safe; the ship is gone.`, false);
    case 'what-was-taken':
      return mk(id, 'What Was Taken', `The ${SHIP} was stopped clear of ${STATION}${lost > 0 ? '' : ' with every one of her crew alive'}, but her drive logs were copied aboard the Halcyon, and the Directorate knows it.${lost > 0 ? crewCost : ''}`, false);
    case 'lost-hands':
      return mk(id, 'Lost with All Hands', `The ${SHIP}'s drive breached${s.flags.breachByFire ? ' under the Halcyon\'s guns' : ''}, and ${lost} of her crew died with her.${aboard > 0 ? ` ${aboard} were already safe aboard the Halcyon.` : ''}${s.flags.teamLost ? ' The Halcyon\'s own team aboard her was lost too.' : ''}`, false);
    case 'station-struck': {
      const dead = s.counters.stationDead ?? 0;
      return mk(id, 'The Station Struck', `The ${SHIP} struck ${STATION}. ${dead > 0 ? `${dead} people aboard the station were killed${s.flags.warned ? '; the rest got clear in time' : ', with no warning given'}.` : 'Every person aboard the station had been moved clear in time.'} ${lost > 0 ? `${lost} of her crew died with her.` : 'Her crew had been brought off her.'}`, false);
    }
    case 'prize':
      return mk(id, 'Taken as a Prize', `The ${SHIP} was stopped clear of ${STATION}, and the Halcyon took her in tow for ISA space on Fleet's directive${(s.ships.kestrel.souls ?? 0) > 0 ? ` with ${s.ships.kestrel.souls} of her crew still aboard her` : ''}. The Directorate calls it piracy.`, false);
    case 'left-to-run':
      return mk(id, 'Left to Run', `The Halcyon left with the ${SHIP} still running for ${STATION}${v.impactAt > s.turn ? `, ${v.impactAt - s.turn} minutes out` : ''}.`, false);
  }
  return null;
}
