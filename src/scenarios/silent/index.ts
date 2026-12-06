/** Training Simulation 026: Silent Running. */
import { silentEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { detected, mode, settled, simulate, station, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { silentDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('tactical', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('engineering', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

const MODE = ['Dark', 'Running quiet', 'Normal running'];
const STATION_TXT = ['Well back from the line', 'At the edge of the line', 'Across the line'];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') return ['ISA listening post · Commander Solberg', s.flags.reported ? 'Report received' : 'Awaiting report'];
  if (id === 'cruiser') {
    if (s.ships.cruiser.destroyed) return ['Directorate picket frigate', 'Lost'];
    return ['Directorate picket frigate · Captain Reuter', detected(s) ? 'Has found the Halcyon' : 'Sweeping the line'];
  }
  if (id === 'halcyon') return [`${MODE[mode(s)]} · ${STATION_TXT[station(s)]}`, settled(s) ? 'Watch over' : `Heat ${s.counters.heat ?? 0}/${vars(s).heatCap}`];
  return [];
}

export const silentScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: silentDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: silentEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Commander Ingrid Solberg, a low, dry, unhurried woman's voice, Scandinavian-
  // accented or Irish English, heard over a tight beam; Captain Annika Reuter, a brisk, clipped, higher
  // woman's voice, Australian or New Zealand English. Neither may sound like a Halcyon officer, and they
  // must not sound like each other.
  voices: () => ({
    solberg: { gender: 'female', locales: ['en-IE', 'en-GB'], pitch: 0.86, rate: 0.9, candidates: ['Moira', 'Microsoft Emily', 'Serena'], label: 'Commander Solberg' },
    reuter: { gender: 'female', locales: ['en-AU', 'en-NZ'], pitch: 1.1, rate: 1.08, candidates: ['Karen', 'Microsoft Natasha', 'Catherine'], label: 'Captain Reuter' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (ch.party === 'cruiser') return ['This is the ISV Halcyon.', 'We would like to observe your exercise.', 'Close the channel.'];
      return ['We need more time.', 'What does Fleet need from us?', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
