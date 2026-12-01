/**
 * Training Simulation 023: Wake of the Sundered — seeded initial world state.
 * Everything here is original fiction.
 *
 * On a trial run, the Tessarine Directorate heavy frigate Sundered Oath misfired her experimental
 * Threnody drive. The misfire threw her across the border into ISA space and knocked every one of her
 * crew unconscious. She is still under full power, on autopilot, with her weapons armed, and her
 * course ends at Ambry Station, a civilian transit station. The Halcyon is the only ship near enough
 * to reach her. Chief Okafor believes she can couple the Halcyon to her with the tractor and bleed
 * the drive into the Halcyon's own grid, but what that drive will do when it is touched depends on a
 * state only close readings can show. The Directorate wants her untouched; ISA Fleet Command wants
 * her drive.
 *
 * Seeded and hidden: the drive's state (flooded, surging or failing toward a breach); the autopilot's
 * guard (steady, or guarded against any ship that comes alongside); Engineer-Commander Achterberg's
 * temper (candid, proud or wary) and when her tender can arrive; the minute of impact; the crew and
 * the station's numbers; when Fleet's directive comes; how long the doctor needs to bring the ship's
 * captain round.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the Sundered Oath, her crew unconscious, Captain
 * Kasimir Ebner (contact A); 'cruiser' = the Directorate fleet tender Gilded Vow, still far off,
 * Engineer-Commander Liesl Achterberg (contact B). Ambry Station is a landmark, reached by comms
 * through the scenario (Stationmaster Tobiah Grange). No passenger.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'wake-of-the-sundered';
export const SCENARIO_TITLE = 'Training Simulation 023: Wake of the Sundered';
export const SCENARIO_VERSION = '1.0.0';

/** What the misfire left in the Threnody drive. */
export type Drive = 'flooded' | 'surging' | 'failing';
/** The autopilot's guard: answers only an attack, or treats any ship alongside as one. */
export type Guard = 'steady' | 'guarded';
/** Engineer-Commander Achterberg's temper. */
export type Temper = 'candid' | 'proud' | 'wary';

export const SHIP = 'Sundered Oath';
export const DRIVE = 'Threnody drive';
export const STATION = 'Ambry Station';
export const TENDER = 'Gilded Vow';
export const ACHTERBERG = 'Engineer-Commander Liesl Achterberg';
export const ACHTERBERG_SHORT = 'Commander Achterberg';
export const EBNER = 'Captain Kasimir Ebner';
export const EBNER_SHORT = 'Captain Ebner';
export const GRANGE = 'Stationmaster Tobiah Grange';
export const GRANGE_SHORT = 'Stationmaster Grange';
export const HALCYON_SOULS = 212;
/** People the station can move clear each minute once warned. */
export const EVAC_RATE = 150;
/** Minutes of bleeding through the coupling: straight, and phased to the surges. */
export const BLEED_STRAIGHT = 3;
export const BLEED_PHASED = 4;
/** Minutes of pull needed to bend her line clear of the station. */
export const DEFLECT_NEED = 5;
/** People the transporter lifts off her each minute. */
export const LIFT = 25;
/** Her captain and bridge crew, lifted together. */
export const BRIDGE_CREW = 8;

export interface SunderedVariant {
  drive: Drive;
  guard: Guard;
  temper: Temper;
  /** Minute the tender can reach her (after impact means too late). */
  tenderAt: number;
  /** Minute she strikes the station; after noReturn, stopping her drive no longer turns her away. */
  impactAt: number;
  noReturn: number;
  /** Minute a failing drive breaches on its own (failing only; otherwise 99). */
  breachAt: number;
  crew: number;
  population: number;
  /** Minute Fleet's directive arrives. */
  fleetAt: number;
  /** Her crew killed if a disabling shot stops a flooded drive. */
  forceToll: number;
  /** Minutes the doctor needs to bring her captain round, once examined. */
  reviveTurns: number;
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
  kestrelLead: 'ebner',
  cruiserLead: 'achterberg',
  passenger: null,
  kestrelRepair: 'engines',
  kestrelRepairWords: ['her drive controller', 'the drive controller'],
};

export const OATH_ALIASES = ['sundered oath', 'the sundered oath', 'oath', 'the oath', 'sundered', 'the frigate', 'frigate', 'directorate frigate', 'the directorate frigate', 'heavy frigate', 'the runaway', 'runaway', 'ebner', 'captain ebner'];
export const VOW_ALIASES = ['gilded vow', 'the gilded vow', 'vow', 'the tender', 'tender', 'directorate tender', 'the directorate tender', 'achterberg', 'commander achterberg', 'engineer-commander achterberg', 'liesl achterberg', 'the directorate', 'directorate'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);
const num = (x: unknown, d: number) => (Number.isFinite(Number(x)) && x !== undefined && x !== null && x !== '' ? Number(x) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function sun(s: WorldState): SunderedVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  const impactAt = num(e.impactAt, 22);
  return {
    drive: pickOf(e.drive, ['flooded', 'surging', 'failing'] as const, 'flooded'),
    guard: pickOf(e.guard, ['steady', 'guarded'] as const, 'steady'),
    temper: pickOf(e.temper, ['candid', 'proud', 'wary'] as const, 'candid'),
    tenderAt: num(e.tenderAt, 14),
    impactAt,
    noReturn: num(e.noReturn, impactAt - 3),
    breachAt: num(e.breachAt, 99),
    crew: num(e.crew, 110),
    population: num(e.population, 2400),
    fleetAt: num(e.fleetAt, 5),
    forceToll: num(e.forceToll, 7),
    reviveTurns: num(e.reviveTurns, 2),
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

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const drive = rng.pick(['flooded', 'surging', 'failing'] as const);
  const guard = rng.pick(['steady', 'guarded'] as const);
  const temper = rng.pick(['candid', 'proud', 'wary'] as const);
  const tenderAt = rng.pick([10, 14, 27] as const);
  const impactAt = rng.pick([20, 22, 24] as const);
  const breachRoll = rng.int(13, 16);
  const crew = rng.int(9, 14) * 10;
  const population = rng.int(18, 32) * 100;
  const fleetAt = rng.int(4, 6);
  const forceToll = rng.int(4, 11);
  const reviveTurns = rng.int(2, 3);
  const noReturn = impactAt - 3;
  const breachAt = drive === 'failing' ? breachRoll : 99;

  const ships: Record<ShipId, Ship> = {
    halcyon: ship('halcyon', {
      name: 'ISV Halcyon',
      classification: 'Survey cruiser',
      faction: 'concord',
      position: { x: 0, y: 0 },
      heading: 0,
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
      name: SHIP,
      aliases: OATH_ALIASES,
      classification: 'Directorate heavy frigate (on autopilot)',
      faction: 'directorate',
      position: { x: 18000, y: 0 },
      heading: 0,
      perf: { maxSpeed: 0, accel: 0, turnRate: 0 },
      hull: 100,
      systems: systems(),
      shields: { raised: true, strength: 100 },
      weapons: { state: 'armed', target: null },
      souls: crew,
      containment: 100,
      detected: true,
      scanLevel: 1,
      disposition: 'neutral',
    }),
    cruiser: ship('cruiser', {
      name: TENDER,
      aliases: VOW_ALIASES,
      classification: 'Directorate fleet tender (unarmed)',
      faction: 'directorate',
      position: { x: -150000, y: 60000 },
      heading: 0,
      perf: { maxSpeed: 0, accel: 0, turnRate: 0 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      shields: { raised: false, strength: 60 },
      weapons: { state: 'safe', target: null },
      souls: 40,
      containment: 100,
      detected: true,
      scanLevel: 1,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['keep the captain clear of the noise', 'answer Fleet properly']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['read the autopilot', 'keep the guns honest']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['track her line to the station']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['hold the Halcyon alongside a ship that will not answer']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['keep the Directorate talking', 'get the station warned']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['stop that drive without killing anyone', 'never touch a drive she has not read']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['find out what put that crew down']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    ebner: char('ebner', EBNER, `Captain of the ${SHIP}`, 'kestrel', {
      status: 'stasis',
      motivation: 'Bring his ship and his crew home under their own flag.',
      goals: ['wake', 'stop his own ship'],
      knowledge: ['scramCode'],
      trust: 40,
      memory: {},
    }),
    achterberg: char('achterberg', ACHTERBERG, `Designer of the ${DRIVE}, aboard the tender ${TENDER}`, 'cruiser', {
      motivation: temper === 'proud' ? 'Keep her drive out of ISA hands, whatever it costs her pride to ask for help.' : temper === 'wary' ? 'Get her crew back, without being lied to by a rival captain.' : 'Get her crew back alive. The drive can be built again.',
      goals: ['nobody fires on the Sundered Oath', 'nothing of the drive is taken'],
      knowledge: ['codes', 'drive'],
      trust: temper === 'candid' ? 55 : temper === 'proud' ? 40 : 35,
      memory: {},
    }),
    grange: char('grange', GRANGE, `Stationmaster of ${STATION}`, 'cruiser', {
      motivation: 'Get his people off the station if the ISA says they must go.',
      goals: ['know what is coming and when'],
      trust: 60,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('runaway', `The Directorate heavy frigate ${SHIP} is under full power on autopilot with her weapons armed and her crew unconscious. Her course ends at ${STATION} in ${impactAt} minutes.`), known: true, discoveredTurn: 0 },
      f('guard', guard === 'guarded' ? "Her autopilot's point-defence is tracking anything that comes close, and will fire on a ship alongside." : "Her autopilot's point-defence is armed but quiet. It answers an attack or a weapons lock, nothing else."),
      f('drive', drive === 'flooded' ? `The ${DRIVE} is flooded with charge and stuck at full thrust, but steady. It can be bled.` : drive === 'surging' ? `The ${DRIVE} is surging. A straight bleed would blow the emitters on the first surge; it has to be phased to them.` : `The ${DRIVE}'s core is failing toward a breach. A bleed would tip it over; the core has to come out of her.`),
      f('line', `Cut her drive before minute ${noReturn} and she falls away on a line that misses ${STATION}. After that she drifts into it, unless her line has been bent.`),
      f('field', "Her crew were felled by the drive's misfire field, which still hangs in her: anyone sent aboard goes down too. Anyone lifted off her can be brought round."),
      f('directive', `ISA Fleet Command has directed the Halcyon to take the ${SHIP} in tow to ISA space once she is stopped, and to copy her drive logs.`),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { drive, guard, temper, tenderAt, impactAt, noReturn, breachAt, crew, population, fleetAt, forceToll, reviveTurns };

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
    ships,
    characters,
    facts,
    relations: { tension: 15, trustConcordDirectorate: 40 },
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
      torpedoes: 6, kestrelCrewStart: crew, kestrelDead: 0, rescued: 0,
      near: 0, closeLeft: 0, bleed: 0, bleedNeed: 0, deflect: 0, evacuated: 0, aboard: 0, oathDead: 0, stationDead: 0, volleys: 0, pendingWarn: 0,
    },
    orders: { jumpCharging: false, list: [], nextId: 1 },
    posture: { stance: 'neutral', since: 0 },
    standing: [],
    restrictions: [],
    familiarity: { drilled: {} },
    landmarks: { border: { x: -80000, y: 0 }, station: { x: 120000, y: 0 } },
    slots: SLOTS,
    clarification: null,
    lastTarget: null,
    fx: [],
    outcome: null,
  };
}
