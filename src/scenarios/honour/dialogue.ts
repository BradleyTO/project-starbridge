/** Offline dialogue for Honour Bound: Captain Idaro on the Stormcairn (contact A) and Arbiter Hythe on the Remembrance (contact B). */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { say } from '../../engine/report';
import { HYTHE, IDARO, SHIP, WITNESS } from './setup';
import { hytheRespond, idaroRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const isWitness = (p: Party) => p === 'cruiser';
const FILLER = new Set(['idaroStatus', 'idaroRunning', 'idaroAfter', 'hytheStatus', 'hytheListens', 'hytheAfter']);

export const honourDialogue: DialogueProvider = {
  id: 'honour-offline',
  speakerName(_s, party: Party) {
    return isWitness(party) ? HYTHE : IDARO;
  },
  vesselName(_s, party: Party) {
    return isWitness(party) ? WITNESS : SHIP;
  },
  greet(s, party) {
    const r: Report[] = [];
    if (party === 'passenger') return done(s, [say('comms', 'noSuchParty')]);
    return done(isWitness(party) ? hytheRespond(s, '', r) : idaroRespond(s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    if (a.to === 'passenger') return done(s, [say('comms', 'noSuchParty')]);
    const t = (a.text ?? '').toLowerCase();
    const who = isWitness(a.to) ? 'hythe' : 'idaro';
    if (s.ships.kestrel.destroyed && who === 'idaro') return done(s, [say('comms', 'noAnswer')]);
    const len = s.log.length;
    const last = s.log[len - 1];
    const again = (s.characters[who]?.memory?.replyLog ?? -1) === len || (!!last && String(last.voice ?? '').startsWith('npc:'));
    let next = who === 'hythe' ? hytheRespond(s, t, r) : idaroRespond(s, t, r);
    next = setMemory(next, who, 'replyLog', len);
    const filler = r.length === 1 && FILLER.has(r[0].key) && !t;
    return done(next, again && filler ? [] : r);
  },
  onPromiseBroken(s: WorldState): Applied {
    return { state: s, reports: [] };
  },
};
