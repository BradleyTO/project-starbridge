/** Training Simulation 024: Honour Bound. */
import { honourEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { HS, hs, minutesToMark, minutesToRun, settled, simulate, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { honourDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('helm', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

const HALCYON_STATE = ['On the line', 'Off the line', 'Turned to starboard', 'Stopped'];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') {
    if (s.ships.kestrel.destroyed) return ['Saradai clan courser', 'Lost'];
    return ['Saradai clan courser · Capt. Idaro', s.flags.running ? 'Running the lane' : 'At the far end of the lane'];
  }
  if (id === 'cruiser') return ['Saradai witness transport · Arbiter Hythe', 'Witnessing'];
  if (id === 'halcyon') return [s.flags.running ? (HALCYON_STATE[hs(s)] ?? HALCYON_STATE[HS.line]) : 'At our end of the lane', s.flags.running ? `Witness mark in ${minutesToMark(s)} min` : `Run begins in ${minutesToRun(s)} min`];
  return [];
}

export const honourScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: honourDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: honourEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Captain Emrys Idaro, a hard, quick, low man's voice, Australian or New
  // Zealand English where the device has one; Arbiter Maelis Hythe, an older woman's measured, slow
  // voice, Indian or South African English. Neither may sound like a Halcyon officer, and they must
  // not sound like each other.
  voices: () => ({
    idaro: { gender: 'male', locales: ['en-AU', 'en-NZ', 'en-IE'], pitch: 0.82, rate: 1.1, candidates: ['Lee', 'Microsoft James', 'Gordon'], label: 'Captain Idaro' },
    hythe: { gender: 'female', locales: ['en-IN', 'en-ZA', 'en-GB'], pitch: 0.92, rate: 0.86, candidates: ['Veena', 'Microsoft Heera', 'Moira'], label: 'Arbiter Hythe' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (s.flags.heTurned) return ['You ran the lane with courage, Captain; there is no shame in it.', 'Close the channel.'];
      return ch.party === 'cruiser' ? ['What does the custom ask of a ship at the mark?', 'What did our ship do to offend?', 'Close the channel.'] : ['What did we do to offend you?', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
