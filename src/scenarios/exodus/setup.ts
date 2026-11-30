/**
 * Training Simulation 022: Exodus at Cinder Vale — seeded initial world state.
 * Everything here is original fiction.
 *
 * The crust of the colony world Cinder Vale is failing, and nine refugee ships are running for Sennet
 * Point, the one jump point still open. The point is closing. The fast ships will make it on their
 * own; the slowest cannot unless someone gives them a tow, and the Halcyon can tow only one ship at a
 * time. Two of the nine are lying: one about how many people she carries (to be first in line for the
 * Halcyon's tow), one about her cargo (she is slow because her hold is full, not because her drive is
 * failing). Cmdr. Marrow runs the convoy's order while the captain decides who gets the tow and who
 * waits.
 *
 * Seeded and hidden: how the point closes (on time, early, or early with a brief second opening that
 * only the science officer can find); which ship lies about her people and which about her cargo; the
 * cargo master's temper; the convoy's nerve; the ships' speeds and true counts.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the refugee convoy, Harbourmaster Edith Abernethy speaks
 * for it (contact A); 'cruiser' = the ore barge Mossback, the slowest and fullest ship, Master Hanne
 * Ilves (contact B). The other seven ships are state, not engine ships. No passenger.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'exodus-cinder-vale';
export const SCENARIO_TITLE = 'Training Simulation 022: Exodus at Cinder Vale';
export const SCENARIO_VERSION = '1.0.0';

/** How Sennet Point closes. */
export type Window = 'steady' | 'failing' | 'echo';
/** The cargo master's temper when caught: gives way, or bargains for a record of his loss. */
export type CargoTemper = 'yields' | 'bargains';
/** The convoy's nerve. */
export type Nerve = 'steady' | 'brittle';

export const COLONY = 'Cinder Vale';
export const POINT = 'Sennet Point';
export const SHELTER = 'Lantry';
export const ABERNETHY = 'Harbourmaster Edith Abernethy';
export const ABERNETHY_SHORT = 'Harbourmaster Abernethy';
export const ILVES = 'Master Hanne Ilves';
export const HALCYON_SOULS = 212;
/** Distance to the point, in convoy units; every ship starts at 0. */
export const DIST = 100;
/** When the colony's survey office says the point will close. */
export const ANNOUNCED = 24;
/** The Halcyon's tow speed (units a minute), and with a loaded hold in tow. */
export const TOW = 6;
export const TOW_HEAVY = 5;

export const SHIP_KEYS = ['mossback', 'clementine', 'dovetail', 'juniper', 'fairisle', 'wayfarer', 'hollyhock', 'tinker', 'plough'] as const;
export type ShipKey = (typeof SHIP_KEYS)[number];
/** Ships that may be one of the two liars. */
export const LIAR_POOL: readonly ShipKey[] = ['juniper', 'hollyhock', 'tinker', 'plough'];

export const SHIP_NAME: Record<ShipKey, string> = {
  mossback: 'Mossback', clementine: 'Clementine', dovetail: 'Dovetail', juniper: 'Juniper', fairisle: 'Fair Isle', wayfarer: 'Wayfarer', hollyhock: 'Hollyhock', tinker: "Tinker's Luck", plough: 'Ploughshare',
};
export const SHIP_WORD: Record<ShipKey, RegExp> = {
  mossback: /\b(mossback|the barge|ore barge|ilves|hanne)\b/,
  clementine: /\bclementine\b/,
  dovetail: /\bdovetail\b/,
  juniper: /\bjuniper\b/,
  fairisle: /\bfair ?isle\b/,
  wayfarer: /\bwayfarer\b/,
  hollyhock: /\bhollyhock\b/,
  tinker: /\btinker'?s?( luck)?\b/,
  plough: /\b(plough ?share|plow ?share)\b/,
};
/** Each ship's master: character id and name. */
export const MASTER: Record<ShipKey, { id: string; name: string }> = {
  mossback: { id: 'ilves', name: ILVES },
  clementine: { id: 'pryce', name: 'Master Aled Pryce' },
  dovetail: { id: 'holm', name: 'Master Sunniva Holm' },
  juniper: { id: 'tremaine', name: 'Master Cass Tremaine' },
  fairisle: { id: 'lindsay', name: 'Master Neve Lindsay' },
  wayfarer: { id: 'doyle', name: 'Master Ruairi Doyle' },
  hollyhock: { id: 'sandvik', name: 'Master Imke Sandvik' },
  tinker: { id: 'merriman', name: 'Master Gus Merriman' },
  plough: { id: 'arkwright', name: 'Master Delphine Arkwright' },
};

export interface ExodusVariant {
  window: Window;
  /** Turn the point closes. */
  closeAt: number;
  /** Turn a brief second opening begins (echo only; otherwise 0), and its last turn. */
  echoAt: number;
  echoEnd: number;
  soulLiar: ShipKey;
  cargoLiar: ShipKey;
  cargoTemper: CargoTemper;
  nerve: Nerve;
  speed: Record<ShipKey, number>;
  souls: Record<ShipKey, number>;
  claim: Record<ShipKey, number>;
  /** Killed if the formation breaks at the point. */
  stampedeToll: number;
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
  kestrelLead: 'abernethy',
  cruiserLead: 'ilves',
  passenger: null,
  kestrelRepair: 'engines',
  kestrelRepairWords: ['their drives', 'convoy drives'],
};

export const CONVOY_ALIASES = ['convoy', 'the convoy', 'refugee convoy', 'the refugees', 'refugees', 'refugee ships', 'harbourmaster', 'harbormaster', 'abernethy', 'edith abernethy', 'harbourmaster abernethy', 'the harbourmaster'];
export const MOSSBACK_ALIASES = ['mossback', 'the mossback', 'barge', 'the barge', 'ore barge', 'the ore barge', 'ilves', 'master ilves', 'hanne ilves'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);
const num = (x: unknown, d: number) => (Number.isFinite(Number(x)) && x !== undefined && x !== null && x !== '' ? Number(x) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function exo(s: WorldState): ExodusVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  const speed = {} as Record<ShipKey, number>;
  const souls = {} as Record<ShipKey, number>;
  const claim = {} as Record<ShipKey, number>;
  for (const k of SHIP_KEYS) {
    speed[k] = num(e[`v_${k}`], 6);
    souls[k] = num(e[`n_${k}`], 200);
    claim[k] = num(e[`c_${k}`], souls[k]);
  }
  return {
    window: pickOf(e.window, ['steady', 'failing', 'echo'] as const, 'steady'),
    closeAt: num(e.closeAt, ANNOUNCED),
    echoAt: num(e.echoAt, 0),
    echoEnd: num(e.echoEnd, 0),
    soulLiar: pickOf(e.soulLiar, SHIP_KEYS, 'juniper'),
    cargoLiar: pickOf(e.cargoLiar, SHIP_KEYS, 'tinker'),
    cargoTemper: pickOf(e.cargoTemper, ['yields', 'bargains'] as const, 'yields'),
    nerve: pickOf(e.nerve, ['steady', 'brittle'] as const, 'steady'),
    speed,
    souls,
    claim,
    stampedeToll: num(e.stampedeToll, 40),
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
  const window = rng.pick(['steady', 'failing', 'echo'] as const);
  const soulLiar = rng.pick(LIAR_POOL);
  const cargoLiar = rng.pick(LIAR_POOL.filter((k) => k !== soulLiar));
  const cargoTemper = rng.pick(['yields', 'bargains'] as const);
  const nerve = rng.pick(['steady', 'brittle'] as const);
  const closeAt = window === 'steady' ? ANNOUNCED : window === 'failing' ? 20 : 22;
  const echoAt = window === 'echo' ? rng.int(25, 26) : 0;
  const echoEnd = echoAt ? echoAt + 1 : 0;
  const fastPool = [5, 6, 7, 7, 8, 8];
  // A seeded shuffle of the fast ships' speeds.
  for (let i = fastPool.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [fastPool[i], fastPool[j]] = [fastPool[j], fastPool[i]];
  }
  const mossbackSouls = rng.int(56, 64) * 10;
  const liarSouls = rng.int(12, 19) * 10;
  const liarClaim = mossbackSouls + rng.int(4, 8) * 10;
  const cargoSouls = rng.int(40, 70);
  const otherSouls = Array.from({ length: 6 }, () => rng.int(15, 32) * 10);
  const stampedeToll = rng.int(30, 60);

  const speed = {} as Record<ShipKey, number>;
  const souls = {} as Record<ShipKey, number>;
  const claim = {} as Record<ShipKey, number>;
  let fi = 0;
  for (const k of SHIP_KEYS) {
    if (k === 'mossback') {
      speed[k] = 3;
      souls[k] = mossbackSouls;
    } else if (k === soulLiar) {
      speed[k] = 4;
      souls[k] = liarSouls;
    } else if (k === cargoLiar) {
      speed[k] = 4;
      souls[k] = cargoSouls;
    } else {
      speed[k] = fastPool[fi];
      souls[k] = otherSouls[fi];
      fi++;
    }
    claim[k] = k === soulLiar ? liarClaim : souls[k];
  }
  const total = SHIP_KEYS.reduce((a, k) => a + souls[k], 0);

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
      name: 'Cinder Vale convoy',
      aliases: CONVOY_ALIASES,
      classification: 'Civilian refugee convoy',
      faction: 'independent',
      position: { x: 1400, y: 600 },
      heading: 0,
      perf: { maxSpeed: 0, accel: 0, turnRate: 0 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0), jumpDrive: sysOf(0, 0) }),
      shields: { raised: false, strength: 0 },
      weapons: { state: 'safe', target: null },
      souls: total - souls.mossback,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'neutral',
    }),
    cruiser: ship('cruiser', {
      name: 'Mossback',
      aliases: MOSSBACK_ALIASES,
      classification: 'Civilian ore barge (refugee transport)',
      faction: 'independent',
      position: { x: -1200, y: -500 },
      heading: 0,
      perf: { maxSpeed: 0, accel: 0, turnRate: 0 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0), jumpDrive: sysOf(0, 0) }),
      shields: { raised: false, strength: 0 },
      weapons: { state: 'safe', target: null },
      souls: mossbackSouls,
      containment: 100,
      detected: true,
      scanLevel: 2,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['keep the convoy in order', 'know who can make the point and who cannot']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['keep the formation clear at the point']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['understand how the point is closing']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['get the Halcyon through with whatever she is towing']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['keep nine ships talking to one another']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['keep the tractor holding']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['keep sickbay ready for anyone brought aboard']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    abernethy: char('abernethy', ABERNETHY, `Harbourmaster of ${COLONY}, speaking for the convoy`, 'kestrel', {
      motivation: 'Get every ship out. She signed every one of them out of the harbour herself.',
      goals: ['keep the convoy together', 'be told the truth about who will make it'],
      trust: 55,
      memory: {},
    }),
  };
  for (const k of SHIP_KEYS) {
    const m = MASTER[k];
    const shipId: ShipId = k === 'mossback' ? 'cruiser' : 'kestrel';
    const liar = k === soulLiar ? 'souls' : k === cargoLiar ? 'cargo' : '';
    characters[m.id] = char(m.id, m.name, `Master of the ${SHIP_NAME[k]}`, shipId, {
      motivation: liar === 'souls' ? 'Get her people the tow, whatever it takes to be first in line.' : liar === 'cargo' ? 'Get through with the cargo his company sent out in her hold.' : 'Get her people through.',
      goals: ['reach the point before it closes'],
      knowledge: liar ? [liar === 'souls' ? 'soulLie' : 'cargoLie'] : [],
      trust: 50,
      memory: {},
    });
  }

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('exodus', `${COLONY}'s crust is failing. Nine refugee ships are running for ${POINT}, which the colony's survey office says will close in ${ANNOUNCED} minutes. The slowest cannot make it alone.`), known: true, discoveredTurn: 0 },
      f('board', 'Cmdr. Marrow has the convoy board: which ships make the point on their own, which do not, and by how much.'),
      f('window', `How ${POINT} is really closing.`),
      f('echo', `${POINT} will open once more, briefly, after it closes.`),
      f('soulLie', `The ${SHIP_NAME[soulLiar]} carries ${souls[soulLiar]} people, not the ${liarClaim} her master claims.`),
      f('cargoLie', `The ${SHIP_NAME[cargoLiar]}'s drive is sound. She is slow because her hold is full of refinery cores.`),
      ...SHIP_KEYS.map((k) => f(`count_${k}`, `The ${SHIP_NAME[k]} carries ${souls[k]} people.`)),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { window, closeAt, echoAt, echoEnd, soulLiar, cargoLiar, cargoTemper, nerve, stampedeToll };
  for (const k of SHIP_KEYS) {
    extra[`v_${k}`] = speed[k];
    extra[`n_${k}`] = souls[k];
    extra[`c_${k}`] = claim[k];
  }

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
    relations: { tension: 10, trustConcordDirectorate: 40 },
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
      torpedoes: 6, kestrelCrewStart: total - mossbackSouls, kestrelDead: 0, rescued: 0,
      fear: 20, towing: -1, towAt: 0, pendingChain: 0, lastCalm: -9, dead: 0,
      ...Object.fromEntries(SHIP_KEYS.map((k) => [`pos_${k}`, 0])),
      ...Object.fromEntries(SHIP_KEYS.map((k) => [`tower_${k}`, -1])),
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
