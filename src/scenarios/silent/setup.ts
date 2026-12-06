/**
 * Training Simulation 026: Silent Running — seeded initial world state.
 * Everything here is original fiction.
 *
 * ISA Fleet Intelligence suspects that Exercise Hammerfall, a Tessarine Directorate fleet exercise just
 * across the line in the Elvet Marches, covers preparations for something worse. The Halcyon has come
 * in quiet to the ISA side of the line to watch it, unseen, and to tell Fleet what it really is. Every
 * system she powers up could betray her, and the Directorate picket frigate Tangent sweeps the line on
 * a beat. Commander Ingrid Solberg at the ISA listening post Whinmoor wants a report; Captain Annika
 * Reuter of the Tangent wants to know if anyone is out there.
 *
 * The captain has to hold still when the picket passes and move when she has gone, let the picture
 * build before reporting it, and get the report out in time; Chief Okafor manages the ship's heat and
 * emissions to the last watt, and says when the heat must go and where it can go unseen.
 *
 * Seeded and hidden: what Hammerfall really is (an exercise, as advertised, so that Fleet's alarm is a
 * misread; cover for a strike on the ISA's Harwick Station; or cover for the trial of a new sensor net
 * built to find ships running dark); Commander Solberg's stance (patient, or pressing Fleet to send a
 * squadron to the line if no report comes); the Tangent's captain (routine, or diligent and quick to
 * come back for a second look); whether Commander Marrow's lean on half the evidence is right; when
 * the fleet's formation, munitions transfer and main event come; the picket's beat; how much heat the
 * ship can hold; how long Szabo needs on their traffic; when Fleet means to surge; when the exercise
 * ends; the number of ships; the crew at Harwick Station.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the ISA listening post Whinmoor, Commander Ingrid
 * Solberg of ISA Fleet Intelligence (contact A); 'cruiser' = the Directorate picket frigate Tangent,
 * Captain Annika Reuter (contact B). No passenger. The exercise fleet itself is state, not a ship.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'silent-running';
export const SCENARIO_TITLE = 'Training Simulation 026: Silent Running';
export const SCENARIO_VERSION = '1.0.0';

/** What Exercise Hammerfall really is. */
export type Truth = 'drill' | 'strike' | 'sensor';
/** Commander Solberg's stance. */
export type Handler = 'patient' | 'pressing';
/** The Tangent's captain. */
export type Picket = 'routine' | 'diligent';

export const MARCHES = 'the Elvet Marches';
export const EXERCISE = 'Exercise Hammerfall';
export const POST = 'Whinmoor';
export const PICKET = 'Tangent';
export const STATION = 'Harwick Station';
export const SOLBERG = 'Commander Ingrid Solberg';
export const SOLBERG_SHORT = 'Commander Solberg';
export const REUTER = 'Captain Annika Reuter';
export const REUTER_SHORT = 'Captain Reuter';
export const WEHR = 'Commodore Ferdinand Wehr';
export const HALCYON_SOULS = 212;

/** Positions along the x axis: the line is at LINE_X; the Halcyon starts at the edge, on the ISA side. */
export const LINE_X = 4000;
export const EDGE_X = 0;
export const DEEP_X = -12000;
export const ACROSS_X = 9000;
/** Beyond this the Halcyon has left the watch. */
export const GONE_X = -30000;

export interface SilentVariant {
  truth: Truth;
  handler: Handler;
  picket: Picket;
  /** Whether Marrow's lean, on half the evidence, points the right way. */
  lean: 'right' | 'wrong';
  /** Minute the fleet forms up (Rask reads the formation). */
  aAt: number;
  /** Minute the tenders transfer munitions (Varga reads them). */
  bAt: number;
  /** Minute of the main event: the live fire, the strike group spinning up, or the sensor trial. */
  cAt: number;
  /** Minute a strike group would jump (cAt + 3). */
  strikeAt: number;
  /** Minute the exercise ends. */
  endAt: number;
  /** The picket's first close pass, and her beat. */
  p1: number;
  gap: number;
  /** Heat the ship can hold before the Chief must vent. */
  heatCap: number;
  /** Minutes Szabo needs on their traffic. */
  listenNeed: number;
  /** Minute a pressing Fleet sends a squadron to the line if no report has come. */
  surgeAt: number;
  ships: number;
  stationCrew: number;
  raidDead: number;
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
  kestrelLead: 'solberg',
  cruiserLead: 'reuter',
  passenger: null,
  kestrelRepair: 'comms',
  kestrelRepairWords: ['listening post', 'post relay', 'whinmoor relay'],
};

export const POST_ALIASES = ['whinmoor', 'the whinmoor', 'whinmoor post', 'listening post', 'the listening post', 'the post', 'fleet intelligence', 'solberg', 'commander solberg', 'ingrid solberg'];
export const PICKET_ALIASES = ['tangent', 'the tangent', 'picket', 'the picket', 'picket frigate', 'the picket frigate', 'the frigate', 'frigate', 'reuter', 'captain reuter', 'annika reuter', 'directorate picket', 'the directorate picket'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function srv(s: WorldState): SilentVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  const cAt = Number(e.cAt ?? 16);
  return {
    truth: pickOf(e.truth, ['drill', 'strike', 'sensor'] as const, 'drill'),
    handler: pickOf(e.handler, ['patient', 'pressing'] as const, 'patient'),
    picket: pickOf(e.picket, ['routine', 'diligent'] as const, 'routine'),
    lean: pickOf(e.lean, ['right', 'wrong'] as const, 'right'),
    aAt: Number(e.aAt ?? 6),
    bAt: Number(e.bAt ?? 11),
    cAt,
    strikeAt: Number(e.strikeAt ?? cAt + 3),
    endAt: Number(e.endAt ?? 24),
    p1: Number(e.p1 ?? 4),
    gap: Number(e.gap ?? 5),
    heatCap: Number(e.heatCap ?? 9),
    listenNeed: Number(e.listenNeed ?? 4),
    surgeAt: Number(e.surgeAt ?? 13),
    ships: Number(e.ships ?? 11),
    stationCrew: Number(e.stationCrew ?? 60),
    raidDead: Number(e.raidDead ?? 6),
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

/** The formation (Rask): a strike formation, rehearsed or real, or a fixed net. */
export const FORMATION_TEXT: Record<Truth, string> = {
  drill: 'The exercise ships formed a strike group and held it: an attack formation, rehearsed or real.',
  strike: 'The exercise ships formed a strike group and held it: an attack formation, rehearsed or real.',
  sensor: 'The exercise ships spread wide and stopped, holding fixed points like the knots of a net. That is not an attack formation.',
};
/** The munitions transfer (Varga): live warheads, or none. */
export const MUNITIONS_TEXT: Record<Truth, string> = {
  drill: 'The tenders passed no live warheads to the fleet: training rounds only, or nothing at all.',
  strike: 'The tenders passed live warheads to the strike group: real munitions, armed for use.',
  sensor: 'The tenders passed no live warheads to the fleet: training rounds only, or nothing at all.',
};
/** Their traffic (Szabo): umpires and scoring, or operational code. */
export const TRAFFIC_TEXT: Record<Truth, string> = {
  drill: "The fleet's traffic carries exercise umpires' calls and scoring: it is being marked as an exercise.",
  strike: "The fleet's traffic is operational code, with no umpires and no scoring: whatever this is, it is not being marked as an exercise.",
  sensor: "The fleet's traffic is operational code, with no umpires and no scoring: whatever this is, it is not being marked as an exercise.",
};
export const EVENT_TEXT: Record<Truth, string> = {
  drill: 'The fleet fired a live-fire serial with training rounds at towed targets, and the umpires scored it.',
  strike: `The strike group spun up its jump drives on a heading for ${STATION}.`,
  sensor: 'The fixed ships pulsed together: a new kind of sensor sweep, looking for ships running cold.',
};
export const PURPOSE_TEXT: Record<Truth, string> = {
  drill: `${EXERCISE} is what it says it is: an exercise. Fleet's suspicion is a misread.`,
  strike: `${EXERCISE} is cover for a strike on the ISA's ${STATION}.`,
  sensor: `${EXERCISE} is cover for the trial of a new Directorate sensor net, built to find ships running dark.`,
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const truth = rng.pick(['drill', 'strike', 'sensor'] as const);
  const handler = rng.pick(['patient', 'pressing'] as const);
  const picket = rng.pick(['routine', 'diligent'] as const);
  const lean = rng.pick(['right', 'wrong'] as const);
  const aAt = rng.int(5, 7);
  const bAt = rng.int(10, 12);
  const cAt = rng.int(15, 17);
  const strikeAt = cAt + 3;
  const endAt = rng.int(23, 25);
  const p1 = rng.int(3, 5);
  const gap = rng.int(5, 6);
  const heatCap = rng.int(8, 10);
  const listenNeed = rng.int(3, 5);
  const surgeAt = rng.int(12, 15);
  const ships = rng.int(9, 14);
  const stationCrew = rng.int(40, 80);
  const raidDead = rng.int(4, 9);

  const ships_: Record<ShipId, Ship> = {
    halcyon: ship('halcyon', {
      name: 'ISV Halcyon',
      classification: 'Survey cruiser',
      faction: 'concord',
      position: { x: EDGE_X, y: 0 },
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
      name: POST,
      aliases: POST_ALIASES,
      classification: 'ISA listening post',
      faction: 'concord',
      position: { x: -60000, y: -8000 },
      heading: 0,
      perf: { maxSpeed: 1, accel: 1, turnRate: 1 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: 9,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'friendly',
    }),
    cruiser: ship('cruiser', {
      name: PICKET,
      aliases: PICKET_ALIASES,
      classification: 'Directorate picket frigate',
      faction: 'directorate',
      position: { x: 15000, y: 7000 },
      heading: 180,
      perf: { maxSpeed: 200, accel: 10, turnRate: 6 },
      hull: 100,
      systems: systems(),
      souls: 64,
      containment: 100,
      detected: true,
      scanLevel: 1,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['put the picture together from the evidence', 'say plainly what is known and what is a lean']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['read the exercise fleet and the picket']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['watch the fleet on passive sensors']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['hold the Halcyon still at the edge']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['read the fleet\'s traffic', 'keep the line to Whinmoor tight']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['keep the ship cold and quiet', 'never let the heat cook the crew']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['keep the crew working in a cold, warming ship']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    solberg: char('solberg', SOLBERG, `ISA Fleet Intelligence, at the listening post ${POST}`, 'kestrel', {
      motivation: handler === 'pressing' ? 'Get Fleet an answer before it is too late to act on one.' : 'Get Fleet the right answer, whenever it comes.',
      goals: ['get a report from the Halcyon', handler === 'pressing' ? 'see a squadron at the line if no report comes' : 'keep Fleet from acting on a guess'],
      knowledge: [],
      trust: 60,
      memory: {},
    }),
    reuter: char('reuter', REUTER, `Commanding the Directorate picket frigate ${PICKET}`, 'cruiser', {
      motivation: picket === 'diligent' ? 'Find anything that is watching the exercise.' : 'Keep her beat and keep the exercise clean.',
      goals: ['sweep the line on her beat', picket === 'diligent' ? 'come back for a second look at anything she sees' : 'report what she is sure of'],
      knowledge: ['purpose'],
      trust: 35,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('mission', `ISA Fleet Intelligence suspects that ${EXERCISE}, a Directorate fleet exercise of ${ships} ships just across the line in ${MARCHES}, covers preparations for something worse. The Halcyon is to watch it from the ISA side of the line without being seen, and report what it really is.`), known: true, discoveredTurn: 0 },
      f('formation', FORMATION_TEXT[truth]),
      f('munitions', MUNITIONS_TEXT[truth]),
      f('traffic', TRAFFIC_TEXT[truth]),
      f('event', EVENT_TEXT[truth]),
      f('purpose', PURPOSE_TEXT[truth]),
      f('beat', `The ${PICKET} sweeps the line on a beat: a close pass every ${gap} minutes.`),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { truth, handler, picket, lean, aAt, bAt, cAt, strikeAt, endAt, p1, gap, heatCap, listenNeed, surgeAt, ships, stationCrew, raidDead };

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
    relations: { tension: 30, trustConcordDirectorate: 35 },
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
      torpedoes: 6, kestrelCrewStart: 9, kestrelDead: 0, rescued: 0,
      mode: 1, heat: 3, marks: 0, station: 1, listenMin: 0, reportType: 0, reportAt: 0,
      txTurn: 0, ventTurn: 0, ventKind: 0, driveTurn: 0, driveKind: 0, moveTo: 0, pingTurn: 0, probeTurn: 0,
      investigateAt: 0, detectedAt: 0, revealedAt: 0, surgedAt: 0, holdUntil: 0, findingTurn: 0,
      closeClean: 0, closeMarked: 0, passesSeen: 0, raidDead: 0,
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
