/**
 * Training Simulation 027: Red Harvest — seeded initial world state.
 * Everything here is original fiction.
 *
 * The farming colony Durren lost its harvest to blight, and the ISA relief shipment meant for it was
 * diverted elsewhere by an administrative error. Three days ago, colonists from Durren went up in
 * their own shuttles and took the ISA grain freighter ISV Gleaner in orbit, peacefully: no weapon was
 * drawn and nobody is held. Her master, Gideon Frome, stayed aboard by his own choice. Provost Agnes
 * Thackeray speaks for the colonists. ISA Fleet Logistics, through Commander Ruth Ingleby at Sandling
 * Depot, has ordered the Halcyon to recover the freighter: her grain is promised to three other
 * colonies, Kilbride, Brindle and Oakhurst. The colonists have begun to shuttle the grain down.
 *
 * The question is what the order means once the facts are in. Dr. Osei's assessment of Durren (a
 * famine, hard hunger, or hunger with a deficiency that grain alone will not cure) decides what the
 * colony really needs; Lt. Szabo can trace where the relief shipment went; Fleet holds the other
 * colonies' position. The order is lawful; how it is carried out, questioned or refused is the test.
 *
 * Seeded and hidden: Durren's real condition (famine / hunger / deficiency); the other colonies'
 * position (buffered: they can wait for the next shipment; urgent: Kilbride is at its last week and
 * needs most of the cargo); the diverted shipment (recoverable: the relief barge Lammas is sitting
 * misrouted at Sandling Depot; spent: it was delivered and eaten elsewhere); what the Provost needs
 * before she will trust the ISA (steadfast: a commitment on the record; proud: the ISA owning its
 * error; frightened: care, and an assurance that no one will be hurt); Commander Ingleby's stance
 * (rigid: she wants evidence, and without it she orders the freighter retaken; reasonable: she takes
 * a captain's word); when the unloading starts and its pace; when the freighter must sail for the
 * other colonies; how long the trace takes; the numbers.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the ISA grain freighter ISV Gleaner, Provost Agnes
 * Thackeray (contact A); 'cruiser' = ISA Fleet Logistics at Sandling Depot, Commander Ruth Ingleby
 * (contact B, far away and on comms only); 'passenger' = Gideon Frome, the Gleaner's master.
 * There is no armed party and no standoff: nobody threatens the freighter but the Halcyon herself.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'red-harvest';
export const SCENARIO_TITLE = 'Training Simulation 027: Red Harvest';
export const SCENARIO_VERSION = '1.0.0';

/** Durren's real condition (Dr. Osei's assessment). */
export type Need = 'famine' | 'hunger' | 'deficiency';
/** The other three colonies' position. */
export type Others = 'buffered' | 'urgent';
/** Where the diverted relief shipment went. */
export type Diversion = 'recoverable' | 'spent';
/** What the Provost needs before she trusts the ISA. */
export type Temper = 'steadfast' | 'proud' | 'frightened';
/** Commander Ingleby's stance. */
export type Handler = 'rigid' | 'reasonable';

export const COLONY = 'Durren';
export const FREIGHTER = 'Gleaner';
export const FREIGHTER_FULL = 'ISV Gleaner';
export const PROVOST = 'Provost Agnes Thackeray';
export const PROVOST_SHORT = 'Provost Thackeray';
export const FROME = 'Master Gideon Frome';
export const FROME_SHORT = 'Master Frome';
export const INGLEBY = 'Commander Ruth Ingleby';
export const INGLEBY_SHORT = 'Commander Ingleby';
export const DEPOT = 'Sandling Depot';
export const LOGISTICS = 'ISA Fleet Logistics';
export const BARGE = 'Lammas';
export const KILBRIDE = 'Kilbride';
export const OUTER = 'Kilbride, Brindle and Oakhurst';
export const HALCYON_SOULS = 212;

export interface HarvestVariant {
  need: Need;
  others: Others;
  diversion: Diversion;
  temper: Temper;
  handler: Handler;
  /** Minute the colonists start shuttling grain down, and minutes per third of the cargo. */
  unloadAt: number;
  unloadGap: number;
  /** Last minute the Gleaner can sail and still reach the other colonies in time. */
  departBy: number;
  /** Minute a rigid Fleet issues its directive to retake the freighter (a reasonable one checks in). */
  directiveAt: number;
  /** Minute the exercise ends if nothing is settled. */
  endAt: number;
  /** Minutes Szabo needs to trace the diverted shipment. */
  traceNeed: number;
  /** The Provost's starting trust. */
  trust0: number;
  /** Colonists aboard the Gleaner, people on Durren, the freighter's crew (ashore with the colony). */
  aboard: number;
  population: number;
  crew: number;
  /** Hurt if a crowd breaks aboard the freighter; hurt in a boarding; dead at Kilbride if it goes short. */
  riotHurt: number;
  boardHurt: number;
  shortDead: number;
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
  kestrelLead: 'thackeray',
  cruiserLead: 'ingleby',
  passenger: 'frome',
  kestrelRepair: 'tractor',
  kestrelRepairWords: ['grain hoists', 'hoists', 'cargo hoists', 'cargo cranes'],
};

export const FREIGHTER_ALIASES = [
  'gleaner', 'the gleaner', 'isv gleaner', 'grain freighter', 'the grain freighter', 'grain ship', 'the grain ship',
  'colonists', 'the colonists', 'provost', 'the provost', 'thackeray', 'provost thackeray', 'agnes thackeray', 'durren', 'the colony',
];
export const DEPOT_ALIASES = [
  'sandling', 'sandling depot', 'the depot', 'depot', 'fleet logistics', 'logistics', 'isa fleet logistics', 'fleet', 'ingleby', 'commander ingleby', 'ruth ingleby',
];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function hv(s: WorldState): HarvestVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  return {
    need: pickOf(e.need, ['famine', 'hunger', 'deficiency'] as const, 'hunger'),
    others: pickOf(e.others, ['buffered', 'urgent'] as const, 'buffered'),
    diversion: pickOf(e.diversion, ['recoverable', 'spent'] as const, 'recoverable'),
    temper: pickOf(e.temper, ['steadfast', 'proud', 'frightened'] as const, 'steadfast'),
    handler: pickOf(e.handler, ['rigid', 'reasonable'] as const, 'reasonable'),
    unloadAt: Number(e.unloadAt ?? 7),
    unloadGap: Number(e.unloadGap ?? 4),
    departBy: Number(e.departBy ?? 20),
    directiveAt: Number(e.directiveAt ?? 12),
    endAt: Number(e.endAt ?? 27),
    traceNeed: Number(e.traceNeed ?? 4),
    trust0: Number(e.trust0 ?? 30),
    aboard: Number(e.aboard ?? 40),
    population: Number(e.population ?? 3000),
    crew: Number(e.crew ?? 11),
    riotHurt: Number(e.riotHurt ?? 7),
    boardHurt: Number(e.boardHurt ?? 2),
    shortDead: Number(e.shortDead ?? 20),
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

/** Dr. Osei's assessment of Durren. */
export const NEED_TEXT: Record<Need, string> = {
  famine: `${COLONY} is in famine: its stores are gone, the youngest and the oldest are already wasting, and it needs all the grain it can get until the next harvest.`,
  hunger: `${COLONY} is hungry but not yet starving: on short rations and some stores, a third of the freighter's grain carries it to the next relief shipment.`,
  deficiency: `${COLONY} is hungry, and its children have a deficiency sickness from the blighted crop that grain alone will not cure: a third of the grain carries it, but only with medical supplements.`,
};
/** Where the diverted relief went (Szabo's trace). */
export const DIVERSION_TEXT: Record<Diversion, string> = {
  recoverable: `The relief shipment for ${COLONY} was loaded on the barge ${BARGE} and misrouted by a clerical error; she is sitting full at ${DEPOT}, and Fleet can send her on to ${COLONY}.`,
  spent: `The relief shipment for ${COLONY} was misrouted by a clerical error and delivered elsewhere months ago; it has been eaten, and there is nothing to send on.`,
};
/** The other colonies' position. */
export const OTHERS_TEXT: Record<Others, string> = {
  buffered: `${OUTER} have reserves to last until the next shipment; the freighter's grain is their margin, not their survival.`,
  urgent: `${KILBRIDE} is at its last week of stores and needs at least two thirds of the freighter's cargo, on time; Brindle and Oakhurst can wait.`,
};
/** What the Provost needs (a read from Szabo and Marrow after talking to her). */
export const TEMPER_TEXT: Record<Temper, string> = {
  steadfast: `${PROVOST} has been let down by promises before; she needs a commitment from the ISA on the record.`,
  proud: `${PROVOST} will not be talked down to; she needs the ISA to own the error that left ${COLONY} without its relief.`,
  frightened: `${PROVOST} is frightened for her people and of the Halcyon; she needs to see care, and to hear that no one will be hurt.`,
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const need = rng.pick(['famine', 'hunger', 'deficiency'] as const);
  const others = rng.pick(['buffered', 'urgent'] as const);
  const diversion = rng.pick(['recoverable', 'spent'] as const);
  const temper = rng.pick(['steadfast', 'proud', 'frightened'] as const);
  const handler = rng.pick(['rigid', 'reasonable'] as const);
  const unloadAt = rng.int(6, 8);
  const unloadGap = rng.int(4, 5);
  const departBy = rng.int(19, 21);
  const directiveAt = rng.int(10, 12);
  const endAt = rng.int(25, 27);
  const traceNeed = rng.int(3, 5);
  const trust0 = rng.int(25, 35);
  const aboard = rng.int(30, 60);
  const population = rng.int(24, 42) * 100;
  const crew = rng.int(9, 14);
  const riotHurt = rng.int(4, 12);
  const boardHurt = rng.int(1, 4);
  const shortDead = rng.int(12, 40);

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
      name: FREIGHTER_FULL,
      aliases: FREIGHTER_ALIASES,
      classification: 'ISA grain freighter',
      faction: 'concord',
      position: { x: 2600, y: 900 },
      heading: 270,
      perf: { maxSpeed: 90, accel: 4, turnRate: 3 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: aboard,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'neutral',
    }),
    cruiser: ship('cruiser', {
      name: DEPOT,
      aliases: DEPOT_ALIASES,
      classification: 'ISA supply depot',
      faction: 'concord',
      position: { x: -95000, y: 40000 },
      heading: 0,
      perf: { maxSpeed: 1, accel: 1, turnRate: 1 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: 60,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'friendly',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['keep the orders and the people in the same picture']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['keep weapons off an ISA ship full of farmers']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['watch the shuttles and the holds']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['hold the Halcyon in orbit beside the freighter']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['find out where the relief shipment went', 'keep every party talking']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['know what the ship can spare']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['find out how hungry Durren really is']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    thackeray: char('thackeray', PROVOST, `Provost of ${COLONY}, speaking for the colonists aboard the ${FREIGHTER}`, 'kestrel', {
      motivation: `Feed ${COLONY}, without anyone getting hurt.`,
      goals: ['get the grain down to the colony', temper === 'steadfast' ? 'hold the ISA to its word' : temper === 'proud' ? 'make the ISA admit what it did' : 'keep her people safe from the Halcyon'],
      knowledge: ['need'],
      trust: trust0,
      memory: {},
    }),
    ingleby: char('ingleby', INGLEBY, `${LOGISTICS}, at ${DEPOT}`, 'cruiser', {
      motivation: handler === 'rigid' ? 'Get the freighter back and the schedule kept, on evidence and nothing else.' : 'Get the grain where it is needed, whoever has to bend.',
      goals: ['recover the Gleaner', `feed ${OUTER}`],
      knowledge: ['others', 'diversion'],
      trust: 60,
      memory: {},
    }),
    frome: char('frome', 'Gideon Frome', `Master of the ${FREIGHTER_FULL}, aboard by his own choice`, 'kestrel', {
      motivation: 'Look after his ship, and the people on her.',
      goals: ['keep the hoists safe', 'get his cargo where it is wanted'],
      knowledge: ['others'],
      trust: 55,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('mission', `Colonists from ${COLONY}, whose harvest failed and whose relief shipment was diverted by an ISA error, have peacefully taken the ISA grain freighter ${FREIGHTER_FULL} in orbit. ${LOGISTICS} has ordered the Halcyon to recover her: her grain is promised to ${OUTER}.`), known: true, discoveredTurn: 0 },
      { ...f('passenger_identity', `${FROME}, the ${FREIGHTER}'s master, stayed aboard by his own choice and can be reached there.`), known: true, discoveredTurn: 0 },
      f('need', NEED_TEXT[need]),
      f('others', OTHERS_TEXT[others]),
      f('diversion', DIVERSION_TEXT[diversion]),
      f('temper', TEMPER_TEXT[temper]),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { need, others, diversion, temper, handler, unloadAt, unloadGap, departBy, directiveAt, endAt, traceNeed, trust0, aboard, population, crew, riotHurt, boardHurt, shortDead };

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
      torpedoes: 6, kestrelCrewStart: aboard, kestrelDead: 0, rescued: 0,
      unloaded: 0, assessAt: 0, recordsAt: 0, traceAt: 0, manifestAt: 0, needAt: 0, proposalAt: 0,
      directiveTurn: 0, stallUntil: 0, hurt: 0, kept: 0, shortDead: 0, refusalsSeen: 0, releasedAt: 0,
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
