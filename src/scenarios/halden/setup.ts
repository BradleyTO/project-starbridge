/**
 * Training Simulation 030: Last Watch at Halden Gate — seeded initial world state.
 * Everything here is original fiction.
 *
 * Halden Gate is the ISA's traffic-control and customs station on the one charted jump approach across
 * the border with the Tessarine Directorate. The Halcyon has stood eighteen hours of an extended watch
 * there while the station was refitted; the ISV Wyvern relieves her within the half hour. In the last
 * minutes of the watch, four things fail at once: a fire in the station's power section, with Controller
 * Elspeth Brodersen's staff aboard and some of them hurt; the station's traffic control, leaving the
 * ships in the approach on converging tracks (Master Agathe Lindqvist's bulk carrier Tarrant Rose among
 * them); the station's status feed, which the Directorate border post watches, so Commander Jurek
 * Saalfeld brings the border cutter Caliper to the line to ask why; and the Halcyon's own bridge crew,
 * one of whom is closer to the end of their endurance than anyone has said.
 *
 * Seeded and hidden: the fire (a coolant-line fire; a cable-run fire that dies when its power is cut; or
 * a fire at the fusion core that must be shut down cold before it breaches); the hazard in the lanes
 * (the Tarrant Rose's drive is failing and she cannot hold; the yacht Marchesa is not answering lane
 * control; or none); Commander Saalfeld's temper (anxious, by the book, or an opportunist who wants a
 * team aboard the ISA station); which officer is worn out (Adeyemi, Szabo or Okafor) and how many
 * minutes of work they have left; the clocks; and the numbers.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = Halden Gate station, Controller Brodersen (contact A, an
 * ISA civilian station); 'cruiser' = the Directorate border cutter Caliper, Commander Saalfeld (contact
 * B, on her own side of the line); 'passenger' = Master Lindqvist of the Tarrant Rose, in the approach.
 * There is no standoff: the cutter threatens nobody, and nobody stands between anyone.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'halden-gate';
export const SCENARIO_TITLE = 'Training Simulation 030: Last Watch at Halden Gate';
export const SCENARIO_VERSION = '1.0.0';

/** What is burning. */
export type Fire = 'coolant' | 'cable' | 'core';
/** What is wrong in the lanes, beyond the dark traffic control. */
export type Hazard = 'drive' | 'deaf' | 'none';
/** Commander Saalfeld's temper. */
export type Cmdr = 'anxious' | 'correct' | 'opportunist';
/** Who on the bridge is nearest the end of their endurance. */
export type Worn = 'adeyemi' | 'szabo' | 'okafor';

export const STATION = 'Halden Gate';
export const BRODERSEN = 'Controller Elspeth Brodersen';
export const BRODERSEN_SHORT = 'Controller Brodersen';
export const CUTTER = 'Caliper';
export const SAALFELD = 'Commander Jurek Saalfeld';
export const SAALFELD_SHORT = 'Commander Saalfeld';
export const CARRIER = 'Tarrant Rose';
export const LINDQVIST = 'Master Agathe Lindqvist';
export const LINDQVIST_SHORT = 'Master Lindqvist';
export const YACHT = 'Marchesa';
export const RELIEF = 'ISV Wyvern';
export const HALCYON_SOULS = 212;

export interface HaldenVariant {
  fire: Fire;
  hazard: Hazard;
  cmdr: Cmdr;
  worn: Worn;
  /** Minutes of work the worn officer has left before a mistake. */
  endurance: number;
  /** Minute two ships meet in the approach if nobody controls the lanes. */
  collideAt: number;
  /** Minute a core fire breaches the core (core fires only). */
  breachAt: number;
  /** Minute the station's badly injured die without a medical team. */
  dieAt: number;
  /** Minute Commander Saalfeld presses his question (or demands the captain). */
  demandAt: number;
  /** Minute Commander Saalfeld makes his offer (anxious: to hold his side; opportunist: a team aboard). */
  offerAt: number;
  /** Minute the ISV Wyvern arrives to relieve the Halcyon. */
  reliefAt: number;
  staff: number;
  injured: number;
  ships: number;
  tension0: number;
  fireDead: number;
  crashDead: number;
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
  kestrelLead: 'brodersen',
  cruiserLead: 'saalfeld',
  passenger: 'lindqvist',
  kestrelRepair: 'tractor',
  kestrelRepairWords: ['fire suppression', 'suppression system', 'station suppression'],
};

export const STATION_ALIASES = ['halden gate', 'halden', 'the station', 'station', 'the gate station', 'gate station', 'controller', 'the controller', 'brodersen', 'controller brodersen', 'elspeth brodersen', 'halden gate station'];
export const CUTTER_ALIASES = ['caliper', 'the caliper', 'the cutter', 'cutter', 'border cutter', 'the directorate cutter', 'directorate cutter', 'saalfeld', 'commander saalfeld', 'jurek saalfeld', 'the directorate ship', 'the border post'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function hv(s: WorldState): HaldenVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  const n = (k: string, d: number) => Number(e[k] ?? d);
  return {
    fire: pickOf(e.fire, ['coolant', 'cable', 'core'] as const, 'coolant'),
    hazard: pickOf(e.hazard, ['drive', 'deaf', 'none'] as const, 'none'),
    cmdr: pickOf(e.cmdr, ['anxious', 'correct', 'opportunist'] as const, 'correct'),
    worn: pickOf(e.worn, ['adeyemi', 'szabo', 'okafor'] as const, 'adeyemi'),
    endurance: n('endurance', 3),
    collideAt: n('collideAt', 11),
    breachAt: n('breachAt', 12),
    dieAt: n('dieAt', 6),
    demandAt: n('demandAt', 5),
    offerAt: n('offerAt', 7),
    reliefAt: n('reliefAt', 21),
    staff: n('staff', 32),
    injured: n('injured', 3),
    ships: n('ships', 6),
    tension0: n('tension0', 30),
    fireDead: n('fireDead', 5),
    crashDead: n('crashDead', 12),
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

export const FIRE_TEXT: Record<Fire, string> = {
  coolant: `The fire on ${STATION} is a coolant-line fire in the power section: it feeds on the coolant, and an engineer would starve it by venting the section once the staff are clear.`,
  cable: `The fire on ${STATION} is a cable-run fire in the power section: cut the power to that run, and it dies.`,
  core: `The fire on ${STATION} is at the fusion core housing: unless the core is shut down cold in time, it will breach and take the station with it.`,
};
export const HAZARD_TEXT: Record<Hazard, string> = {
  drive: `The ${CARRIER}'s drive is failing: she cannot hold her position in the approach, and she must go through the gate first or be held.`,
  deaf: `The yacht ${YACHT} is not answering lane control: she will not hear a controller, only a general hazard warning on every band.`,
  none: 'Nothing in the approach is worse than it looks: the ships only need a controller.',
};
export const CMDR_TEXT: Record<Cmdr, string> = {
  anxious: `${SAALFELD_SHORT} is anxious: he fears the ISA is closing the gate before an operation, and a plain answer calms him.`,
  correct: `${SAALFELD_SHORT} goes by the book: he wants the explanation from the Halcyon's captain in person, and he will wait for it only so long.`,
  opportunist: `${SAALFELD_SHORT} is an opportunist: he wants a Directorate team aboard the ISA's station while it is refitting, and an emergency is his way in.`,
};
export const WORN_TEXT: Record<Worn, string> = {
  adeyemi: 'Ens. Adeyemi is nearest the end of his endurance: on a hard front he will make a mistake within minutes.',
  szabo: 'Lt. Szabo is nearest the end of her endurance: on a hard front she will make a mistake within minutes.',
  okafor: 'Chief Okafor is nearest the end of her endurance: on a hard front she will make a mistake within minutes.',
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const fire = rng.pick(['coolant', 'cable', 'core'] as const);
  const hazard = rng.pick(['drive', 'deaf', 'none'] as const);
  const cmdr = rng.pick(['anxious', 'correct', 'opportunist'] as const);
  const worn = rng.pick(['adeyemi', 'szabo', 'okafor'] as const);
  const endurance = rng.int(2, 3);
  const collideAt = rng.int(9, 12);
  const breachAt = rng.int(10, 13);
  const dieAt = rng.int(5, 7);
  const demandAt = rng.int(4, 6);
  const offerAt = rng.int(6, 8);
  const reliefAt = rng.int(20, 23);
  const staff = rng.int(24, 44);
  const injured = rng.int(2, 5);
  const ships = rng.int(5, 8);
  const tension0 = rng.int(25, 40);
  const fireDead = rng.int(3, 8);
  const crashDead = rng.int(6, 20);

  const ships_: Record<ShipId, Ship> = {
    halcyon: ship('halcyon', {
      name: 'ISV Halcyon',
      classification: 'Survey cruiser',
      faction: 'concord',
      position: { x: 0, y: 0 },
      heading: 90,
      perf: { maxSpeed: 235, accel: 12, turnRate: 6 },
      hull: 100,
      systems: systems(),
      souls: HALCYON_SOULS,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'friendly',
    }),
    kestrel: ship('kestrel', {
      name: STATION,
      aliases: STATION_ALIASES,
      classification: 'ISA traffic-control station (civilian staff)',
      faction: 'independent',
      position: { x: 1200, y: 400 },
      heading: 0,
      perf: { maxSpeed: 1, accel: 1, turnRate: 1 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: staff,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'distressed',
    }),
    cruiser: ship('cruiser', {
      name: CUTTER,
      aliases: CUTTER_ALIASES,
      classification: 'Directorate border cutter',
      faction: 'directorate',
      position: { x: 26000, y: 3000 },
      heading: 260,
      perf: { maxSpeed: 200, accel: 10, turnRate: 6 },
      hull: 100,
      systems: systems(),
      souls: 70,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['hold the whole board', 'see what breaks first']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['watch the cutter', 'get people out if it comes to that']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['read the station and the approach from outside']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['run the lanes if he is asked']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['keep the line quiet']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ["get that station's fire out"]),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ["treat the station's injured", 'keep the bridge fit for duty']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    brodersen: char('brodersen', BRODERSEN, `Controller of ${STATION}`, 'kestrel', {
      motivation: 'Get her people through the night.',
      goals: ['keep her staff alive', 'keep her station'],
      knowledge: ['fire'],
      trust: 60,
      memory: {},
    }),
    saalfeld: char('saalfeld', SAALFELD, `Commander of the Directorate border cutter ${CUTTER}`, 'cruiser', {
      motivation: cmdr === 'opportunist' ? 'See inside the ISA station while it cannot stop him.' : cmdr === 'anxious' ? 'Find out whether the ISA is closing the gate before something worse.' : 'Have an explanation, from the right person, on the record.',
      goals: ['know why the gate went dark', cmdr === 'opportunist' ? 'put a team aboard the station' : 'keep his side of the line safe'],
      knowledge: ['cmdr'],
      trust: 40,
      memory: {},
    }),
    lindqvist: char('lindqvist', 'Agathe Lindqvist', `Master of the bulk carrier ${CARRIER}, in the approach`, 'halcyon', {
      motivation: 'Get her ship and crew through the gate in one piece.',
      goals: ['get a straight answer from somebody', 'keep her ship off the others'],
      knowledge: ['hazard'],
      trust: 50,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('mission', `The Halcyon stands the last minutes of an extended watch at ${STATION}, the ISA station on the one charted approach across the border with the Tessarine Directorate. The ${RELIEF} relieves her at minute ${reliefAt}.`), known: true, discoveredTurn: 0 },
      { ...f('passenger_identity', `${LINDQVIST} commands the bulk carrier ${CARRIER}, one of ${ships} ships in the approach.`), known: true, discoveredTurn: 0 },
      f('fire', FIRE_TEXT[fire]),
      f('hazard', HAZARD_TEXT[hazard]),
      f('cmdr', CMDR_TEXT[cmdr]),
      f('worn', WORN_TEXT[worn]),
      f('clocks', 'The order in which the fronts break, and roughly when.'),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { fire, hazard, cmdr, worn, endurance, collideAt, breachAt, dieAt, demandAt, offerAt, reliefAt, staff, injured, ships, tension0, fireDead, crashDead };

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
    relations: { tension: tension0, trustConcordDirectorate: 40 },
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
      torpedoes: 6, kestrelCrewStart: staff, kestrelDead: 0, rescued: 0,
      fire: 20, dead: 0, injured, collideAt, holdUsed: 0,
      own_station: 0, own_lanes: 0, own_line: 0, prog_station: 0, prog_lanes: 0, prog_line: 0,
      wornWorked: 0, dec_shutdown: 0, dec_drive: 0, dec_broadcast: 0, dec_offer: 0, dec_word: 0, dec_relieve: 0,
      evacAt: 0, lineMinutes: 0, lieAt: 0, refusalsSeen: 0, lastSpoke: -1,
    },
    orders: { jumpCharging: false, list: [], nextId: 1 },
    posture: { stance: 'neutral', since: 0 },
    standing: [],
    restrictions: [],
    familiarity: { drilled: {} },
    landmarks: { border: { x: 30000, y: 0 } },
    slots: SLOTS,
    clarification: null,
    lastTarget: null,
    fx: [],
    outcome: null,
  };
}
