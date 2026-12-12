/** Scans, one-shot comms, improvised orders, queries and bridge talk for Last Watch at Halden Gate. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows, revealFact as raiseFact } from '../../engine/state';
import { act, ask, brodersenRespond, FRONTS, frontDone, laneScan, lindqvistRespond, ownerOf, saalfeldRespond, settled, vars } from './agents';
import { hv } from './setup';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  const v = hv(s);
  switch (target) {
    case 'kestrel': {
      const n = raiseFact(s, 'fire');
      return { state: n, reports: [say('sensors', `scanStation_${v.fire}`, vars(n))] };
    }
    case 'cruiser': {
      const n = v.cmdr === 'opportunist' ? raiseFact(s, 'cmdr') : s;
      return { state: n, reports: [say('sensors', v.cmdr === 'opportunist' ? 'scanCutterTeam' : 'scanCutter', vars(n))] };
    }
    case 'halcyon':
      return { state: s, reports: [say('engineering', 'scanHalcyon', vars(s))] };
    case 'compartment':
    case 'area': {
      const r: Report[] = [];
      return { state: laneScan(s, r), reports: r };
    }
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: saalfeldRespond(s, '', r), reports: r };
  if (a.target === 'kestrel') return { state: brodersenRespond(s, '', r), reports: r };
  if (a.target === 'passenger') return { state: lindqvistRespond(s, '', r), reports: r };
  return { state: s, reports: [say('comms', 'noSuchParty')] };
}

function improvise(s: WorldState, a: Extract<ProposedAction, { type: 'improvise' }>, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.method === 'other') return { state: act(s, a.description, r), reports: r };
  return { state: s, reports: [say('xo', 'impNotHere')] };
}

const OFFICER_ROLE: Record<string, string> = { marrow: 'xo', xo: 'xo', rask: 'tactical', tactical: 'tactical', varga: 'sensors', sensors: 'sensors', adeyemi: 'helm', helm: 'helm', szabo: 'comms', comms: 'comms', okafor: 'engineering', engineering: 'engineering', osei: 'medical', medical: 'medical', doctor: 'medical' };

function bridge(s: WorldState, action: Extract<ProposedAction, { type: 'bridge' }>, _rng: Rng): Applied {
  if (action.op !== 'chat') return { state: s, reports: [say('xo', 'bridgeNotNow')] };
  const r: Report[] = [];
  const role = OFFICER_ROLE[(action.officer ?? '').toLowerCase()];
  const text = action.text ?? '';
  return { state: ask(s, role && !/^\w+: /.test(text) ? `${role}: ${text}` : text, r), reports: r };
}

export function suggestOptions(s: WorldState): string[] {
  const out: string[] = [];
  if (s.outcome || settled(s)) return out;
  const c = (k: string) => s.counters[k] ?? 0;
  const v = hv(s);
  if (!s.flags.board && !s.flags.boardGiven) out.push('Marrow, you have the board');
  if (!frontDone(s, 'station') && !ownerOf(s, 'station')) out.push('Okafor, take the fire');
  if (!frontDone(s, 'lanes') && !ownerOf(s, 'lanes')) out.push('Adeyemi, take the lanes');
  if (!frontDone(s, 'line') && !ownerOf(s, 'line')) out.push('Szabo, keep the line quiet');
  if (c('dec_shutdown') && !s.flags.shutdownAuth) out.push('Authorise the core shutdown');
  if (c('dec_broadcast') && !s.flags.broadcast) out.push('Broadcast a hazard warning on every band');
  if (c('dec_drive') && !s.flags.driveHandled) out.push('Send the Tarrant Rose through first');
  if (c('dec_offer') && !s.flags.dec_offer_done) out.push(v.cmdr === 'opportunist' ? "Decline Saalfeld's offer" : "Accept Saalfeld's offer");
  if (!s.flags.oseiAdvised) out.push('Doctor, how is the bridge crew holding up?');
  else if (!s.flags.relievedWorn && !s.flags.wornCleared) out.push(`Relieve ${hv(s).worn === 'okafor' ? 'Okafor' : hv(s).worn === 'szabo' ? 'Szabo' : 'Adeyemi'}`);
  out.push('Marrow, what comes first?');
  void FRONTS;
  void knows;
  return [...new Set(out)].slice(0, 4);
}

function query(s: WorldState, topic: Extract<ProposedAction, { type: 'query' }>['topic']): Applied {
  switch (topic) {
    case 'why':
      return { state: s, reports: explainRefusal(s, undefined) };
    case 'status':
      return { state: s, reports: [say('xo', 'statusReport', vars(s))] };
    case 'systems':
      return { state: s, reports: [say('engineering', 'scanHalcyon', vars(s))] };
    case 'contacts':
      return { state: s, reports: [say('sensors', 'scanArea', vars(s))] };
    case 'objectives':
      return { state: s, reports: [say('xo', 'objectivesReport')] };
    case 'options':
      return { state: s, reports: [say('xo', 'optionsReport', { options: suggestOptions(s).join('; ') || 'nothing more from the bridge' })] };
    case 'help':
      return { state: s, reports: [sys('help')] };
  }
}

export const hooks: ScenarioHooks = { scan: (s, t) => scan(s, t), communicate, improvise, query, bridge };
