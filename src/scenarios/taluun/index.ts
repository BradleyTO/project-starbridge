/** Training Simulation 028: First Light at Taluun. */
import { taluunEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, STAR, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { band, fixKnown, morale, settled, simulate, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { taluunDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('medical', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

const BAND_WORD: Record<string, string> = { steady: 'Crew steady', holding: 'Crew holding', strained: 'Crew strained', fraying: 'Crew fraying', breaking: 'Crew breaking' };

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') return ['ISA survey launch · Lt. Hartwell', s.flags.launchLost ? 'Out of contact' : s.flags.launchOut ? 'Out on her run' : 'Alongside'];
  if (id === 'cruiser') return ['ISA survey tender · Captain Quintero', s.flags.quinteroComing || (s.counters.arriveAt ?? 0) > 0 ? 'On her way' : s.flags.heronAnswered ? 'Answered the call' : 'Far off'];
  if (id === 'halcyon') return [`Holding beside ${STAR}`, settled(s) ? 'Over' : `${fixKnown(s) ? 'Position fixed' : 'Position unknown'} · ${BAND_WORD[band(morale(s))] ?? 'Crew holding'}`];
  return [];
}

export const taluunScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: taluunDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: taluunEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Lt. Saskia Hartwell, a bright, quick, mid-pitched woman's voice, Australian
  // English, over a launch's small transmitter; Captain Mateus Quintero, a calm, warm, measured man's
  // voice, Irish English, over a very long-range channel; Coxswain Halvard Ashdown, a low, slow, plain
  // man's voice with a Scottish lilt. None may sound like a Halcyon officer, nor like each other.
  voices: () => ({
    hartwell: { gender: 'female', locales: ['en-AU', 'en-NZ'], pitch: 1.1, rate: 1.06, candidates: ['Karen', 'Catherine', 'Microsoft Natasha'], label: 'Lt. Hartwell' },
    quintero: { gender: 'male', locales: ['en-IE', 'en-GB'], pitch: 0.96, rate: 0.94, candidates: ['Microsoft Connor', 'Oliver', 'Daniel'], label: 'Captain Quintero' },
    ashdown: { gender: 'male', locales: ['en-GB', 'en-IE'], pitch: 0.74, rate: 0.84, candidates: ['Microsoft Ryan', 'Arthur', 'Gordon'], label: 'Coxswain Ashdown' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (ch.party === 'cruiser') return ['Send our position to the Heron', 'Close the channel.'];
      return ['Go out to the line for a parallax baseline', 'Hold at the line', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
