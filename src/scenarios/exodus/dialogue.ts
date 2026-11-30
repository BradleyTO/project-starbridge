/** Offline dialogue for Exodus at Cinder Vale: Harbourmaster Abernethy for the convoy (contact A), Master Ilves of the Mossback (contact B). */
import type { DialogueProvider } from '../../engine/dialogue';
import type { Applied } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { setMemory } from '../../engine/state';
import type { WorldState } from '../../engine/types';
import type { Party } from '../../engine/schema';
import { ABERNETHY, ILVES } from './setup';
import { ilvesRespond, speakConvoy } from './agents';

const done = (s: WorldState, r: Report[]): Applied => ({ state: s, reports: r });
const isBarge = (p: Party) => p === 'cruiser';
const FILLER = new Set(['abernethyStatus', 'abernethyAfter', 'ilvesStatus', 'ilvesAfter']);

export const exodusDialogue: DialogueProvider = {
  id: 'exodus-offline',
  speakerName(_s, party: Party) {
    return isBarge(party) ? ILVES : ABERNETHY;
  },
  vesselName(_s, party: Party) {
    return isBarge(party) ? 'Mossback' : 'the Cinder Vale convoy';
  },
  greet(s, party) {
    const r: Report[] = [];
    return done(isBarge(party) ? ilvesRespond(s, '', r) : speakConvoy(s, '', r), r);
  },
  respond(s, a) {
    const r: Report[] = [];
    const t = (a.text ?? '').toLowerCase();
    const who = isBarge(a.to) ? 'ilves' : 'abernethy';
    const len = s.log.length;
    const last = s.log[len - 1];
    const again = (s.characters[who]?.memory?.replyLog ?? -1) === len || (!!last && String(last.voice ?? '').startsWith('npc:'));
    let next = isBarge(a.to) ? ilvesRespond(s, t, r) : speakConvoy(s, t, r);
    next = setMemory(next, who, 'replyLog', len);
    const filler = r.length === 1 && FILLER.has(r[0].key) && !t;
    return done(next, again && filler ? [] : r);
  },
  onPromiseBroken(s: WorldState): Applied {
    return { state: s, reports: [] };
  },
};
