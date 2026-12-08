/** Offline dialogue for First Light at Taluun: Lt. Hartwell on the launch Petrel (contact A), Captain Quintero of the ISV Heron (contact B), and Coxswain Ashdown. */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { ASHDOWN, QUINTERO, HARTWELL, LAUNCH, TENDER_FULL } from './setup';
import { ashdownRespond, quinteroRespond, hartwellRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const FILLER = new Set(['hartwellListens', 'hartwellAfter', 'quinteroAfter', 'quinteroEnRoute', 'quinteroWhere', 'ashdownListens', 'ashdownAfter']);
const WHO: Record<Party, 'hartwell' | 'quintero' | 'ashdown'> = { kestrel: 'hartwell', cruiser: 'quintero', passenger: 'ashdown' } as Record<Party, 'hartwell' | 'quintero' | 'ashdown'>;
const respondOf = { hartwell: hartwellRespond, quintero: quinteroRespond, ashdown: ashdownRespond };

export const taluunDialogue: DialogueProvider = {
  id: 'taluun-offline',
  speakerName(_s, party: Party) {
    return party === 'cruiser' ? QUINTERO : party === 'passenger' ? ASHDOWN : HARTWELL;
  },
  vesselName(_s, party: Party) {
    return party === 'cruiser' ? TENDER_FULL : party === 'passenger' ? 'the Halcyon' : LAUNCH;
  },
  greet(s, party) {
    const r: Report[] = [];
    const who = WHO[party] ?? 'ashdown';
    return done(respondOf[who](s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    const t = (a.text ?? '').toLowerCase();
    const who = WHO[a.to] ?? 'ashdown';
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
