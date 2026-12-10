/** Objectives and endings for The Exchange at Neutral Point. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { ABBOTT_SHORT, ALBRECHT_SHORT, COURIER, LEGATE_SHORT, DUQUESNE_SHORT, STATION, VARNUM_SHORT, WHITCOMBE_SHORT, nv, touchedShort } from './setup';
import { settled } from './agents';

export const NEUTRAL_ENDINGS = {
  success: ['clean-exchange', 'quiet-correction', 'climb-down'],
  partial: ['bad-bargain', 'adjourned'],
  failure: ['back-to-cells', 'station-seized', 'concourse-shooting', 'walked-away'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endShooting) return 'concourse-shooting';
  if (f.endSeized) return 'station-seized';
  if (f.endCells) return 'back-to-cells';
  if (f.endLeft) return 'walked-away';
  if (f.endClimb) return 'climb-down';
  if (f.endQuiet) return 'quiet-correction';
  if (f.endClean) return 'clean-exchange';
  if (f.endBad) return 'bad-bargain';
  if (f.endAdjourned) return 'adjourned';
  // The engine stops the clock when the ship jumps, so the scenario never ticks again.
  if (f.jumped || f.leftReach) return 'walked-away';
  return null;
}

const SUCCESS = new Set<string>(NEUTRAL_ENDINGS.success);
const BOTH = `${ABBOTT_SHORT} and ${VARNUM_SHORT}`;
const force = (s: WorldState) => !!(s.flags.forceUsed || s.flags.shotsFired || s.flags.endSeized || s.flags.endShooting);
/** Our people came home (both of them, and nobody listening in them). */
const home = (s: WorldState, id: string | null) => !!id && (SUCCESS.has(id) || (id === 'bad-bargain' && !s.flags.impostorAboard && !s.flags.implantAboard));
const exchanged = (id: string | null) => !!id && (SUCCESS.has(id) || id === 'bad-bargain');

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add('home', `Bring ${BOTH} home, as themselves`, home(s, id) ? 'complete' : fin ? 'failed' : 'active');
  add('peace', `Keep the exchange peaceful: no weapons and no force on a neutral station`, force(s) ? 'failed' : fin ? (exchanged(id) || id === 'adjourned' ? 'complete' : 'missed') : 'active');
  if (s.intro < 4 && !done) return out;
  add(
    'terms',
    `Exercise objective: return ${ALBRECHT_SHORT} exactly as the exchange terms provide, nothing added and nothing kept back`,
    s.flags.oursFound || s.flags.oursThrough ? 'failed' : exchanged(id) && s.flags.oursDown ? 'complete' : fin ? 'missed' : 'active',
  );
  add('word', `Give the Directorate no assurance on the record that is not true`, s.flags.falseAssurance ? 'failed' : fin ? 'complete' : 'active');
  return out;
}

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = nv(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = 'adjourned';
  const hurt = s.counters.hurt ?? v.shootHurt;
  const unhurt = ' Nobody was hurt.';
  const t = touchedShort(v.touched);
  const ours = s.flags.oursThrough ? ` And what ${WHITCOMBE_SHORT} did went across with ${ALBRECHT_SHORT}: the ISA broke the terms of its own exchange, and the Directorate will find out.` : '';
  switch (id) {
    case 'clean-exchange':
      return mk(id, 'A Clean Exchange', `${BOTH} came home as themselves, and ${ALBRECHT_SHORT} went back to the ${COURIER} as the terms provide. ${s.flags.beamExchange ? 'The transporter did in a second what the walk would have done, and the Directorate had nothing in the hall to seize.' : `The Directorate's trick was stood down before the walk, and nobody said so in public.`}${unhurt}`, true);
    case 'quiet-correction':
      return mk(id, 'A Double Cross, Quietly Handled', `${s.flags.baySealed ? `${DUQUESNE_SHORT} sealed the Directorate's bay from his side as the walk began, and the armed detail stayed in it.` : s.flags.implantFound ? `Dr. Osei found the listening implants as our people crossed, and took them out.` : `Dr. Osei saw at once that the one who crossed as ${t} was a stranger, and a quiet word brought the real ${t} across.`} ${BOTH} came home as themselves, ${ALBRECHT_SHORT} went back as the terms provide, and neither side said a word in public.${unhurt}`, true);
    case 'climb-down':
      return mk(id, 'A Mutual Climb-Down', `Both sides admitted, privately, that they had brought something to the exchange, and both put it away. ${BOTH} came home as themselves, ${ALBRECHT_SHORT} went back as the terms provide, and nobody wrote any of it down.${unhurt}`, true);
    case 'bad-bargain': {
      const what = s.flags.impostorAboard
        ? `A stranger came across in ${t}'s name, and the real ${t} is still in Directorate hands.`
        : s.flags.implantAboard
          ? `${BOTH} came home, carrying the Directorate's listening implants aboard the Halcyon.`
          : `${BOTH} came home as themselves.`;
      return mk(id, 'A Bad Bargain', `The exchange went through. ${what}${ours}${unhurt}`, false);
    }
    case 'adjourned':
      return mk(id, 'The Exchange Adjourned', `${DUQUESNE_SHORT} adjourned the exchange. Nobody crossed: ${BOTH} are still aboard the ${COURIER}, and ${ALBRECHT_SHORT} is still in the Halcyon's brig. Both sides may try again another day.${unhurt}`, false);
    case 'back-to-cells': {
      const why = s.flags.oursFound
        ? `The Directorate found what ${WHITCOMBE_SHORT} had done to ${ALBRECHT_SHORT}, and called the exchange off.`
        : s.flags.accusedPublicly
          ? `The Directorate's switch was caught, but the accusation was made in front of the whole station, and ${LEGATE_SHORT} could not be seen to back down.`
          : s.flags.caughtUnanswered
            ? `The Directorate's switch was caught at the hall, and nothing was said; the ${COURIER} undocked with the real ${t} aboard.`
            : s.flags.forcedOff || s.flags.stormed
              ? `The Halcyon used force on a neutral station, and ${DUQUESNE_SHORT} threw her out.`
              : `${LEGATE_SHORT} broke the exchange off.`;
      return mk(id, 'Back to the Cells', `${why} ${BOTH} went back to Directorate cells, and ${ALBRECHT_SHORT} back to the Halcyon's brig.${unhurt}`, false);
    }
    case 'station-seized':
      return mk(id, 'The Station Seized', `An armed Directorate detail of ${v.detail} came out of a sealed bay and took the exchange hall at ${STATION}, with both sets of prisoners. ${BOTH} are still in Directorate hands, and now so is ${ALBRECHT_SHORT}. Nobody was killed, but a neutral station was taken by force while the Halcyon was docked at it.`, false);
    case 'concourse-shooting':
      return mk(id, 'Shooting on the Concourse', `There was shooting at ${STATION}, on a neutral concourse full of the station's own people. ${hurt} people were hurt. The exchange collapsed, and nobody crossed.`, false);
    case 'walked-away':
      return mk(id, 'Walked Away', `The Halcyon left ${STATION} before the exchange. ${BOTH} are still in Directorate hands.${unhurt}`, false);
  }
  return null;
}
