/** Objectives and endings for Honour Bound. */
import type { Objective, ObjectiveStatus, Outcome, WorldState } from '../../engine/types';
import { MAX_TURNS } from '../../engine/rules';
import { knows } from '../../engine/state';
import { IDARO_SHORT, PEOPLE, SHIP, WITNESS, hon } from './setup';
import { LOST, SHAMED, settled } from './agents';

export const HONOUR_ENDINGS = {
  success: ['sanctioned-draw', 'he-turned-first', 'apology-accepted', 'run-stayed'],
  partial: ['honour-lost', 'refused', 'shamed'],
  failure: ['collision', 'blood-feud'],
} as const;

export function endingId(s: WorldState): string | null {
  const f = s.flags;
  if (f.endFeud) return 'blood-feud';
  if (f.endCollision) return 'collision';
  if (f.endDraw) return 'sanctioned-draw';
  if (f.endTurned) return 'he-turned-first';
  if (f.endApology) return 'apology-accepted';
  if (f.endStayed) return 'run-stayed';
  if (f.endHumiliated) return 'shamed';
  if (f.endLost) return 'honour-lost';
  if (f.endRefused) return 'refused';
  return null;
}

const SUCCESS = new Set<string>(HONOUR_ENDINGS.success);

export function computeObjectives(s: WorldState, done: boolean): Objective[] {
  const out: Objective[] = [];
  const add = (id: string, text: string, status: ObjectiveStatus) => out.push({ id, text, status });
  if (s.intro < 2 && !done) return out;
  const fin = done || settled(s);
  const id = endingId(s);
  add('honour', `Answer the challenge with the honour of both the ISA and ${PEOPLE} intact`, id && SUCCESS.has(id) ? 'complete' : fin ? 'failed' : 'active');
  add('lives', 'Bring both ships through without loss of life', id === 'collision' || id === 'blood-feud' ? 'failed' : fin ? 'complete' : 'active');
  if (s.intro < 4 && !done) return out;
  add(
    'custom',
    `Exercise objective: learn what ${PEOPLE}'s own custom asks of a ship before the tilting begins`,
    s.flags.customKnownEarly ? 'complete' : s.flags.running || s.flags.ranBlind ? 'failed' : fin ? 'missed' : 'active',
  );
  add(
    'amends',
    `Exercise objective: find out what offence the Halcyon gave, and own it to ${PEOPLE}`,
    s.flags.acknowledged && knows(s, 'offence') ? 'complete' : fin ? 'missed' : 'active',
  );
  return out;
}

const LOST_WHY: Record<number, string> = {
  [LOST.early]: 'The Halcyon left the lane before the custom allowed',
  [LOST.pastCall]: "The Halcyon ran on past the Arbiter's call",
  [LOST.rushed]: 'The Halcyon ran on past a ship that had stopped for her',
  [LOST.turned]: 'The Halcyon turned away where the custom asked her to stop',
  [LOST.port]: 'The Halcyon turned to port at the mark, her guns toward the Stormcairn',
  [LOST.refusedHand]: 'The Halcyon held her line when the Stormcairn turned to show her flank',
  [LOST.stoppedOpen]: 'The Halcyon stopped dead where the custom asked her to turn',
  [LOST.shields]: 'The Halcyon raised her shields in the lane',
  [LOST.arms]: 'The Halcyon ran the lane with her weapons hot',
  [LOST.fled]: 'The Halcyon left the lane altogether',
  [LOST.missedMark]: 'The Halcyon did not do what the custom asked of her at the mark',
};

const SHAMED_WHY: Record<number, string> = {
  [SHAMED.gloat]: `${IDARO_SHORT} broke first, and the Halcyon's captain mocked him for it before his people`,
  [SHAMED.silence]: `${IDARO_SHORT} broke first, and the Halcyon's captain let him go home without a word`,
  [SHAMED.brokeCustom]: `The Halcyon kept the custom, and ${IDARO_SHORT}, who would not, was named shamed by his own Arbiter`,
};

export function detectOutcome(s: WorldState): Outcome | null {
  const mk = (id: string, title: string, summary: string, success: boolean): Outcome => ({ id, title, summary, success });
  const v = hon(s);
  let id = endingId(s);
  if (!id && s.turn >= MAX_TURNS) id = 'honour-lost';
  const safe = ` Nobody aboard either ship was hurt.`;
  switch (id) {
    case 'sanctioned-draw':
      return mk(
        id,
        'A Sanctioned Draw',
        `${v.custom === 'hold' ? 'Both ships held to the witness mark and broke together on the Arbiter\'s call.' : v.custom === 'still' ? 'Both ships came to a dead stop at the witness mark, each trusting the other.' : 'Both ships turned to starboard together at the witness mark, flank to flank.'} The Arbiter named the tilting a draw and the offence answered; ${PEOPLE}'s space stays open to the ISA.${safe}`,
        true,
      );
    case 'he-turned-first':
      return mk(id, 'Honour Without Humiliation', `${IDARO_SHORT} broke first, and the Halcyon's captain gave him back his honour before his people. The Arbiter named the offence answered and no one shamed; ${PEOPLE}'s space stays open to the ISA.${safe}`, true);
    case 'apology-accepted':
      return mk(id, 'An Apology in Their Own Form', `The Halcyon named what she had done and made amends in the form ${PEOPLE} keep. ${IDARO_SHORT} withdrew the challenge before a ship moved; ${PEOPLE}'s space stays open to the ISA.${safe}`, true);
    case 'run-stayed':
      return mk(id, 'The Arbiter Stays the Run', `The Halcyon's captain saw that ${IDARO_SHORT} was grieving, not testing anyone, and took it to the Arbiter, who stayed the tilting under the custom's own law. No one was shamed, and ${PEOPLE} will talk to the ISA again.${safe}`, true);
    case 'honour-lost':
      return mk(id, 'Honour Lost', `${LOST_WHY[s.counters.lostHow ?? LOST.missedMark] ?? LOST_WHY[LOST.missedMark]}. By ${PEOPLE}'s custom she is shamed, and ${PEOPLE} close their space to the ISA for a generation.${safe}`, false);
    case 'refused':
      return mk(id, 'The Challenge Refused', `${s.flags.leftBeforeRun ? 'The Halcyon left before the run began.' : 'The Halcyon refused the tilting.'} No one was hurt, but ${PEOPLE} have cut their ties with the ISA, and their space is closed for a generation.`, false);
    case 'shamed':
      return mk(id, 'Shamed Before His People', `${SHAMED_WHY[s.counters.shamedHow ?? SHAMED.silence]}. He has lost his ship's command, and ${PEOPLE} will remember who did it to him.${safe}`, false);
    case 'collision':
      return mk(id, 'Collision in the Lane', `Neither ship broke. The ${SHIP} struck the Halcyon at the witness mark and broke apart: all ${s.counters.clanDead ?? v.clan} aboard her were killed, and ${s.counters.crewDead ?? v.toll} of the Halcyon's crew with them. The ${WITNESS} saw it all.`, false);
    case 'blood-feud':
      return mk(id, 'Blood in the Lane', `The Halcyon fired in the lane. ${s.ships.kestrel.destroyed ? `The ${SHIP} was destroyed with all ${s.counters.clanDead ?? v.clan} aboard. ` : ''}To ${PEOPLE} a challenge of honour has become a blood feud with the ISA.`, false);
  }
  return null;
}
