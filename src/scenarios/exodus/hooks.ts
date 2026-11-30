/** Scans, one-shot comms, improvised orders, queries and bridge talk for Exodus at Cinder Vale. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows } from '../../engine/state';
import { act, ask, convoySweep, ilvesRespond, running, scanShip, settled, speakConvoy, towKey, vars } from './agents';

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  const r: Report[] = [];
  switch (target) {
    case 'cruiser':
      return { state: scanShip(s, 'mossback', r), reports: r };
    case 'halcyon':
      return { state: s, reports: [say('engineering', towKey(s) ? 'towStatus' : 'noTow', vars(s, towKey(s)))] };
    case 'kestrel':
    case 'compartment':
    case 'area':
      return { state: convoySweep(s, r), reports: r };
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: ilvesRespond(s, '', r), reports: r };
  return { state: speakConvoy(s, '', r), reports: r };
}

/** Improvised ideas: the captain's own words go to the scenario; the stock tricks get an honest answer. */
function improvise(s: WorldState, a: Extract<ProposedAction, { type: 'improvise' }>, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.method === 'other') return { state: act(s, a.description, r), reports: r };
  const key = a.method === 'shieldExtend' || a.method === 'tractorShield' ? 'impShield' : a.method === 'ejectCore' ? 'impEject' : 'impNotHere';
  return { state: s, reports: [say(key === 'impNotHere' ? 'xo' : 'engineering', key)] };
}

function bridge(s: WorldState, action: Extract<ProposedAction, { type: 'bridge' }>, _rng: Rng): Applied {
  if (action.op !== 'chat') return { state: s, reports: [say('xo', 'bridgeNotNow')] };
  const r: Report[] = [];
  return { state: ask(s, action.text ?? '', r), reports: r };
}

export function suggestOptions(s: WorldState): string[] {
  const out: string[] = [];
  if (s.outcome || settled(s)) return out;
  if (!knows(s, 'board')) out.push("Marrow, who can't make the point?");
  if (!s.flags.studying) out.push('Varga, study the jump point');
  if (!towKey(s) && running(s, 'mossback')) out.push('tow the Mossback');
  if (knows(s, 'board') && !s.flags.chainFormed) out.push('Marrow, form a tow chain');
  if (!s.flags.spokeConvoy) out.push('tell the convoy to hold formation');
  out.push('status');
  return [...new Set(out)].slice(0, 4);
}

function query(s: WorldState, topic: Extract<ProposedAction, { type: 'query' }>['topic']): Applied {
  switch (topic) {
    case 'why':
      return { state: s, reports: explainRefusal(s, undefined) };
    case 'status':
      return { state: s, reports: [say('xo', 'statusExodus', vars(s))] };
    case 'systems':
      return { state: s, reports: [say('engineering', towKey(s) ? 'towStatus' : 'noTow', vars(s, towKey(s)))] };
    case 'contacts': {
      const r: Report[] = [];
      return { state: convoySweep(s, r), reports: r };
    }
    case 'objectives':
      return { state: s, reports: [say('xo', 'objectivesReport')] };
    case 'options':
      return { state: s, reports: [say('xo', 'optionsReport', { options: suggestOptions(s).join('; ') || 'nothing more from the bridge' })] };
    case 'help':
      return { state: s, reports: [sys('help')] };
  }
}

export const hooks: ScenarioHooks = { scan: (s, t) => scan(s, t), communicate, improvise, query, bridge };
