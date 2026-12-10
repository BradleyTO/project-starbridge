/** Training Simulation 029: The Exchange at Neutral Point. */
import { neutralEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { handoverTurn, settled, simulate, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { neutralDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('medical', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') return ['Free station · Stationmaster Duquesne', settled(s) ? 'Over' : s.flags.handedOver ? 'Exchange under way' : `Walk at minute ${handoverTurn(s)}`];
  if (id === 'cruiser') return ['Directorate courier · Legate Vossberg', settled(s) ? 'Over' : s.flags.theirsDown ? 'Stood down' : 'Docked, far arm'];
  if (id === 'halcyon') return ['Docked at Neutral Point', settled(s) ? 'Over' : s.flags.oursDown ? 'Our side in order' : 'Lt. Albrecht in the brig'];
  return [];
}

export const neutralScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: neutralDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: neutralEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Legate Henrike Vossberg, a cool, low, deliberate woman's voice, South
  // African or New Zealand English, over a diplomatic channel; Stationmaster Matthias Duquesne, an older
  // man's deep, slow, dry voice, Australian English; Commander Aldous Whitcombe, a smooth, light,
  // quick man's voice, received-pronunciation English. None may sound like a Halcyon officer, nor like
  // each other.
  voices: () => ({
    vossberg: { gender: 'female', locales: ['en-ZA', 'en-NZ'], pitch: 0.86, rate: 0.9, candidates: ['Microsoft Leah', 'Microsoft Molly', 'Tessa'], label: 'Legate Vossberg' },
    duquesne: { gender: 'male', locales: ['en-AU', 'en-NZ'], pitch: 0.72, rate: 0.84, candidates: ['Lee', 'Microsoft William', 'Microsoft Mitchell'], label: 'Stationmaster Duquesne' },
    whitcombe: { gender: 'male', locales: ['en-GB', 'en-IE'], pitch: 1.06, rate: 1.04, candidates: ['Oliver', 'Microsoft Thomas', 'Google UK English Male'], label: 'Commander Whitcombe' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (ch.party === 'cruiser') return ['Propose that both sides stand down whatever they brought', 'Offer to beam the prisoners across instead', 'Ask to let our doctor see our people', 'Close the channel.'];
      if (ch.party === 'passenger') return ['What have you done to the prisoner?', 'Who approved it?', 'Close the channel.'];
      return ['Ask him to inspect both sides before the walk', 'Ask him to delay the walk', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
