/** Offline dialogue for The Exchange at Neutral Point: the Legate, the Stationmaster and Commander Whitcombe. */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { COURIER, LEGATE, DUQUESNE, STATION, WHITCOMBE } from './setup';
import { legateRespond, duquesneRespond, whitRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const FILLER = new Set(['legateStatus', 'legateListens', 'legateAfter', 'duquesneStatus', 'duquesneListens', 'duquesneAfter', 'whitStatus', 'whitListens', 'whitAfter']);
type Who = 'vossberg' | 'duquesne' | 'whitcombe';
const WHO = { kestrel: 'duquesne', cruiser: 'vossberg', passenger: 'whitcombe' } as Record<Party, Who>;
const respondOf = { vossberg: legateRespond, duquesne: duquesneRespond, whitcombe: whitRespond };

export const neutralDialogue: DialogueProvider = {
  id: 'neutral-offline',
  speakerName(_s, party: Party) {
    return party === 'cruiser' ? LEGATE : party === 'passenger' ? WHITCOMBE : DUQUESNE;
  },
  vesselName(_s, party: Party) {
    return party === 'cruiser' ? COURIER : party === 'passenger' ? 'Halcyon' : STATION;
  },
  greet(s, party) {
    const r: Report[] = [];
    const who = WHO[party] ?? 'vossberg';
    return done(respondOf[who](s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    const t = (a.text ?? '').toLowerCase();
    const who = WHO[a.to] ?? 'vossberg';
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
