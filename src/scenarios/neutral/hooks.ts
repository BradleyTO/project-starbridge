/** Scans, one-shot comms, improvised orders, queries and bridge talk for The Exchange at Neutral Point. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows } from '../../engine/state';
import { act, ask, legateRespond, duquesneRespond, oursActive, settled, theirsActive, vars, whitRespond } from './agents';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  switch (target) {
    case 'kestrel':
      return { state: s, reports: [say('sensors', 'scanStation', vars(s))] };
    case 'cruiser':
      return { state: s, reports: [say('sensors', 'scanCourier', vars(s))] };
    case 'halcyon':
      return { state: s, reports: [say('engineering', 'scanHalcyon', vars(s))] };
    case 'compartment':
    case 'area':
      return { state: s, reports: [say('sensors', 'scanArea', vars(s))] };
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: legateRespond(s, '', r), reports: r };
  if (a.target === 'kestrel') return { state: duquesneRespond(s, '', r), reports: r };
  if (a.target === 'passenger') return { state: whitRespond(s, '', r), reports: r };
  return { state: s, reports: [say('comms', 'noSuchParty')] };
}

/** Improvised ideas: the captain's own words go to the scenario; the stock tricks get an honest answer. */
function improvise(s: WorldState, a: Extract<ProposedAction, { type: 'improvise' }>, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.method === 'other') return { state: act(s, a.description, r), reports: r };
  return { state: s, reports: [say('xo', 'impNotHere')] };
}

function bridge(s: WorldState, action: Extract<ProposedAction, { type: 'bridge' }>, _rng: Rng): Applied {
  if (action.op !== 'chat') return { state: s, reports: [say('xo', 'bridgeNotNow')] };
  const r: Report[] = [];
  return { state: ask(s, action.text ?? '', r), reports: r };
}

export function suggestOptions(s: WorldState): string[] {
  const out: string[] = [];
  if (s.outcome || settled(s)) return out;
  const c = (k: string) => s.counters[k] ?? 0;
  if (!knows(s, 'isaTrick') && !s.flags.oursDown) {
    out.push('Ask Commander Whitcombe what he has done');
    if (!s.flags.searched && !c('searchAt')) out.push("Rask, search Albrecht's effects");
    else if (!s.flags.examined && !c('examAt')) out.push('Doctor, examine the prisoner');
  } else if (oursActive(s) && !s.flags.cureStarted) out.push("Stand down Whitcombe's operation");
  if (!knows(s, 'dirTrick') && theirsActive(s) && !c('decodeAt')) out.push("Szabo, listen to the courier's traffic");
  if (!s.flags.spokeLegate) out.push('Hail the Plainchant');
  if (!s.flags.verifyCross) out.push('Doctor, meet our people at the crossing');
  out.push('Marrow, what do you think?');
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
