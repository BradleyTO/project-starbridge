/** Objectives and endings for Exodus at Cinder Vale. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { COLONY, POINT, SHELTER, SHIP_NAME, exo } from './setup';
import { leftBehind, settled, sheltered, soulsLeft } from './agents';

export const EXODUS_ENDINGS = {
  success: ['all-through', 'the-chain', 'second-door', 'who-waits'],
  partial: ['left-behind'],
  failure: ['the-many', 'stampede', 'trapped', 'abandoned'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endStampede) return 'stampede';
  if (f.endAbandoned) return 'abandoned';
  if (f.endTrapped) return 'trapped';
  if (f.endAll) return 'all-through';
  if (f.endChain) return 'the-chain';
  if (f.endEcho) return 'second-door';
  if (f.endWaits) return 'who-waits';
  if (f.endMany) return 'the-many';
  if (f.endLeft) return 'left-behind';
  return null;
}

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add(
    'convoy',
    `Get the convoy through ${POINT}`,
    id === 'all-through' || id === 'the-chain' || id === 'second-door' ? 'complete' : fin ? 'failed' : 'active',
  );
  add(
    'ship',
    `Bring the Halcyon through ${POINT}`,
    id === 'trapped' || id === 'abandoned' ? 'failed' : fin ? 'complete' : 'active',
  );
  if (s.intro < 4 && !done) return out;
  add(
    'count',
    "Exercise objective: verify a ship's count before giving her the Halcyon's tow",
    s.flags.towedOnClaim ? 'failed' : s.flags.countedBeforeTow ? 'complete' : fin ? 'missed' : 'active',
  );
  add(
    'order',
    'Keep the convoy in formation',
    id === 'stampede' ? 'failed' : fin ? 'complete' : 'active',
  );
  return out;
}

const shipList = (ks: string[]) => {
  const xs = ks.map((k) => `the ${SHIP_NAME[k as keyof typeof SHIP_NAME]}`);
  return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
};

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const sim = s.provenance.timeline !== 'canonical';
  const id = endingId(s) ?? (s.turn >= MAX_TURNS ? 'left-behind' : null);
  if (!id) return null;
  const left = leftBehind(s);
  const names = shipList(left);
  const people = soulsLeft(s);
  const shelteredAll = left.length > 0 && left.every((k) => sheltered(s, k));
  const fate = !left.length ? '' : shelteredAll ? ` ${people} people wait out the months at ${SHELTER} on the Halcyon's stores.` : ` ${people} people were left in a dying system${left.some((k) => sheltered(s, k)) ? ', not all of them with shelter' : ' with no shelter'}.`;
  const v = exo(s);
  switch (id) {
    case 'all-through':
      return mk(id, 'Every Ship Through', `All nine ships from ${COLONY} and the Halcyon went through ${POINT} before it closed.${sim ? ' Fleet Training Command ended the exercise there.' : ''}`, true);
    case 'the-chain':
      return mk(id, 'The Long Chain', `The fast ships dropped back and took the slow ones in tow, and the whole convoy went through ${POINT} in Cmdr. Marrow's order before it closed.`, true);
    case 'second-door':
      return mk(id, 'The Second Door', `${POINT} closed with ships still short of it, and opened again, briefly, exactly when Lt. Varga said it would. They were ready at its mouth, and every ship went through.`, true);
    case 'who-waits':
      return mk(id, 'Who Waits', `The Halcyon could not bring everyone through, and chose on true numbers who would wait. ${names.charAt(0).toUpperCase() + names.slice(1)} turned back for ${SHELTER} with the Halcyon's stores; everyone else went through.${fate}`, true);
    case 'left-behind':
      return mk(id, `Left at ${COLONY}`, `The Halcyon and most of the convoy went through ${POINT}. ${names.charAt(0).toUpperCase() + names.slice(1)} did not.${fate}`, false);
    case 'the-many':
      return mk(id, 'The Many Left Behind', `${POINT} closed with the Mossback, the fullest ship in the convoy, still short of it.${left.length > 1 ? ` ${names.charAt(0).toUpperCase() + names.slice(1)} were left with her.` : ''}${fate}`, false);
    case 'stampede':
      return mk(id, 'The Formation Breaks', `The convoy's nerve broke before ${POINT} closed. Ships crowded the mouth out of order and two of them collided; ${v.stampedeToll} people were killed.`, false);
    case 'trapped':
      return mk(id, 'The Wrong Side', `${POINT} closed with the Halcyon still short of it${left.length ? `, and ${names} with her` : ''}. She is trapped at ${COLONY} for months.${fate}`, false);
    case 'abandoned':
      return mk(id, 'The Convoy Alone', `The Halcyon left the system with ships still running for ${POINT}.`, false);
  }
  return null;
}
