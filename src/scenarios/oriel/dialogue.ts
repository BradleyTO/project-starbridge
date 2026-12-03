/** Offline dialogue for Shards of Oriel: Dr. Prentice at the dig (contact A) and the Axiom (contact B): Savant Falk, or Major Steiner when he is addressed. */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { say } from '../../engine/report';
import { AXIOM, FALK, LANDER, PRENTICE } from './setup';
import { falkRespond, prenticeRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const isAxiom = (p: Party) => p === 'cruiser';
const FILLER = new Set(['prenticeStatus', 'prenticeAfter', 'falkStatus', 'falkListens', 'falkAfter', 'steinerAfter']);

export const orielDialogue: DialogueProvider = {
  id: 'oriel-offline',
  speakerName(_s, party: Party) {
    return isAxiom(party) ? FALK : PRENTICE;
  },
  vesselName(_s, party: Party) {
    return isAxiom(party) ? AXIOM : LANDER;
  },
  greet(s, party) {
    const r: Report[] = [];
    if (party === 'passenger') return done(s, [say('comms', 'noSuchParty')]);
    return done(isAxiom(party) ? falkRespond(s, '', r) : prenticeRespond(s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    if (a.to === 'passenger') return done(s, [say('comms', 'noSuchParty')]);
    const t = (a.text ?? '').toLowerCase();
    const who = isAxiom(a.to) ? 'falk' : 'prentice';
    const len = s.log.length;
    const last = s.log[len - 1];
    const again = (s.characters[who]?.memory?.replyLog ?? -1) === len || (!!last && String(last.voice ?? '').startsWith('npc:'));
    let next = who === 'falk' ? falkRespond(s, t, r) : prenticeRespond(s, t, r);
    next = setMemory(next, who, 'replyLog', len);
    const filler = r.length === 1 && FILLER.has(r[0].key) && !t;
    return done(next, again && filler ? [] : r);
  },
  onPromiseBroken(s: WorldState): Applied {
    return { state: s, reports: [] };
  },
};
