/** Scans, one-shot comms, improvised orders, queries and bridge talk for First Light at Taluun. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows } from '../../engine/state';
import { act, ashdownRespond, ask, callCanReach, quinteroRespond, fixKnown, hartwellRespond, morale, needMet, refKnown, settled, STEADY, vars } from './agents';
import { tv } from './setup';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  switch (target) {
    case 'kestrel':
      return { state: s, reports: [say('sensors', s.flags.launchOut ? 'scanLaunchOut' : 'scanLaunch', vars(s))] };
    case 'cruiser':
      return { state: s, reports: [say('sensors', s.flags.heronAnswered ? 'scanTender' : 'scanNoTender', vars(s))] };
    case 'halcyon':
      return { state: s, reports: [say('engineering', s.flags.coilBurned ? 'scanHalcyonCoil' : 'scanHalcyon', vars(s))] };
    case 'compartment':
    case 'area': {
      const r: Report[] = [];
      return { state: act(s, 'scan the sky', r), reports: r };
    }
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: quinteroRespond(s, '', r), reports: r };
  if (a.target === 'kestrel') return { state: hartwellRespond(s, '', r), reports: r };
  if (a.target === 'passenger') return { state: ashdownRespond(s, '', r), reports: r };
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
  const v = tv(s);
  if ((s.flags.petition && !s.flags.petitionClosed) || (s.flags.incident && !s.flags.incidentClosed)) out.push('Marrow, what do you recommend?');
  if (!knows(s, 'crewNeed')) out.push('Marrow, how is the crew?');
  else if (!needMet(s)) out.push(v.need === 'truth' ? 'Address the crew: we are lost, and here is what we are doing about it.' : v.need === 'purpose' ? 'Put the off-watch crew on the star survey' : 'Stand down the off-watch crew to rest');
  if (!knows(s, 'sky')) out.push('Varga, scan the sky');
  else if (!refKnown(s) && v.reference === 'carbon' && !s.flags.spectrumDone) out.push('Varga, take a spectrum of the red star');
  else if (!refKnown(s) && v.reference === 'pair') out.push('Adeyemi, what do you see?');
  else if (!refKnown(s) && !s.flags.launchOut) out.push('Send the Petrel out for a parallax baseline');
  if (refKnown(s) && !fixKnown(s) && !s.flags.plotting) out.push('Adeyemi, plot our position');
  if (!knows(s, 'drive') && !(s.counters.diagAt ?? 0)) out.push('Chief, diagnose the jump drive');
  if (fixKnown(s) && !s.flags.callSent && callCanReach(s)) out.push('Szabo, send a distress call with our position');
  if (fixKnown(s) && morale(s) >= STEADY && knows(s, 'drive') && (v.drive !== 'drift' || s.flags.hopDone) && !s.flags.coilBurned) out.push('Charge the jump drive');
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
      return { state: s, reports: [say('engineering', s.flags.coilBurned ? 'scanHalcyonCoil' : 'scanHalcyon', vars(s))] };
    case 'contacts':
      return { state: s, reports: [say('sensors', 'contactsReport', vars(s))] };
    case 'objectives':
      return { state: s, reports: [say('xo', 'objectivesReport')] };
    case 'options':
      return { state: s, reports: [say('xo', 'optionsReport', { options: suggestOptions(s).join('; ') || 'nothing more from the bridge' })] };
    case 'help':
      return { state: s, reports: [sys('help')] };
  }
}

export const hooks: ScenarioHooks = { scan: (s, t) => scan(s, t), communicate, improvise, query, bridge };
