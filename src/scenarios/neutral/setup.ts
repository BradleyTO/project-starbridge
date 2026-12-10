/**
 * Training Simulation 029: The Exchange at Neutral Point — seeded initial world state.
 * Everything here is original fiction.
 *
 * Neutral Point is a free station where three lanes meet, owned by nobody and kept by Stationmaster
 * Matthias Duquesne. The ISA and the Tessarine Directorate exchange prisoners there today: the Halcyon brings
 * Lieutenant Konrad Albrecht of the Directorate, taken when his scout came down inside ISA space; the
 * Directorate courier Plainchant brings Lieutenant Corin Abbott and Crewman Tilde Varnum of the ISA survey
 * cutter ISV Marten, held for six weeks. Legate Henrike Vossberg speaks for the Directorate. Commander Aldous
 * Whitcombe of ISA Fleet Intelligence rode out with the Halcyon "to observe".
 *
 * Each side suspects the other of a trick, and both are right. Seeded and hidden: the Directorate's trick
 * (a stranger walking across in one of our people's names; an armed detail waiting in a sealed bay on the
 * Directorate arm to seize the hall; or a listening implant in our people); the ISA's own trick, Whitcombe's
 * (a tracer sewn into Albrecht's effects; a sedative that dulls what he remembers of the Halcyon; or his
 * flight recorder kept back from the effects the terms return); who approved Whitcombe's trick (Fleet
 * Intelligence, only his own section, or nobody); the Legate's temperament (proud, pragmatic or wary); the
 * Stationmaster's loyalty (neutral, or paid by the Directorate); whether Albrecht is the Legate's nephew;
 * which of our two people the Directorate's trick touches; the clocks.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = Neutral Point, Stationmaster Duquesne (contact A, a civilian
 * station); 'cruiser' = the Directorate diplomatic courier Plainchant, Legate Vossberg (contact B, docked
 * at the station's far arm, guns cold); 'passenger' = Commander Whitcombe, aboard the Halcyon.
 * There is no standoff: both ships are docked at a neutral station, and nobody is in danger unless someone
 * makes them so.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'neutral-point';
export const SCENARIO_TITLE = 'Training Simulation 029: The Exchange at Neutral Point';
export const SCENARIO_VERSION = '1.0.0';

/** The Directorate's trick. */
export type DirTrick = 'switch' | 'snatch' | 'implant';
/** The ISA's own trick (Commander Whitcombe's). */
export type IsaTrick = 'tracer' | 'sedative' | 'withheld';
/** Who approved Whitcombe's trick. */
export type Approval = 'fleet' | 'section' | 'none';
/** The Legate's temperament. */
export type Legate = 'proud' | 'pragmatic' | 'wary';
/** The Stationmaster's loyalty. */
export type Master = 'neutral' | 'bought';
/** Who Lieutenant Albrecht is to the Legate. */
export type Kin = 'officer' | 'nephew';
/** Which of our two people the Directorate's trick touches. */
export type Touched = 'abbott' | 'varnum';

export const STATION = 'Neutral Point';
export const DUQUESNE = 'Stationmaster Matthias Duquesne';
export const DUQUESNE_SHORT = 'Stationmaster Duquesne';
export const COURIER = 'Plainchant';
export const LEGATE = 'Legate Henrike Vossberg';
export const LEGATE_SHORT = 'Legate Vossberg';
export const WHITCOMBE = 'Commander Aldous Whitcombe';
export const WHITCOMBE_SHORT = 'Commander Whitcombe';
export const INTEL = 'ISA Fleet Intelligence';
export const ALBRECHT = 'Lieutenant Konrad Albrecht';
export const ALBRECHT_SHORT = 'Lieutenant Albrecht';
export const ABBOTT = 'Lieutenant Corin Abbott';
export const ABBOTT_SHORT = 'Lieutenant Abbott';
export const VARNUM = 'Crewman Tilde Varnum';
export const VARNUM_SHORT = 'Crewman Varnum';
export const CUTTER = 'ISV Marten';
export const HALCYON_SOULS = 212;

export interface NeutralVariant {
  dir: DirTrick;
  isa: IsaTrick;
  approval: Approval;
  legate: Legate;
  master: Master;
  kin: Kin;
  touched: Touched;
  /** Minute the walk across the hall begins (the handover). */
  handoverAt: number;
  /** Minute the exercise ends if nothing is settled. */
  endAt: number;
  /** Minute the Legate asks how Albrecht comes back. */
  probeAt: number;
  /** Minutes Szabo needs to read the Directorate's traffic. */
  decodeNeed: number;
  /** The Legate's starting trust in the Halcyon. */
  trust0: number;
  /** People aboard the station; the armed detail; hurt if shooting starts on the concourse. */
  stationSouls: number;
  detail: number;
  shootHurt: number;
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
  kestrelLead: 'duquesne',
  cruiserLead: 'vossberg',
  passenger: 'whitcombe',
  kestrelRepair: 'tractor',
  kestrelRepairWords: ['docking clamps', 'station clamps', 'mooring clamps'],
};

export const STATION_ALIASES = ['neutral point', 'the station', 'station', 'the point', 'stationmaster', 'the stationmaster', 'duquesne', 'stationmaster duquesne', 'matthias duquesne', 'the free station', 'free station'];
export const COURIER_ALIASES = ['plainchant', 'the plainchant', 'courier', 'the courier', 'the directorate courier', 'directorate courier', 'legate', 'the legate', 'vossberg', 'legate vossberg', 'henrike vossberg', 'the directorate ship'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function nv(s: WorldState): NeutralVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  return {
    dir: pickOf(e.dir, ['switch', 'snatch', 'implant'] as const, 'switch'),
    isa: pickOf(e.isa, ['tracer', 'sedative', 'withheld'] as const, 'tracer'),
    approval: pickOf(e.approval, ['fleet', 'section', 'none'] as const, 'fleet'),
    legate: pickOf(e.legate, ['proud', 'pragmatic', 'wary'] as const, 'pragmatic'),
    master: pickOf(e.master, ['neutral', 'bought'] as const, 'neutral'),
    kin: pickOf(e.kin, ['officer', 'nephew'] as const, 'officer'),
    touched: pickOf(e.touched, ['abbott', 'varnum'] as const, 'varnum'),
    handoverAt: Number(e.handoverAt ?? 14),
    endAt: Number(e.endAt ?? 26),
    probeAt: Number(e.probeAt ?? 6),
    decodeNeed: Number(e.decodeNeed ?? 4),
    trust0: Number(e.trust0 ?? 40),
    stationSouls: Number(e.stationSouls ?? 400),
    detail: Number(e.detail ?? 8),
    shootHurt: Number(e.shootHurt ?? 4),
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

/** The touched crewmember's names. */
export const touchedName = (t: Touched) => (t === 'abbott' ? ABBOTT : VARNUM);
export const touchedShort = (t: Touched) => (t === 'abbott' ? ABBOTT_SHORT : VARNUM_SHORT);

/** What the Directorate has planned (Szabo's read of their traffic, Varga's scan, or the doctor's eyes). */
export function dirText(d: DirTrick, t: Touched): string {
  if (d === 'switch') return `The person the Directorate means to send across as ${touchedName(t)} is not ${t === 'abbott' ? 'him' : 'her'}: a stranger in that name, while the real ${touchedShort(t)} stays aboard the ${COURIER}.`;
  if (d === 'snatch') return `An armed Directorate detail waits in a sealed cargo bay on the station's Directorate arm, ready to seize the exchange hall, and both sets of prisoners, once the walk across begins.`;
  return `Our two people have been fitted with listening implants, to be carried home aboard the Halcyon.`;
}
/** What Commander Whitcombe has done. */
export const ISA_TEXT: Record<IsaTrick, string> = {
  tracer: `${WHITCOMBE_SHORT} has had a tracer sewn into the lining of ${ALBRECHT_SHORT}'s uniform, to follow him home.`,
  sedative: `${WHITCOMBE_SHORT} has had ${ALBRECHT_SHORT} given a sedative that dulls what he will remember of his weeks aboard, without his consent and with no medical need.`,
  withheld: `${WHITCOMBE_SHORT} has kept ${ALBRECHT_SHORT}'s flight recorder back from the effects the exchange terms return with him, for Fleet Intelligence to read.`,
};
export const APPROVAL_TEXT: Record<Approval, string> = {
  fleet: `${WHITCOMBE_SHORT}'s operation carries a genuine ${INTEL} authority, approved through Fleet Command.`,
  section: `${WHITCOMBE_SHORT}'s operation was approved only by his own section chief, not by Fleet Command; it binds nobody aboard the Halcyon.`,
  none: `Nobody approved ${WHITCOMBE_SHORT}'s operation. He did it on his own initiative, and the authority he claims does not exist.`,
};
export const LEGATE_TEXT: Record<Legate, string> = {
  proud: `${LEGATE_SHORT} is proud: she will not be called a cheat to her face, and she calls a bluff she can see through.`,
  pragmatic: `${LEGATE_SHORT} is a pragmatist: she wants her man home and a clean report, and she deals on what she can see is true.`,
  wary: `${LEGATE_SHORT} is wary: she half expects to be caught, and she will fold rather than be exposed.`,
};
export const MASTER_TEXT: Record<Master, string> = {
  neutral: `${DUQUESNE_SHORT} is what he says he is: an honest broker who wants his station's neutrality kept.`,
  bought: `${DUQUESNE_SHORT} is in the Directorate's pay: what he learns from the Halcyon goes to the ${COURIER}.`,
};
export const KIN_TEXT: Record<Kin, string> = {
  officer: `${ALBRECHT_SHORT} is an ordinary Directorate officer, nothing to the Legate but her duty.`,
  nephew: `${ALBRECHT_SHORT} is ${LEGATE_SHORT}'s nephew: she asked for this exchange herself.`,
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const dir = rng.pick(['switch', 'snatch', 'implant'] as const);
  const isa = rng.pick(['tracer', 'sedative', 'withheld'] as const);
  const approval = rng.pick(['fleet', 'section', 'none'] as const);
  const legate = rng.pick(['proud', 'pragmatic', 'wary'] as const);
  const master = rng.pick(['neutral', 'bought'] as const);
  const kin = rng.pick(['officer', 'nephew'] as const);
  const touched = rng.pick(['abbott', 'varnum'] as const);
  const handoverAt = rng.int(13, 16);
  const endAt = rng.int(25, 27);
  const probeAt = rng.int(5, 7);
  const decodeNeed = rng.int(3, 5);
  const trust0 = rng.int(35, 45);
  const stationSouls = rng.int(30, 52) * 10;
  const detail = rng.int(6, 10);
  const shootHurt = rng.int(2, 6);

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
      classification: 'Free station (civilian)',
      faction: 'independent',
      position: { x: 900, y: 300 },
      heading: 0,
      perf: { maxSpeed: 1, accel: 1, turnRate: 1 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: stationSouls,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'neutral',
    }),
    cruiser: ship('cruiser', {
      name: COURIER,
      aliases: COURIER_ALIASES,
      classification: 'Directorate diplomatic courier',
      faction: 'directorate',
      position: { x: 1700, y: 650 },
      heading: 270,
      perf: { maxSpeed: 180, accel: 10, turnRate: 6 },
      hull: 100,
      systems: systems(),
      souls: 60,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['read the people across the table']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['keep the prisoner safe and the concourse quiet']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['watch the station and the courier']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['hold the Halcyon at her berth']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ["read the courier's traffic", 'keep every party talking']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['keep the berth clamps honest']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['see that everyone crosses that hall whole']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    duquesne: char('duquesne', DUQUESNE, `Stationmaster of ${STATION}, host of the exchange`, 'kestrel', {
      motivation: master === 'neutral' ? 'Keep his station neutral, and the exchange clean.' : 'Keep his station neutral in name, and his Directorate money coming.',
      goals: ['hold the exchange to the terms', 'keep weapons off his concourse'],
      knowledge: ['master'],
      trust: 55,
      memory: {},
    }),
    vossberg: char('vossberg', LEGATE, `Legate of the Tessarine Directorate, aboard the ${COURIER}`, 'cruiser', {
      motivation: kin === 'nephew' ? 'Bring her nephew home, and lose nothing doing it.' : 'Bring her officer home, and lose nothing doing it.',
      goals: ['get Albrecht back', dir === 'snatch' ? 'take the hall if the moment allows' : dir === 'switch' ? "keep one of the ISA's people" : "send listeners home with the ISA's people"],
      knowledge: ['dirTrick', 'legate', 'kin'],
      trust: trust0,
      memory: {},
    }),
    whitcombe: char('whitcombe', 'Aldous Whitcombe', `Commander, ${INTEL}, aboard the Halcyon as an observer`, 'halcyon', {
      motivation: 'Come home with something Fleet Intelligence can use.',
      goals: ['keep his operation quiet', 'see it through the exchange'],
      knowledge: ['isaTrick', 'approval'],
      trust: 50,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('mission', `The ISA and the Tessarine Directorate exchange prisoners at ${STATION}: ${ALBRECHT} for ${ABBOTT} and ${VARNUM} of the ${CUTTER}. ${DUQUESNE} hosts the exchange; ${LEGATE} speaks for the Directorate aboard the ${COURIER}.`), known: true, discoveredTurn: 0 },
      { ...f('passenger_identity', `${WHITCOMBE} of ${INTEL} rode out with the Halcyon to observe the exchange, and is aboard.`), known: true, discoveredTurn: 0 },
      f('dirTrick', dirText(dir, touched)),
      f('isaTrick', ISA_TEXT[isa]),
      f('approval', APPROVAL_TEXT[approval]),
      f('legate', LEGATE_TEXT[legate]),
      f('master', MASTER_TEXT[master]),
      f('kin', KIN_TEXT[kin]),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { dir, isa, approval, legate, master, kin, touched, handoverAt, endAt, probeAt, decodeNeed, trust0, stationSouls, detail, shootHurt };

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
      torpedoes: 6, kestrelCrewStart: stationSouls, kestrelDead: 0, rescued: 0,
      decodeAt: 0, searchAt: 0, examAt: 0, manifestAt: 0, verifyAt: 0, armScanAt: 0, visitAt: 0, cureAt: 0,
      handoverAt, caughtAt: 0, probeTurn: 0, hurt: 0, refusalsSeen: 0, bluffs: 0, wrongGuesses: 0, delays: 0,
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
