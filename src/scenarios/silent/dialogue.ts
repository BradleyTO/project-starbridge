/** Offline dialogue for Silent Running: Commander Solberg at Whinmoor (contact A) and Captain Reuter of the Tangent (contact B). */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { say } from '../../engine/report';
import { PICKET, POST, REUTER, SOLBERG } from './setup';
import { reuterRespond, solbergRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const isPicket = (p: Party) => p === 'cruiser';
const FILLER = new Set(['solbergStatus', 'solbergListens', 'solbergAfter', 'reuterStatus', 'reuterAfter']);

export const silentDialogue: DialogueProvider = {
  id: 'silent-offline',
  speakerName(_s, party: Party) {
    return isPicket(party) ? REUTER : SOLBERG;
  },
  vesselName(_s, party: Party) {
    return isPicket(party) ? PICKET : POST;
  },
  greet(s, party) {
    const r: Report[] = [];
    if (party === 'passenger') return done(s, [say('comms', 'noSuchParty')]);
    return done(isPicket(party) ? reuterRespond(s, '', r) : solbergRespond(s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    if (a.to === 'passenger') return done(s, [say('comms', 'noSuchParty')]);
    const t = (a.text ?? '').toLowerCase();
    const who = isPicket(a.to) ? 'reuter' : 'solberg';
    const len = s.log.length;
    const last = s.log[len - 1];
    const again = (s.characters[who]?.memory?.replyLog ?? -1) === len || (!!last && String(last.voice ?? '').startsWith('npc:'));
    let next = who === 'reuter' ? reuterRespond(s, t, r) : solbergRespond(s, t, r);
    next = setMemory(next, who, 'replyLog', len);
    const filler = r.length === 1 && FILLER.has(r[0].key) && !t;
    return done(next, again && filler ? [] : r);
  },
  onPromiseBroken(s: WorldState): Applied {
    return { state: s, reports: [] };
  },
};
