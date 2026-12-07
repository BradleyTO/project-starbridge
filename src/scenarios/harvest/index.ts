/** Training Simulation 027: Red Harvest. */
import { harvestEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { settled, simulate, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { harvestDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('medical', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

const THIRDS = ['Full holds', 'A third unloaded', 'Two thirds unloaded', 'Holds empty'];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') return ['ISA grain freighter · Provost Thackeray', settled(s) ? 'Settled' : `${THIRDS[s.counters.unloaded ?? 0] ?? 'Holds empty'}${s.flags.provostPaused || s.flags.shareAgreed ? ' · unloading held' : ''}`];
  if (id === 'cruiser') return ['ISA Fleet Logistics · Commander Ingleby', s.flags.directive && !s.flags.directiveWithdrawn ? 'Directive issued' : s.flags.fleetAmended ? 'Order amended' : 'Order stands'];
  if (id === 'halcyon') return ['In orbit beside the Gleaner', settled(s) ? 'Over' : `Gleaner sails by minute ${vars(s).departBy}`];
  return [];
}

export const harvestScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: harvestDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: harvestEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Provost Agnes Thackeray, a low, weary, steady woman's voice, Irish or
  // Scottish English; Commander Ruth Ingleby, a brisk, clipped, higher woman's voice, South African or
  // Indian English, over a long-range channel; Master Gideon Frome, an older man's slow, gravelly
  // voice, northern English or Welsh. None may sound like a Halcyon officer, nor like each other.
  voices: () => ({
    thackeray: { gender: 'female', locales: ['en-IE', 'en-GB'], pitch: 0.84, rate: 0.88, candidates: ['Moira', 'Microsoft Emily', 'Fiona'], label: 'Provost Thackeray' },
    ingleby: { gender: 'female', locales: ['en-ZA', 'en-IN'], pitch: 1.12, rate: 1.1, candidates: ['Tessa', 'Veena', 'Microsoft Leah'], label: 'Commander Ingleby' },
    frome: { gender: 'male', locales: ['en-GB', 'en-AU'], pitch: 0.78, rate: 0.85, candidates: ['Daniel', 'Microsoft George', 'Arthur'], label: 'Master Frome' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (ch.party === 'cruiser') return ["Report Durren's condition to Fleet", 'Ask Fleet about the other colonies', 'Close the channel.'];
      if (ch.party === 'passenger') return ['Ask Master Frome about the other colonies', 'Close the channel.'];
      return ['The ISA made an error, and we are sorry.', 'No one will be hurt.', 'Will you share your clinic records?', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
