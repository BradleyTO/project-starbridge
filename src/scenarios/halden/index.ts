/** Training Simulation 030: Last Watch at Halden Gate. */
import { haldenEvaluation } from './evaluation';
import type { ScenarioModule } from '../../engine/scenario';
import type { ShipId, WorldState } from '../../engine/types';
import { narrate, say, sys } from '../../engine/report';
import { openChannel } from '../../engine/comms';
import { SCENARIO_ID, SCENARIO_TITLE, ROLE_HOLDERS, createScenario } from './setup';
import { hooks, suggestOptions } from './hooks';
import { lanesDone, lineDone, settled, simulate, stationDone, vars } from './agents';
import { computeObjectives, detectOutcome } from './outcome';
import { templates } from './templates';
import { haldenDialogue } from './dialogue';

const intro: ScenarioModule['intro'] = [
  (s) => ({ state: s, reports: [narrate('intro0', vars(s))] }),
  (s) => ({ state: s, reports: [say('sensors', 'intro1', vars(s))] }),
  (s) => ({ state: s, reports: [say('comms', 'intro2', vars(s))] }),
  (s) => ({ state: s, reports: [say('medical', 'intro3', vars(s))] }),
  (s) => ({ state: s, reports: [say('xo', 'intro4', vars(s)), sys('introHint')] }),
];

function contactDetails(s: WorldState, id: ShipId): string[] {
  if (id === 'kestrel') return ['ISA traffic station · Controller Brodersen', settled(s) ? 'Over' : s.flags.evacuated ? 'Evacuated' : stationDone(s) ? 'Fire out' : 'On fire'];
  if (id === 'cruiser') return ['Directorate border cutter · Commander Saalfeld', settled(s) ? 'Over' : lineDone(s) ? 'Keeping her side' : 'Watching the line'];
  if (id === 'halcyon') return ['On watch at the gate', settled(s) ? 'Over' : lanesDone(s) ? 'Lanes clear' : 'Lanes uncontrolled'];
  return [];
}

export const haldenScenario: ScenarioModule = {
  id: SCENARIO_ID,
  title: SCENARIO_TITLE,
  create: createScenario,
  intro,
  hooks: { ...hooks, dialogue: haldenDialogue },
  simulate,
  objectives: computeObjectives,
  evaluation: haldenEvaluation,
  detectOutcome,
  templates,
  roleHolders: ROLE_HOLDERS,
  // Voice hints (guide §6a): Controller Elspeth Brodersen, a brisk, clear, mid-pitched woman's voice,
  // Danish or Irish English, over a station channel with alarms behind it; Commander Jurek Saalfeld, a
  // low, measured man's voice, German or Austrian English, over a border channel; Master Agathe
  // Lindqvist, an older woman's gruff, slow voice, New Zealand or Australian English. None may sound like
  // a Halcyon officer, nor like each other.
  voices: () => ({
    brodersen: { gender: 'female', locales: ['da-DK', 'en-IE', 'en-GB'], pitch: 1.04, rate: 1.06, candidates: ['Sara', 'Microsoft Christel', 'Moira'], label: 'Controller Brodersen' },
    saalfeld: { gender: 'male', locales: ['de-AT', 'de-DE', 'en-GB'], pitch: 0.76, rate: 0.86, candidates: ['Microsoft Michael', 'Markus', 'Microsoft Stefan'], label: 'Commander Saalfeld' },
    lindqvist: { gender: 'female', locales: ['en-NZ', 'en-AU'], pitch: 0.84, rate: 0.8, candidates: ['Microsoft Molly', 'Karen', 'Microsoft Natasha'], label: 'Master Lindqvist' },
  }),
  suggestions: (s) => {
    const ch = openChannel(s);
    if (ch && !s.outcome && !settled(s)) {
      if (ch.party === 'cruiser') return ['Tell him the truth: a fire on the station, nothing more', 'Ask him to hold the traffic on his side', 'Close the channel.'];
      if (ch.party === 'passenger') return ['Go through first', 'Hold your position', 'Close the channel.'];
      return ['Your people need to clear the power section', 'You should get your people off the station', 'Close the channel.'];
    }
    return suggestOptions(s);
  },
  contactDetails,
};

export { SCENARIO_TITLE };
