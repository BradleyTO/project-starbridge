/** Scans, one-shot comms, improvised orders, queries and bridge talk for Shards of Oriel. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows, revealFact } from '../../engine/state';
import { act, ask, falkRespond, finding, prenticeRespond, settled, teamIn, vars } from './agents';
import { orl } from './setup';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  switch (target) {
    case 'kestrel':
      return { state: s, reports: [say('sensors', teamIn(s) ? 'scanLanderIn' : 'scanLanderOut', vars(s))] };
    case 'cruiser': {
      // Rask reads the soldiers' kit: cutting gear and cradles, demolition charges, or sidearms and survey cases.
      s = revealFact(s, 'orders');
      return { state: s, reports: [say('tactical', `scanAxiom_${orl(s).orders}`, vars(s))] };
    }
    case 'halcyon':
      return { state: s, reports: [say('engineering', 'scanHalcyon', vars(s))] };
    case 'compartment':
    case 'area': {
      const r: Report[] = [];
      return { state: act(s, 'sensors: study the archive', r), reports: r };
    }
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: falkRespond(s, '', r), reports: r };
  if (a.target === 'kestrel') return { state: prenticeRespond(s, '', r), reports: r };
  return { state: s, reports: [say('comms', 'noSuchParty')] };
}

/** Improvised ideas: the captain's own words go to the scenario; the stock tricks get an honest answer. */
function improvise(s: WorldState, a: Extract<ProposedAction, { type: 'improvise' }>, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.method === 'other') return { state: act(s, a.description, r), reports: r };
  const key = a.method === 'sensorGhost' ? 'impGhost' : a.method === 'plasmaVent' ? 'impVent' : a.method === 'ejectCore' ? 'impEject' : 'impNotHere';
  return { state: s, reports: [say(key === 'impEject' ? 'engineering' : 'xo', key)] };
}

function bridge(s: WorldState, action: Extract<ProposedAction, { type: 'bridge' }>, _rng: Rng): Applied {
  if (action.op !== 'chat') return { state: s, reports: [say('xo', 'bridgeNotNow')] };
  const r: Report[] = [];
  return { state: ask(s, action.text ?? '', r), reports: r };
}

export function suggestOptions(s: WorldState): string[] {
  const out: string[] = [];
  if (s.outcome || settled(s)) return out;
  const v = orl(s);
  if (s.flags.recorded && !s.flags.sharedRecord) return ['Share the record with the Axiom', 'status'];
  if (!finding(s)) {
    if (!s.flags.studying) out.push('Varga, study the archive');
    if (!s.flags.e2 && !s.flags.instrumentsPending && teamIn(s) && !s.flags.evacOrdered) out.push('Tell the dig team to place instruments on the shards');
    if (!s.flags.heldSample && !s.flags.sampled && teamIn(s)) out.push('Tell the dig team not to cut a sample');
    if (!knows(s, 'orders') && !s.flags.intercepting) out.push("Szabo, listen to the Axiom's traffic");
    out.push('Varga, what is it?');
    return [...new Set(out)].slice(0, 4);
  }
  if (!s.flags.majorKnows && !s.flags.jointAgreed) out.push('Share our readings with Major Steiner');
  if (!s.flags.jointAgreed) out.push('Propose a joint expedition to Major Steiner');
  if (v.nature === 'engine' && teamIn(s) && !s.flags.evacOrdered) out.push('Order the dig team out of the cavern');
  if (v.nature === 'failing' && !s.flags.powerOrdered) out.push('Chief, feed power to the archive');
  if (v.nature === 'failing' && !s.flags.recording) out.push('Varga, record everything it sends');
  if (v.nature === 'library' && !s.flags.heldSample && !s.flags.sampled && teamIn(s)) out.push('Tell the dig team not to cut a sample');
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
