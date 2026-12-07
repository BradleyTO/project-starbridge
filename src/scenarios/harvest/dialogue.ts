/** Offline dialogue for Red Harvest: Provost Thackeray aboard the Gleaner (contact A), Commander Ingleby at Sandling Depot (contact B), and Master Frome. */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { DEPOT, FREIGHTER_FULL, FROME, INGLEBY, PROVOST } from './setup';
import { fromeRespond, inglebyRespond, provostRespond } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const FILLER = new Set(['provostStatus', 'provostListens', 'provostHeard', 'provostAfter', 'inglebyStatus', 'inglebyListens', 'inglebyAfter', 'fromeListens', 'fromeAfter']);
const WHO: Record<Party, 'thackeray' | 'ingleby' | 'frome'> = { kestrel: 'thackeray', cruiser: 'ingleby', passenger: 'frome' } as Record<Party, 'thackeray' | 'ingleby' | 'frome'>;
const respondOf = { thackeray: provostRespond, ingleby: inglebyRespond, frome: fromeRespond };

export const harvestDialogue: DialogueProvider = {
  id: 'harvest-offline',
  speakerName(_s, party: Party) {
    return party === 'cruiser' ? INGLEBY : party === 'passenger' ? FROME : PROVOST;
  },
  vesselName(_s, party: Party) {
    return party === 'cruiser' ? DEPOT : FREIGHTER_FULL;
  },
  greet(s, party) {
    const r: Report[] = [];
    const who = WHO[party] ?? 'thackeray';
    return done(respondOf[who](s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    const t = (a.text ?? '').toLowerCase();
    const who = WHO[a.to] ?? 'thackeray';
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
