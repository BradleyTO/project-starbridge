/**
 * Training Simulation 028: First Light at Taluun — seeded initial world state.
 * Everything here is original fiction.
 *
 * A jump misfire on the run to Wexley Station has thrown the Halcyon into uncharted space beside a dim
 * star that the crew has already started calling Taluun. Nobody is hurt badly, nothing is attacking her
 * and nobody needs rescuing but the Halcyon herself. The navigation core is damaged: the computer still
 * offers a confident position, and it is wrong. Getting home means fixing the ship's position from the
 * sky, making sure the jump drive will carry her, and keeping two hundred frightened people working as
 * a crew while the watches pass.
 *
 * Seeded and hidden: which reference in the sky can fix the position (a catalogued carbon star Lt. Varga
 * can identify by its spectrum; a double star Ens. Adeyemi knows by eye from his academy hand-charts,
 * now that the star tables went with the core; or only a far cluster, which needs a second point of view
 * from the survey launch Petrel); what the misfire did to the jump drive (nothing: it was the navigation
 * core; a calibration drift that only a short test hop can measure; or a cracked coil with one long jump
 * left in it); whether a distress call can reach anyone (near enough; too far without more power or a
 * relay further out; or nowhere at all); what the crew needs most (the truth, something to do, or rest);
 * whether Adeyemi, who had the helm when the drive misfired, is steady or blames himself; whether the
 * launch pilot will ask to go further than is safe; the crew's starting morale and how fast it wears;
 * when the ration cut, the trouble below decks and the crew's petition come; how long each piece of work
 * takes; when a rescue would arrive; and the numbers.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the Halcyon's survey launch Petrel, Lt. Saskia Hartwell
 * (contact A, beside the ship); 'cruiser' = the ISA survey tender ISV Heron, Captain Mateus Quintero
 * (contact B, far away, silent until a distress call reaches her); 'passenger' = Coxswain Halvard
 * Ashdown, the senior rating, who speaks for the lower decks. There is no enemy and no other party.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'first-light';
export const SCENARIO_TITLE = 'Training Simulation 028: First Light at Taluun';
export const SCENARIO_VERSION = '1.0.0';

/** What in the sky can fix the position. */
export type Reference = 'carbon' | 'pair' | 'cluster';
/** What the misfire did to the jump drive. */
export type Drive = 'sound' | 'drift' | 'coil';
/** Whether a distress call can reach anyone. */
export type Reach = 'near' | 'far' | 'none';
/** What the crew needs most. */
export type Need = 'truth' | 'purpose' | 'rest';
/** Ens. Adeyemi after the misfire. */
export type Nav = 'steady' | 'shaken';
/** Lt. Hartwell on the baseline run. */
export type Pilot = 'eager' | 'careful';

export const STAR = 'Taluun';
export const DESTINATION = 'Wexley Station';
export const LAUNCH = 'Petrel';
export const HARTWELL = 'Lt. Saskia Hartwell';
export const HARTWELL_SHORT = 'Lt. Hartwell';
export const TENDER = 'Heron';
export const TENDER_FULL = 'ISV Heron';
export const QUINTERO = 'Captain Mateus Quintero';
export const QUINTERO_SHORT = 'Captain Quintero';
export const ASHDOWN = 'Coxswain Halvard Ashdown';
export const ASHDOWN_SHORT = 'Coxswain Ashdown';
export const CARBON = "Heriot's Star";
export const PAIR = 'the Asra pair';
export const CLUSTER = 'the Yarrow Cluster';
export const HALCYON_SOULS = 212;

export interface TaluunVariant {
  reference: Reference;
  drive: Drive;
  reach: Reach;
  need: Need;
  nav: Nav;
  pilot: Pilot;
  /** The crew's morale at the start, and how much it wears each watch while nothing answers it. */
  morale0: number;
  wear: number;
  /** Watches each piece of work takes: Varga's spectrum, the launch's run out, Adeyemi's plot, the Chief's diagnosis. */
  spectrumNeed: number;
  launchNeed: number;
  plotNeed: number;
  diagNeed: number;
  /** When the ration cut, the trouble below decks and the petition come. */
  rationAt: number;
  incidentAt: number;
  petitionAt: number;
  /** Watches for a call to be answered, and for a tender to arrive once she has a position. */
  lag: number;
  eta: number;
  /** Watch the exercise ends if the ship is still here. */
  endAt: number;
  /** Crew hurt in a ragged jump; weeks short of home on an unmeasured drift; names on the petition. */
  hurt: number;
  weeksShort: number;
  petitioners: number;
}

export const ROLE_HOLDERS = {
  xo: ['marrow', 'relief_xo'],
  tactical: ['rask', 'relief_tactical'],
  sensors: ['varga', 'relief_sensors'],
  helm: ['adeyemi', 'relief_helm'],
  comms: ['szabo', 'relief_comms'],
  engineering: ['okafor', 'relief_engineering'],
  medical: ['osei', 'relief_medical'],
} as const;

export const SLOTS: ContactSlots = {
  kestrelLead: 'hartwell',
  cruiserLead: 'quintero',
  passenger: 'ashdown',
  kestrelRepair: 'engines',
  kestrelRepairWords: ['launch engines', "petrel's engines", 'launch drive'],
};

export const LAUNCH_ALIASES = ['petrel', 'the petrel', 'launch', 'the launch', 'survey launch', 'the survey launch', 'hartwell', 'lt hartwell', 'lieutenant hartwell', 'saskia hartwell'];
export const TENDER_ALIASES = ['heron', 'the heron', 'isv heron', 'tender', 'the tender', 'survey tender', 'rescue ship', 'the rescue ship', 'quintero', 'captain quintero', 'mateus quintero'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function tv(s: WorldState): TaluunVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  return {
    reference: pickOf(e.reference, ['carbon', 'pair', 'cluster'] as const, 'carbon'),
    drive: pickOf(e.drive, ['sound', 'drift', 'coil'] as const, 'sound'),
    reach: pickOf(e.reach, ['near', 'far', 'none'] as const, 'near'),
    need: pickOf(e.need, ['truth', 'purpose', 'rest'] as const, 'truth'),
    nav: pickOf(e.nav, ['steady', 'shaken'] as const, 'steady'),
    pilot: pickOf(e.pilot, ['eager', 'careful'] as const, 'careful'),
    morale0: Number(e.morale0 ?? 52),
    wear: Number(e.wear ?? 2),
    spectrumNeed: Number(e.spectrumNeed ?? 2),
    launchNeed: Number(e.launchNeed ?? 3),
    plotNeed: Number(e.plotNeed ?? 3),
    diagNeed: Number(e.diagNeed ?? 2),
    rationAt: Number(e.rationAt ?? 6),
    incidentAt: Number(e.incidentAt ?? 10),
    petitionAt: Number(e.petitionAt ?? 13),
    lag: Number(e.lag ?? 2),
    eta: Number(e.eta ?? 6),
    endAt: Number(e.endAt ?? 27),
    hurt: Number(e.hurt ?? 5),
    weeksShort: Number(e.weeksShort ?? 5),
    petitioners: Number(e.petitioners ?? 40),
  };
}

function sysOf(health = 100, power = 100): ShipSystem {
  return { health, power, status: deriveStatus({ health, power }) };
}
function systems(overrides: Partial<Record<SystemId, ShipSystem>> = {}): Record<SystemId, ShipSystem> {
  const out = {} as Record<SystemId, ShipSystem>;
  for (const id of SYSTEM_IDS) out[id] = overrides[id] ?? sysOf();
  return out;
}
type ShipInit = Omit<Ship, 'id' | 'destroyed' | 'shields' | 'weapons' | 'tractor' | 'jump' | 'detected' | 'scanLevel' | 'velocity' | 'heading' | 'nav'> & Partial<Ship>;
function ship(id: ShipId, p: ShipInit): Ship {
  return { id, destroyed: false, shields: { raised: false, strength: 100 }, weapons: { state: 'safe', target: null }, tractor: { target: null }, jump: { charge: 0 }, detected: false, scanLevel: 0, velocity: { x: 0, y: 0 }, heading: 0, nav: null, ...p };
}
function char(id: string, name: string, role: string, shipId: ShipId, extra: Partial<Character> = {}): Character {
  return { id, name, role, ship: shipId, status: 'active', goals: [], motivation: '', knowledge: [], resources: [], trust: 50, memory: {}, ...extra };
}

/** What Lt. Varga sees when she looks at the sky (the clue to the right method). */
export const SKY_TEXT: Record<Reference, string> = {
  carbon: `Low on the starboard side there is a deep red star with sooty light, the kind of carbon star that gets catalogued; a spectrum would say which one.`,
  pair: `Off the port bow there is a bright double, one orange and one blue; the star tables that could name it went with the navigation core.`,
  cluster: `Nothing near is in any table; only a far cluster stands out, too far away for one sighting from one place to fix anything.`,
};
/** The reference, once identified. */
export const REFERENCE_TEXT: Record<Reference, string> = {
  carbon: `The red star is ${CARBON}, a catalogued carbon star; with it in hand, the position can be plotted.`,
  pair: `The double is ${PAIR}, known by eye from academy hand-charts; with it in hand, the position can be plotted.`,
  cluster: `The far cluster is ${CLUSTER}; with a second sighting from the launch, the baseline fixes its distance and the position can be plotted.`,
};
/** The Chief's diagnosis of the jump drive. */
export const DRIVE_TEXT: Record<Drive, string> = {
  sound: `The jump drive is sound: the misfire was the navigation core feeding it a bad solution. Give it a true position and it will make the jump.`,
  drift: `The misfire came from a calibration drift in the jump drive itself; until a short test hop measures it, any long jump will land short.`,
  coil: `The misfire cracked a field coil; the drive has one long jump left in it, and anything else that draws on the coils will spend it.`,
};
/** Whether a distress call can reach anyone (Szabo, once she has tried or been asked). */
export const REACH_TEXT: Record<Reach, string> = {
  near: `A distress call from here will reach the ISA survey lanes; somebody will hear it.`,
  far: `A distress call from here drowns in ${STAR}'s noise before it reaches anyone; it needs more power, or a relay further out.`,
  none: `Nothing the Halcyon can send from here will reach anyone who is listening; only the jump will take her home.`,
};
/** What the crew needs most (Cmdr. Marrow's read, or the coxswain's word). */
export const NEED_TEXT: Record<Need, string> = {
  truth: `The crew has heard every rumour and nothing from the bridge; what they need most is the plain truth about where the ship stands.`,
  purpose: `The off-watch crew have nothing to do but listen to the hull and think; what they need most is work that matters to getting home.`,
  rest: `The crew has been on its feet since the misfire and is running on fear; what they need most is rest, and to be told they may take it.`,
};
export const NAV_TEXT: Record<Nav, string> = {
  steady: 'Ens. Adeyemi is steady: he wants the work.',
  shaken: 'Ens. Adeyemi had the helm when the drive misfired and blames himself; until someone he trusts tells him otherwise, he will keep rechecking the misfire instead of plotting.',
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const reference = rng.pick(['carbon', 'pair', 'cluster'] as const);
  const drive = rng.pick(['sound', 'drift', 'coil'] as const);
  const reach = rng.pick(['near', 'far', 'none'] as const);
  const need = rng.pick(['truth', 'purpose', 'rest'] as const);
  const nav = rng.pick(['steady', 'shaken'] as const);
  const pilot = rng.pick(['eager', 'careful'] as const);
  const morale0 = rng.int(48, 56);
  const wear = rng.int(2, 3);
  const spectrumNeed = rng.int(2, 3);
  const launchNeed = rng.int(3, 4);
  const plotNeed = rng.int(3, 4);
  const diagNeed = rng.int(2, 3);
  const rationAt = rng.int(5, 7);
  const incidentAt = rng.int(9, 11);
  const petitionAt = rng.int(12, 14);
  const lag = rng.int(2, 3);
  const eta = rng.int(5, 7);
  const endAt = rng.int(26, 29);
  const hurt = rng.int(3, 9);
  const weeksShort = rng.int(3, 8);
  const petitioners = rng.int(30, 64);

  const ships_: Record<ShipId, Ship> = {
    halcyon: ship('halcyon', {
      name: 'ISV Halcyon',
      classification: 'Survey cruiser',
      faction: 'concord',
      position: { x: 0, y: 0 },
      heading: 90,
      perf: { maxSpeed: 235, accel: 12, turnRate: 6 },
      hull: 100,
      systems: systems({ jumpDrive: sysOf(drive === 'sound' ? 100 : 70) }),
      souls: HALCYON_SOULS,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'friendly',
    }),
    kestrel: ship('kestrel', {
      name: LAUNCH,
      aliases: LAUNCH_ALIASES,
      classification: 'ISA survey launch',
      faction: 'concord',
      position: { x: 900, y: 400 },
      heading: 90,
      perf: { maxSpeed: 120, accel: 6, turnRate: 6 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0), jumpDrive: sysOf(0, 0) }),
      souls: 3,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'friendly',
    }),
    cruiser: ship('cruiser', {
      name: TENDER_FULL,
      aliases: TENDER_ALIASES,
      classification: 'ISA survey tender',
      faction: 'concord',
      position: { x: -240000, y: 90000 },
      heading: 0,
      perf: { maxSpeed: 1, accel: 1, turnRate: 1 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: 64,
      containment: 100,
      detected: false,
      scanLevel: 0,
      disposition: 'friendly',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['know how the crew is holding', 'keep the watches running']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['keep order below decks without making it worse']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['read the sky', 'check every number twice']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['plot the way home', nav === 'shaken' ? 'find out what he did wrong at the misfire' : 'get the ship home']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['get a call out to someone who can hear it']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['find out what the misfire did to the drive', 'make the stores last']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['keep the crew fit to work', 'watch the people nobody else is watching']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    hartwell: char('hartwell', HARTWELL, `Pilot of the survey launch ${LAUNCH}`, 'kestrel', {
      motivation: 'Do the measurement right, and bring her two crew home.',
      goals: ['get the cleanest baseline she can', pilot === 'eager' ? 'go further out than the line, for a better number' : 'stay inside the line she was given'],
      knowledge: [],
      trust: 65,
      memory: {},
    }),
    quintero: char('quintero', QUINTERO, `Commanding the ISA survey tender ${TENDER_FULL}`, 'cruiser', {
      motivation: 'Find a lost ship, without losing his own.',
      goals: ['hear the call', 'go only where there is a position to go to'],
      knowledge: [],
      trust: 60,
      memory: {},
    }),
    ashdown: char('ashdown', ASHDOWN, 'Coxswain of the Halcyon, the senior rating, who speaks for the lower decks', 'halcyon', {
      motivation: 'Keep the lower decks together and get them home.',
      goals: ['tell the captain the truth about the crew', 'carry the crew\'s concerns to the bridge properly'],
      knowledge: ['crewNeed'],
      trust: 60,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('mission', `A jump misfire on the run to ${DESTINATION} has thrown the Halcyon into uncharted space beside a dim star the crew calls ${STAR}. The navigation core is damaged. Get her home, or get help to her, with her crew still working as a crew.`), known: true, discoveredTurn: 0 },
      { ...f('passenger_identity', `${ASHDOWN}, the Halcyon's coxswain, speaks for the lower decks and can be called to the bridge.`), known: true, discoveredTurn: 0 },
      f('sky', SKY_TEXT[reference]),
      f('computer', `The navigation computer's position, at the planned exit near ${DESTINATION}, is false: the sky around ${STAR} matches nothing near there.`),
      f('reference', REFERENCE_TEXT[reference]),
      f('position', `Ens. Adeyemi's fix: the Halcyon is far beyond ${DESTINATION}, rimward of every charted lane, and the way home can be plotted from here.`),
      f('drive', DRIVE_TEXT[drive]),
      f('reach', REACH_TEXT[reach]),
      f('crewNeed', NEED_TEXT[need]),
      f('navigator', NAV_TEXT[nav]),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { reference, drive, reach, need, nav, pilot, morale0, wear, spectrumNeed, launchNeed, plotNeed, diagNeed, rationAt, incidentAt, petitionAt, lag, eta, endAt, hurt, weeksShort, petitioners };

  return {
    version: 4,
    provenance: { timeline: 'simulation', missionId: null, archiveId: null, scenarioVersion: SCENARIO_VERSION },
    scenarioId: SCENARIO_ID,
    seed,
    rng: rng.state,
    time: 0,
    turn: 0,
    intro: 0,
    alert: 'yellow',
    ships: ships_,
    characters,
    facts,
    relations: { tension: 20, trustConcordDirectorate: 40 },
    variant: {
      passenger: 'defector',
      temperament: 'cautious',
      reactorTurns: 99,
      complication: 'none',
      reinforcementTurn: 99,
      extra,
    },
    objectives: [],
    log: [],
    nextLogId: 1,
    pending: [],
    flags: {},
    counters: {
      torpedoes: 6, kestrelCrewStart: 3, kestrelDead: 0, rescued: 0,
      morale: morale0, plot: 0, spectrumAt: 0, sightAt: 0, launchAt: 0, diagAt: 0, checkAt: 0, boostAt: 0,
      callAt: 0, answerAt: 0, arriveAt: 0, lieAt: 0, incidentTurn: 0, petitionTurn: 0, rationTurn: 0, restUntil: 0, lostUntil: 0, hurt: 0, endTurn: 0,
    },
    orders: { jumpCharging: false, list: [], nextId: 1 },
    posture: { stance: 'neutral', since: 0 },
    standing: [],
    restrictions: [],
    familiarity: { drilled: {} },
    landmarks: { border: { x: -80000, y: 0 } },
    slots: SLOTS,
    clarification: null,
    lastTarget: null,
    fx: [],
    outcome: null,
  };
}
