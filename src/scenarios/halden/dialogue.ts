/** Offline dialogue for Last Watch at Halden Gate: Commander Saalfeld, Controller Brodersen and Master Lindqvist. */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { BRODERSEN, CARRIER, CUTTER, LINDQVIST, SAALFELD, STATION } from './setup';
import { brodersenRespond, lindqvistRespond, saalfeldRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const FILLER = new Set(['saalfeldStatus', 'saalfeldListens', 'saalfeldAfter', 'brodersenStatus', 'brodersenListens', 'brodersenAfter', 'lindqvistStatus', 'lindqvistListens', 'lindqvistAfter']);
type Who = 'saalfeld' | 'brodersen' | 'lindqvist';
const WHO = { kestrel: 'brodersen', cruiser: 'saalfeld', passenger: 'lindqvist' } as Record<Party, Who>;
const respondOf = { saalfeld: saalfeldRespond, brodersen: brodersenRespond, lindqvist: lindqvistRespond };

export const haldenDialogue: DialogueProvider = {
  id: 'halden-offline',
  speakerName(_s, party: Party) {
    return party === 'cruiser' ? SAALFELD : party === 'passenger' ? LINDQVIST : BRODERSEN;
  },
  vesselName(_s, party: Party) {
    return party === 'cruiser' ? CUTTER : party === 'passenger' ? CARRIER : STATION;
  },
  greet(s, party) {
    const r: Report[] = [];
    const who = WHO[party] ?? 'saalfeld';
    return done(respondOf[who](s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    const t = (a.text ?? '').toLowerCase();
    const who = WHO[a.to] ?? 'saalfeld';
    const len = s.log.length;
    const last = s.log[len - 1];
    const again = (s.characters[who]?.memory?.replyLog ?? -1) === len || (!!last && String(last.voice ?? '').startsWith('npc:'));
    let next = respondOf[who](s, t, r);
    next = setMemory(next, who, 'replyLog', len);
    const filler = r.length === 1 && FILLER.has(r[0].key) && !t;
    return done(next, again && filler ? [] : r);
  },
  onPromiseBroken(s: WorldState): Applied {
    return { state: s, reports: [] };
  },
};
