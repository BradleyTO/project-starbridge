/** Scans, one-shot comms, improvised orders, queries and bridge talk for Red Harvest. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows } from '../../engine/state';
import { act, ask, inglebyRespond, keyMet, needKnown, provostRespond, settled, vars } from './agents';
import { hv } from './setup';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  switch (target) {
    case 'kestrel':
      return { state: s, reports: [say('sensors', 'scanGleaner', vars(s))] };
    case 'cruiser':
      return { state: s, reports: [say('sensors', 'scanDepot', vars(s))] };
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
  if (a.target === 'cruiser') return { state: inglebyRespond(s, '', r), reports: r };
  if (a.target === 'kestrel') return { state: provostRespond(s, a.intent === 'reassure' ? 'no one will be hurt' : '', r), reports: r };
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
  const v = hv(s);
  if (s.flags.directive && !s.flags.directiveAnswered && !s.flags.directiveWithdrawn) out.push('Marrow, what do you recommend?');
  if (!needKnown(s) && !s.flags.medicalSent && !(s.counters.recordsAt ?? 0)) out.push('Send a medical team to the Gleaner');
  if (!knows(s, 'diversion') && !(s.counters.traceAt ?? 0)) out.push('Szabo, trace the relief shipment');
  if (!s.flags.spokeProvost) out.push('Hail the Gleaner');
  else if (!keyMet(s)) out.push('Marrow, what does the Provost need?');
  if (knows(s, 'diversion') && v.diversion === 'recoverable' && !s.flags.fleetRerouted) out.push('Ask Fleet to reroute the relief barge to Durren');
  if (needKnown(s) && !s.flags.reportedFleet) out.push("Report Durren's condition to Fleet");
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
