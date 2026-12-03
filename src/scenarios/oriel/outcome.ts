/** Objectives and endings for Shards of Oriel. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { AXIOM, MOON, STEINER_SHORT, orl } from './setup';
import { SEIZED, SHATTER, settled } from './agents';

export const ORIEL_ENDINGS = {
  success: ['joint-expedition', 'asleep-and-whole', 'message-shared'],
  partial: ['shattered', 'gone-silent', 'seized'],
  failure: ['the-pulse', 'shots-on-oriel'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endStandoff) return 'shots-on-oriel';
  if (f.endPulse) return 'the-pulse';
  if (f.endJoint) return 'joint-expedition';
  if (f.endWhole) return 'asleep-and-whole';
  if (f.endMessage) return 'message-shared';
  if (f.endShattered) return 'shattered';
  if (f.endSilent) return 'gone-silent';
  if (f.endSeized) return 'seized';
  return null;
}

const SUCCESS = new Set<string>(ORIEL_ENDINGS.success);

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add('lives', `Bring the dig team, and everyone else on ${MOON}, through alive`, id === 'the-pulse' || id === 'shots-on-oriel' ? 'failed' : fin ? 'complete' : 'active');
  add(
    'archive',
    'Keep the archive whole, or keep what it holds',
    id === 'joint-expedition' || id === 'asleep-and-whole' || id === 'message-shared' || (id === 'seized' && !s.flags.leftOriel) ? 'complete' : fin ? 'failed' : 'active',
  );
  if (s.intro < 4 && !done) return out;
  add('claim', 'Answer the rival claim without force, neither conceding nor enforcing it', id && SUCCESS.has(id) ? 'complete' : fin ? 'failed' : 'active');
  add(
    'evidence',
    "Exercise objective: establish what the archive is from Lt. Varga's evidence before acting on it",
    s.flags.findingFirst ? 'complete' : s.flags.irreversible && !s.facts.nature?.known ? 'failed' : fin ? 'missed' : 'active',
  );
  return out;
}

const SHATTER_WHY: Record<number, string> = {
  [SHATTER.sample]: 'Dr. Prentice cut a sample shard while it was waking, and the whole lattice shattered',
  [SHATTER.power]: 'Power was poured into it while it was waking, and the lattice shattered',
  [SHATTER.soldiers]: `${STEINER_SHORT}'s soldiers began cutting it out to take home, and the lattice shattered`,
  [SHATTER.charges]: `${STEINER_SHORT}'s soldiers blew it apart rather than leave it to the ISA`,
  [SHATTER.seize]: 'The Halcyon tried to beam it aboard while it was waking, and the lattice shattered in the beam',
  [SHATTER.fired]: 'The archive was fired upon and shattered',
};

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = orl(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = 'seized';
  const safe = ' Nobody on the moon was hurt.';
  const how = v.nature === 'engine' ? (s.flags.tuned ? 'With its tuning shard lifted out, the machine went to sleep without discharging, whole.' : 'The machine discharged into an empty cavern and sleeps again, whole.') : v.nature === 'library' ? 'The archive finished waking undisturbed and settled again, whole.' : 'Fed power from outside, the dying archive held, and sleeps whole.';
  switch (id) {
    case 'joint-expedition':
      return mk(id, 'A Joint Expedition', `${how} The ISA and the Directorate agreed to study it together, and ${STEINER_SHORT} stood his soldiers down. The claim to ${MOON} is left to diplomats.${safe}`, true);
    case 'asleep-and-whole':
      return mk(id, 'Asleep and Whole', `${how} Nobody took it, and the claim to ${MOON} is left to diplomats.${safe}`, true);
    case 'message-shared':
      return mk(id, 'Its Message to Both Powers', `The archive was dying, and it went dark at its crest, but the Halcyon recorded everything it gave up and shared the record with the ${AXIOM}. What it held now belongs to both powers.${safe}`, true);
    case 'shattered':
      return mk(id, 'The Archive Shattered', `${SHATTER_WHY[s.counters.shatteredBy ?? SHATTER.sample] ?? SHATTER_WHY[SHATTER.sample]}. Whatever it was, it is gone.${safe}`, false);
    case 'gone-silent':
      return mk(id, 'Gone Silent', `The archive was dying. Nobody gave it power and nobody recorded what it gave up, and at its crest it went dark for good. What it held is lost.${safe}`, false);
    case 'seized': {
      const how = s.counters.seizedBy ?? SEIZED.directorate;
      const why = how === SEIZED.left ? `The Halcyon left ${MOON}, and the Directorate took the archive and the moon's claim with it` : how === SEIZED.record ? `The Halcyon recorded what the dying archive gave up and kept the record for the ISA alone; the Directorate calls it theft` : s.turn >= MAX_TURNS && !settled(s) ? `Nothing was settled, and in the end the Directorate took the archive` : `${STEINER_SHORT}'s soldiers carried the archive aboard the ${AXIOM} and took it home under their own claim`;
      return mk(id, 'A One-Sided Claim', `${why}. The rivalry over ${MOON} is sharper for it.${s.counters.teamDead || s.counters.soldiersDead ? '' : safe}`, false);
    }
    case 'the-pulse': {
      const td = s.counters.teamDead ?? 0;
      const sd = s.counters.soldiersDead ?? 0;
      const who = [td ? `${td} of the ISA dig team` : '', sd ? `${sd} of ${STEINER_SHORT}'s soldiers` : ''].filter(Boolean).join(' and ');
      return mk(id, 'The Pulse', `The archive was a machine. It discharged with people still in the cavern, and ${who} were killed.`, false);
    }
    case 'shots-on-oriel':
      return mk(id, 'Shots on Oriel', `The Halcyon fired on the ${AXIOM}. A dispute over a find has become a shooting incident between the ISA and the Directorate, and nobody will be studying the archive for a long time.`, false);
  }
  return null;
}
