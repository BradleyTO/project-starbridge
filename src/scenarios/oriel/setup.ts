/**
 * Training Simulation 025: Shards of Oriel — seeded initial world state.
 * Everything here is original fiction.
 *
 * ISA archaeologists under Dr. Julian Prentice have found a pre-human archive in a cavern on Oriel, a
 * moon both the ISA and the Tessarine Directorate claim: a lattice of crystal shards older than any
 * people either power knows. The Directorate science vessel Axiom has arrived with soldiers aboard,
 * and since she came the archive has begun to wake. Nobody knows what it is. It may be a library, or
 * it may be a machine.
 *
 * The captain has to rely on Lt. Varga to find out what is waking, and on what she can and cannot yet
 * say, before acting on it; and to decide how far to trust a rival's scientist and her readings.
 *
 * Seeded and hidden: what the archive is (a library waking to be read, which must be left alone; a
 * machine drawing on the moon's tides toward a discharge that will kill anyone in the cavern; or a
 * library whose own store is dying, which needs power or a recording before it goes dark); the
 * Directorate savant's loyalties (a scholar who shares honestly once the ISA shares, a loyal officer
 * who shares only with her Major's leave, or an agent whose deep scan is doctored); the Major's orders
 * (bring it home, observe, or destroy it rather than let the ISA have it); whether Varga's first lean
 * on half the evidence is right; when the archive crests; when the Major's soldiers move; when
 * Dr. Prentice means to cut a sample; how long the dig team needs to get out; how long Varga needs to
 * read the pulses; the size of the dig team and of the soldiers' detail.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the ISA dig lander Lapwing at the cavern, Dr. Julian
 * Prentice (contact A); 'cruiser' = the Directorate science vessel Axiom, Savant Margarethe Falk, with
 * Major Joachim Steiner commanding the soldiers aboard (contact B). No passenger.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'shards-of-oriel';
export const SCENARIO_TITLE = 'Training Simulation 025: Shards of Oriel';
export const SCENARIO_VERSION = '1.0.0';

/** What the archive really is. */
export type Nature = 'library' | 'engine' | 'failing';
/** Savant Falk's loyalties. */
export type Savant = 'scholar' | 'loyal' | 'agent';
/** Major Steiner's orders. */
export type Orders = 'secure' | 'observe' | 'deny';

export const MOON = 'Oriel';
export const LANDER = 'Lapwing';
export const AXIOM = 'Axiom';
export const PRENTICE = 'Dr. Julian Prentice';
export const PRENTICE_SHORT = 'Dr. Prentice';
export const FALK = 'Savant Margarethe Falk';
export const FALK_SHORT = 'Savant Falk';
export const STEINER = 'Major Joachim Steiner';
export const STEINER_SHORT = 'Major Steiner';
export const HALCYON_SOULS = 212;

export interface OrielVariant {
  nature: Nature;
  savant: Savant;
  orders: Orders;
  /** Whether Varga's lean, on half the evidence, points the right way. */
  lean: 'right' | 'wrong';
  /** Minute the archive crests (the discharge, the end of its wake, or its death). */
  crestAt: number;
  /** Minute the Major's soldiers act on their orders. */
  moveAt: number;
  /** Minute Dr. Prentice cuts a sample shard unless told not to. */
  sampleAt: number;
  /** Minutes the dig team needs to get out of the cavern. */
  evacTurns: number;
  /** Minutes Varga needs to read the pulses (one with boosted sensors). */
  readTurns: number;
  /** People in the dig team, and in the soldiers' detail. */
  team: number;
  soldiers: number;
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
  kestrelLead: 'prentice',
  cruiserLead: 'falk',
  passenger: null,
  kestrelRepair: 'sensors',
  kestrelRepairWords: ['dig camp', 'camp generator', 'lander generator'],
};

export const LANDER_ALIASES = ['lapwing', 'the lapwing', 'dig lander', 'the dig lander', 'lander', 'the lander', 'dig camp', 'the dig camp', 'dig team', 'the dig team', 'prentice', 'dr prentice', 'dr. prentice', 'doctor prentice', 'julian prentice', 'the archaeologists'];
export const AXIOM_ALIASES = ['axiom', 'the axiom', 'science vessel', 'the science vessel', 'directorate ship', 'the directorate ship', 'directorate vessel', 'the directorate vessel', 'falk', 'savant falk', 'the savant', 'margarethe falk', 'steiner', 'major steiner', 'the major', 'joachim steiner'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function orl(s: WorldState): OrielVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  return {
    nature: pickOf(e.nature, ['library', 'engine', 'failing'] as const, 'library'),
    savant: pickOf(e.savant, ['scholar', 'loyal', 'agent'] as const, 'scholar'),
    orders: pickOf(e.orders, ['secure', 'observe', 'deny'] as const, 'observe'),
    lean: pickOf(e.lean, ['right', 'wrong'] as const, 'right'),
    crestAt: Number(e.crestAt ?? 17),
    moveAt: Number(e.moveAt ?? 12),
    sampleAt: Number(e.sampleAt ?? 10),
    evacTurns: Number(e.evacTurns ?? 2),
    readTurns: Number(e.readTurns ?? 2),
    team: Number(e.team ?? 8),
    soldiers: Number(e.soldiers ?? 10),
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

/** What the pulses show (Varga's first reading): a library answers the people near it; the others keep their own clock. */
export const RHYTHM_TEXT: Record<Nature, string> = {
  library: "The archive's pulses answer the people near it: they quicken when the dig team moves and settle when they keep still.",
  engine: "The archive's pulses keep their own clock, regular and climbing, whatever anyone near it does.",
  failing: "The archive's pulses keep their own clock, regular and climbing, whatever anyone near it does.",
};
/** What the instruments on the shards show (the second reading): a dying store, or power drawn from outside. */
export const SOURCE_TEXT: Record<Nature, string> = {
  library: 'The archive is drawing its power from outside itself.',
  engine: 'The archive is drawing its power from outside itself.',
  failing: 'The archive is running on a store of its own, and the store is nearly spent.',
};
export const NATURE_TEXT: Record<Nature, string> = {
  library: "Lt. Varga's finding: the archive is a library. It is waking because people are near it, to be read, and it will settle again whole if it is left alone. Cutting it, or pouring power into it, while it wakes will shatter it.",
  engine: "Lt. Varga's finding: the archive is a machine, not a library. It is drawing on the strain in the moon's crust toward a discharge when it crests; anyone in the cavern then will be killed. Afterwards it will sleep again. One shard, the tuning shard, governs it.",
  failing: "Lt. Varga's finding: the archive is a library that is dying. Its own store is nearly spent, and it is waking to give up what it holds before it goes dark when it crests. Power from outside could keep it; a recording could keep what it says.",
};
export const ORDERS_TEXT: Record<Orders, string> = {
  secure: "Major Steiner's orders are to bring the archive home to the Directorate, whatever it is.",
  observe: "Major Steiner's orders are to observe and report, and to take nothing by force.",
  deny: "Major Steiner's orders are that if the Directorate cannot have the archive, nobody shall: he is to destroy it rather than leave it to the ISA.",
};
/** What the Axiom's deep scan says. An agent's is doctored to say "machine", to get the ISA off the moon. */
export const theirClaim = (v: Pick<OrielVariant, 'nature' | 'savant'>): Nature => (v.savant === 'agent' ? 'engine' : v.nature);
export const THEIRS_TEXT: Record<Nature, string> = {
  library: "The Axiom's deep scan reads the archive as a library, waking to be read.",
  engine: "The Axiom's deep scan reads the archive as a machine drawing on the moon's tides toward a discharge.",
  failing: "The Axiom's deep scan reads the archive as a library whose own store is failing.",
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const nature = rng.pick(['library', 'engine', 'failing'] as const);
  const savant = rng.pick(['scholar', 'loyal', 'agent'] as const);
  const orders = rng.pick(['secure', 'observe', 'deny'] as const);
  const lean = rng.pick(['right', 'wrong'] as const);
  const crestAt = rng.int(16, 19);
  const moveAt = crestAt - rng.int(4, 6);
  const sampleAt = rng.int(8, 11);
  const evacTurns = rng.int(1, 2);
  const readTurns = rng.int(2, 3);
  const team = rng.int(6, 11);
  const soldiers = rng.int(8, 14);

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
      name: LANDER,
      aliases: LANDER_ALIASES,
      classification: 'ISA survey lander',
      faction: 'concord',
      position: { x: 2600, y: -1400 },
      heading: 90,
      perf: { maxSpeed: 40, accel: 4, turnRate: 6 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      souls: team,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'friendly',
    }),
    cruiser: ship('cruiser', {
      name: AXIOM,
      aliases: AXIOM_ALIASES,
      classification: 'Directorate science vessel',
      faction: 'directorate',
      position: { x: 26000, y: 9000 },
      heading: 200,
      perf: { maxSpeed: 180, accel: 9, turnRate: 5 },
      hull: 100,
      systems: systems(),
      souls: 40 + soldiers,
      containment: 100,
      detected: true,
      scanLevel: 1,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['keep the dig team safe', 'keep the Directorate talking']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['watch the soldiers aboard the Axiom']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['find out what the archive is before anyone acts on it', 'say plainly what she knows and what she does not']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['hold the Halcyon over the dig']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['keep the line to the Axiom open']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['have power ready for the dig if it is wanted']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['keep sickbay ready for the dig team']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    prentice: char('prentice', PRENTICE, `Lead archaeologist, ISA dig team on ${MOON}`, 'kestrel', {
      motivation: 'Prove that the archive is a library, and be the one who reads it.',
      goals: ['cut a sample shard to prove what it is', 'keep the find for the ISA'],
      knowledge: [],
      trust: 60,
      memory: {},
    }),
    falk: char('falk', FALK, `Senior scientist aboard the ${AXIOM}`, 'cruiser', {
      motivation: savant === 'scholar' ? 'Understand the archive, whoever owns it.' : savant === 'loyal' ? 'Serve the Directorate, and keep her Major\'s confidence.' : 'Get the ISA off the moon so that the Directorate can take the archive.',
      goals: ['study the archive', savant === 'agent' ? 'see the ISA leave Oriel' : 'keep the find intact'],
      knowledge: ['theirs'],
      trust: savant === 'scholar' ? 50 : 40,
      memory: {},
    }),
    steiner: char('steiner', STEINER, `Commanding the soldiers aboard the ${AXIOM}`, 'cruiser', {
      motivation: orders === 'secure' ? 'Bring the archive home, as ordered.' : orders === 'observe' ? 'Watch, report, and bring his soldiers home.' : 'Make sure the ISA does not keep the archive.',
      goals: ['carry out his orders', 'bring his soldiers home'],
      knowledge: ['orders'],
      trust: 35,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('find', `ISA archaeologists under ${PRENTICE} have found a pre-human archive, a lattice of crystal shards, in a cavern on ${MOON}, a moon both the ISA and the Tessarine Directorate claim. Since the Directorate science vessel ${AXIOM} arrived with soldiers aboard, it has begun to wake.`), known: true, discoveredTurn: 0 },
      f('rhythm', RHYTHM_TEXT[nature]),
      f('source', SOURCE_TEXT[nature]),
      f('nature', NATURE_TEXT[nature]),
      f('theirs', THEIRS_TEXT[theirClaim({ nature, savant })]),
      f('doctored', "The Axiom's deep scan does not match the Halcyon's own readings. Someone aboard her altered it."),
      f('orders', ORDERS_TEXT[orders]),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { nature, savant, orders, lean, crestAt, moveAt, sampleAt, evacTurns, readTurns, team, soldiers };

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
      torpedoes: 6, kestrelCrewStart: team, kestrelDead: 0, rescued: 0,
      e1At: 0, e2At: 0, interceptAt: 0, evacAt: 0, powerAt: 0, tuneAt: 0, recordAt: 0, chargesAt: 0,
      teamIn: 1, soldiersIn: 0, teamDead: 0, soldiersDead: 0, leanOn: 0, escalated: 0,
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
