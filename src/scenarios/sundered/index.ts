/** Training Simulation 023: Wake of the Sundered. */
import { sunderedEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario, sun } from './setup';
import { hooks, suggestOptions } from './hooks';
import { alongside, coupled, minutesLeft, running, settled, simulate, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { sunderedDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('engineering', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') {
    if (s.ships.kestrel.destroyed) return ['Directorate heavy frigate', 'Lost'];
    return ['Directorate heavy frigate · autopilot', running(s) ? (s.flags.codesActive ? 'Drive running · shields down' : 'Drive running · shields up') : 'Drive dead'];
  }
  if (id === 'cruiser') {
    const v = sun(s);
    return ['Directorate tender · Cdr. Achterberg', s.flags.tenderHere ? 'On scene' : v.tenderAt > v.impactAt ? 'Too far to reach her in time' : `On scene in ${Math.max(0, v.tenderAt - s.turn)} min`];
  }
  if (id === 'halcyon') return [coupled(s) ? 'Coupled by tractor' : alongside(s) ? 'Alongside the Sundered Oath' : 'Standing off', running(s) ? `Impact in ${minutesLeft(s)} min` : 'Her drive is dead'];
  return [];
}

export const sunderedScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: sunderedDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: sunderedEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Engineer-Commander Achterberg, a crisp, precise, slightly low Northern
  // European woman's voice (South African or British English where the device has one); Stationmaster
  // Grange, a warm, slower North American man; Captain Ebner, a deep, tired older British or Irish man.
  // The autopilot is a label speaker and uses the generic voice. None of them may sound like a Halcyon officer.
  voices: () => ({
    achterberg: { gender: 'female', locales: ['en-ZA', 'en-GB', 'en-AU'], pitch: 0.88, rate: 1.02, candidates: ['Tessa', 'Serena', 'Microsoft Libby'], label: 'Commander Achterberg' },
    grange: { gender: 'male', locales: ['en-US', 'en-CA'], pitch: 1.02, rate: 0.92, candidates: ['Aaron', 'Microsoft Guy', 'Fred'], label: 'Stationmaster Grange' },
    ebner: { gender: 'male', locales: ['en-GB', 'en-IE'], pitch: 0.78, rate: 0.9, candidates: ['Arthur', 'Microsoft George', 'Daniel'], label: 'Captain Ebner' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) return ch.party === 'cruiser' ? ['We need her command codes.', 'Nothing of her drive will be taken; you have my word.', 'Close the channel.'] : ['Close the channel.', 'status'];
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
