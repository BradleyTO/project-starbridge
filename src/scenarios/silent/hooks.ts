/** Scans, one-shot comms, improvised orders, queries and bridge talk for Silent Running. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows } from '../../engine/state';
import { act, ask, detected, finding, mode, reuterRespond, settled, solbergRespond, station, vars } from './agents';
import { srv } from './setup';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  switch (target) {
    case 'kestrel':
      return { state: s, reports: [say('comms', 'scanPost', vars(s))] };
    case 'cruiser':
      // Passive only: an active scan would light the ship up. Dark, there is nothing to see with.
      return { state: s, reports: [say('tactical', mode(s) === 0 ? 'picketBlind' : knows(s, 'beat') ? 'beatReport' : 'picketSeen', vars(s))] };
    case 'halcyon':
      return { state: s, reports: [say('engineering', 'scanHalcyon', vars(s))] };
    case 'compartment':
    case 'area':
      return { state: s, reports: [say('sensors', mode(s) === 0 ? 'areaDark' : station(s) === 0 ? 'areaDeep' : 'scanArea', vars(s))] };
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: reuterRespond(s, '', r), reports: r };
  if (a.target === 'kestrel') return { state: solbergRespond(s, '', r), reports: r };
  return { state: s, reports: [say('comms', 'noSuchParty')] };
}

/** Improvised ideas: the captain's own words go to the scenario; the stock tricks get an honest answer. */
function improvise(s: WorldState, a: Extract<ProposedAction, { type: 'improvise' }>, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.method === 'other') return { state: act(s, a.description, r), reports: r };
  const key = a.method === 'sensorGhost' ? 'impGhost' : a.method === 'plasmaVent' ? 'impVent' : a.method === 'ejectCore' ? 'impEject' : 'impNotHere';
  return { state: s, reports: [say(key === 'impEject' || key === 'impVent' ? 'engineering' : 'xo', key)] };
}

function bridge(s: WorldState, action: Extract<ProposedAction, { type: 'bridge' }>, _rng: Rng): Applied {
  if (action.op !== 'chat') return { state: s, reports: [say('xo', 'bridgeNotNow')] };
  const r: Report[] = [];
  return { state: ask(s, action.text ?? '', r), reports: r };
}

export function suggestOptions(s: WorldState): string[] {
  const out: string[] = [];
  if (s.outcome || settled(s)) return out;
  const v = srv(s);
  if (detected(s)) return ['Pull back from the line', 'status'];
  if (s.turn + 1 >= v.p1 && (s.turn + 1 - v.p1) % v.gap === 0 && mode(s) !== 0) out.push('Chief, take us dark');
  if (mode(s) === 0) out.push('Chief, bring up the passive sensors');
  if (!s.flags.listening) out.push("Szabo, listen to the fleet's traffic");
  if ((s.counters.heat ?? 0) >= v.heatCap - 3) out.push('Chief, vent the heat aft');
  if (finding(s) && !s.flags.reported && mode(s) !== 0) out.push('Send Fleet our report');
  if (!finding(s)) out.push('Marrow, what is the picture?');
  out.push('status');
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
      return { state: s, reports: [say('sensors', mode(s) === 0 ? 'areaDark' : 'scanArea', vars(s))] };
    case 'objectives':
      return { state: s, reports: [say('xo', 'objectivesReport')] };
    case 'options':
      return { state: s, reports: [say('xo', 'optionsReport', { options: suggestOptions(s).join('; ') || 'nothing more from the bridge' })] };
    case 'help':
      return { state: s, reports: [sys('help')] };
  }
}

export const hooks: ScenarioHooks = { scan: (s, t) => scan(s, t), communicate, improvise, query, bridge };
