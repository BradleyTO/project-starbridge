/** Offline dialogue for Wake of the Sundered: the Sundered Oath's autopilot (contact A) and Engineer-Commander Achterberg on the Gilded Vow (contact B). */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { ACHTERBERG, SHIP, TENDER } from './setup';
import { achterbergRespond, autopilotRespond, ebnerOnHalcyon, scram } from './agents';
import { say } from '../../engine/report';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const isVow = (p: Party) => p === 'cruiser';
const FILLER = new Set(['achStatus', 'achAfter', 'achStandingBy']);

export const sunderedDialogue: DialogueProvider = {
  id: 'sundered-offline',
  speakerName(_s, party: Party) {
    return isVow(party) ? ACHTERBERG : `${SHIP} autopilot`;
  },
  vesselName(_s, party: Party) {
    return isVow(party) ? TENDER : SHIP;
  },
  greet(s, party) {
    const r: Report[] = [];
    return done(isVow(party) ? achterbergRespond(s, '', r) : autopilotRespond(s, r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    const t = (a.text ?? '').toLowerCase();
    if (!isVow(a.to)) {
      // Her own captain, once he is awake aboard the Halcyon, can give her an order over this channel.
      const awake = ebnerOnHalcyon(s) && s.characters.ebner?.status === 'active';
      if (awake && /\b(scram|stop|shut|drive|ship|codes?|command|order)\b/.test(t)) return done(scram(s, r), r);
      if (s.ships.kestrel.destroyed) return done(autopilotRespond(s, r), r);
      r.push(awake ? say('medical', 'ebnerHere') : say({ label: `${SHIP} autopilot` }, 'autopilotNoAuthority', {}, 'comms'));
      return done(s, r);
    }
    const len = s.log.length;
    const last = s.log[len - 1];
    const again = (s.characters.achterberg?.memory?.replyLog ?? -1) === len || (!!last && String(last.voice ?? '').startsWith('npc:'));
    let next = achterbergRespond(s, t, r);
    next = setMemory(next, 'achterberg', 'replyLog', len);
    const filler = r.length === 1 && FILLER.has(r[0].key) && !t;
    return done(next, again && filler ? [] : r);
  },
  onPromiseBroken(s: WorldState): Applied {
    return { state: s, reports: [] };
  },
};
