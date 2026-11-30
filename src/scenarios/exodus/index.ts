/** Training Simulation 022: Exodus at Cinder Vale. */
import { exodusEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, SHIP_KEYS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { believedClose, running, settled, simulate, through, towKey } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { exodusDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0')] }),
  (s) => ({ state: s, reports: [say('comms', 'intro1')] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro2')] }),
  (s) => ({ state: s, reports: [say('engineering', 'intro3')] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4'), sys('introHint')] }),
];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') {
    const thru = SHIP_KEYS.filter((k) => k !== 'mossback' && through(s, k)).length;
    const run = SHIP_KEYS.filter((k) => k !== 'mossback' && running(s, k)).length;
    return ['Refugee convoy · Harbourmaster Abernethy', `${thru} through, ${run} running`];
  }
  if (id === 'cruiser') return ['Ore barge · Master Ilves', through(s, 'mossback') ? 'Through the point' : towKey(s) === 'mossback' ? 'In our tow' : running(s, 'mossback') ? 'Running for the point' : 'Turned back'];
  if (id === 'halcyon') {
    const tk = towKey(s);
    return [tk ? `Towing the ${tk === 'mossback' ? 'Mossback' : 'ship'}` : 'Escorting', `Point closes in ${Math.max(0, believedClose(s) - s.turn)} min`];
  }
  return [];
}

export const exodusScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: exodusDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: exodusEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Harbourmaster Abernethy, an older, steady Scottish woman's voice; Master
  // Ilves of the Mossback, a low, slow Nordic-English woman's voice; the other masters spread across
  // accents and pitches so no two adjacent ships sound alike, and none like a Halcyon officer.
  voices: () => ({
    abernethy: { gender: 'female', locales: ['en-GB', 'en-IE'], pitch: 0.92, rate: 0.95, candidates: ['Fiona', 'Moira', 'Microsoft Hazel'], label: 'Harbourmaster Abernethy' },
    ilves: { gender: 'female', locales: ['en-ZA', 'en-AU', 'en-GB'], pitch: 0.8, rate: 0.9, candidates: ['Tessa', 'Karen', 'Microsoft Libby'], label: 'Master Ilves' },
    pryce: { gender: 'male', locales: ['en-GB'], pitch: 1.0, rate: 1.05, candidates: ['Arthur', 'Microsoft George'], label: 'Master Pryce' },
    holm: { gender: 'female', locales: ['en-IE', 'en-GB'], pitch: 1.1, rate: 1.05, candidates: ['Moira', 'Microsoft Emily'], label: 'Master Holm' },
    tremaine: { gender: 'male', locales: ['en-US', 'en-CA'], pitch: 1.08, rate: 1.12, candidates: ['Aaron', 'Microsoft Guy', 'Tom'], label: 'Master Tremaine' },
    lindsay: { gender: 'female', locales: ['en-AU', 'en-NZ'], pitch: 1.05, rate: 1.0, candidates: ['Karen', 'Catherine'], label: 'Master Lindsay' },
    doyle: { gender: 'male', locales: ['en-IE', 'en-GB'], pitch: 0.95, rate: 1.0, candidates: ['Microsoft Sean', 'Daniel'], label: 'Master Doyle' },
    sandvik: { gender: 'female', locales: ['en-GB', 'en-ZA'], pitch: 1.15, rate: 1.1, candidates: ['Serena', 'Kate'], label: 'Master Sandvik' },
    merriman: { gender: 'male', locales: ['en-GB', 'en-AU'], pitch: 0.82, rate: 0.92, candidates: ['Oliver', 'Lee', 'Microsoft Ryan'], label: 'Master Merriman' },
    arkwright: { gender: 'female', locales: ['en-US', 'en-CA'], pitch: 0.95, rate: 1.02, candidates: ['Allison', 'Microsoft Aria', 'Ava'], label: 'Master Arkwright' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) return ch.party === 'cruiser' ? ['We will take you in tow.', 'How many are aboard?', 'Close the channel.'] : ['Hold formation; one ship at a time.', 'Not every ship may make it, and I will not lie to you.', 'Close the channel.'];
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
