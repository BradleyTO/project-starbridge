/** Scans, one-shot comms, improvised orders, queries and bridge talk for Wake of the Sundered. */
import { explainRefusal } from '../../engine/roe';
import type { ProposedAction } from '../../engine/schema';
import type { Applied, ScenarioHooks } from '../../engine/reduce';
import type { Report } from '../../engine/report';
import { say, sys } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import { knows, revealFact, setFlag } from '../../engine/state';
import { achterbergRespond, act, alongside, ask, autopilotRespond, coupled, ebnerOnHalcyon, gunsLive, running, settled, vars } from './agents';
import { sun } from './setup';

function scanOath(s: WorldState, r: Report[]): WorldState {
  if (s.ships.kestrel.destroyed) {
    r.push(say('sensors', 'oathGoneScan'));
    return s;
  }
  s = revealFact(s, 'guard');
  const boosted = s.ships.halcyon.systems.sensors.power >= 125;
  r.push(say('sensors', 'scanOath', vars(s)));
  r.push(say('tactical', gunsLive(s) ? `guard_${sun(s).guard}` : 'guardStood'));
  if ((alongside(s) || boosted) && running(s)) {
    if (!knows(s, 'drive')) {
      s = revealFact(s, 'drive');
      if (!s.flags.actedOnDrive) s = setFlag(s, 'readFirst');
    }
    r.push(say('engineering', `readings_${sun(s).drive}`, vars(s)));
  } else if (running(s)) r.push(say('sensors', 'scanNeedClose'));
  return s;
}

function scan(s: WorldState, target: 'kestrel' | 'cruiser' | 'compartment' | 'area' | 'halcyon'): Applied {
  const r: Report[] = [];
  switch (target) {
    case 'kestrel':
    case 'compartment':
      return { state: scanOath(s, r), reports: r };
    case 'cruiser':
      return { state: s, reports: [say('sensors', sun(s).tenderAt > sun(s).impactAt ? 'scanTenderFar' : 'scanTender', vars(s))] };
    case 'halcyon':
      return { state: s, reports: [say('engineering', 'halcyonReport', vars(s))] };
    case 'area':
      return { state: revealFact(s, 'line'), reports: [say('sensors', 'scanArea', vars(s))] };
  }
}

type Comm = Extract<ProposedAction, { type: 'communicate' }>;

function communicate(s: WorldState, a: Comm, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.target === 'cruiser') return { state: achterbergRespond(s, '', r), reports: r };
  return { state: autopilotRespond(s, r), reports: r };
}

/** Improvised ideas: the captain's own words go to the scenario; the stock tricks get an honest answer. */
function improvise(s: WorldState, a: Extract<ProposedAction, { type: 'improvise' }>, _rng: Rng): Applied {
  const r: Report[] = [];
  if (a.method === 'other') return { state: act(s, a.description, r), reports: r };
  if (a.method === 'tractorShield' || a.method === 'shieldExtend') return { state: act(s, 'shield the tractor beam', r), reports: r };
  if (a.method === 'ejectCore') return { state: act(s, 'beam her core out into clear space', r), reports: r };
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
  if (!s.flags.warned) out.push('warn Ambry Station');
  if (!knows(s, 'guard')) out.push('scan the Sundered Oath');
  if (!alongside(s) && (s.counters.near ?? 0) === 0) out.push('bring us alongside her');
  if (alongside(s) && !knows(s, 'drive')) out.push('Chief, get me readings on her drive');
  if (knows(s, 'drive') && !coupled(s) && alongside(s)) out.push('lock a tractor on her');
  if (coupled(s) && running(s) && !(s.counters.bleedNeed ?? 0)) out.push('Chief, what do you recommend?');
  if (!s.flags.codesAsked) out.push('hail the Gilded Vow');
  if (ebnerOnHalcyon(s) && s.flags.examined && !s.flags.reviving && s.characters.ebner.status !== 'active') out.push('Doctor, revive Captain Ebner');
  out.push('status');
  return [...new Set(out)].slice(0, 4);
}

function query(s: WorldState, topic: Extract<ProposedAction, { type: 'query' }>['topic']): Applied {
  switch (topic) {
    case 'why':
      return { state: s, reports: explainRefusal(s, undefined) };
    case 'status':
      return { state: s, reports: [say('xo', 'statusSundered', vars(s))] };
    case 'systems':
      return { state: s, reports: [say('engineering', 'halcyonReport', vars(s))] };
    case 'contacts': {
      const r: Report[] = [];
      return { state: scanOath(s, r), reports: r };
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
