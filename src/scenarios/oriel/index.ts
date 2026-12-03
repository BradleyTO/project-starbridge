/** Training Simulation 025: Shards of Oriel. */
import { orielEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { minutesToCrest, settled, simulate, teamIn, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { orielDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('tactical', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') return ['ISA survey lander · Dr. Prentice', teamIn(s) ? 'Dig team in the cavern' : 'Dig team at the lander'];
  if (id === 'cruiser') {
    if (s.ships.cruiser.destroyed) return ['Directorate science vessel', 'Lost'];
    return ['Directorate science vessel · Savant Falk, Major Steiner', s.flags.jointAgreed ? 'Joint expedition' : 'Above the far side'];
  }
  if (id === 'halcyon') return ['In orbit over Oriel', settled(s) ? 'Archive quiet' : `Archive waking · crest in ${minutesToCrest(s)} min (est.)`];
  return [];
}

export const orielScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: orielDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: orielEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Dr. Julian Prentice, an eager, quick, slightly high man's voice, British
  // English; Savant Margarethe Falk, a precise, cool woman's voice at a measured pace, South African or
  // Irish English; Major Joachim Steiner, a slow, very low man's voice, Australian or New Zealand English.
  // None may sound like a Halcyon officer, and they must not sound like each other.
  voices: () => ({
    prentice: { gender: 'male', locales: ['en-GB', 'en-IE'], pitch: 1.12, rate: 1.12, candidates: ['Daniel', 'Microsoft George', 'Oliver'], label: 'Dr. Prentice' },
    falk: { gender: 'female', locales: ['en-ZA', 'en-IE', 'en-IN'], pitch: 0.98, rate: 0.92, candidates: ['Tessa', 'Microsoft Leah', 'Moira'], label: 'Savant Falk' },
    steiner: { gender: 'male', locales: ['en-AU', 'en-NZ'], pitch: 0.74, rate: 0.84, candidates: ['Lee', 'Microsoft William', 'Gordon'], label: 'Major Steiner' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (ch.party === 'cruiser') return ['We share our readings with you.', 'Propose a joint expedition to Major Steiner.', 'Close the channel.'];
      return ['Do not cut a sample.', 'Place instruments on the shards.', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
