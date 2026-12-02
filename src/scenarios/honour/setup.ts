/**
 * Training Simulation 024: Honour Bound — seeded initial world state.
 * Everything here is original fiction.
 *
 * The Saradai are an independent clan people who live aboard their ships. Captain Emrys Idaro of the
 * clan courser Stormcairn believes the Halcyon has insulted his people, and he has called the old
 * test, the tilting: two ships run at each other down a lane before a witness. Refuse, and the
 * Saradai close their space to the ISA for a generation. His ship is smaller, but he means it.
 *
 * Nobody outside the Saradai knows what the tilting really asks of a ship. "The one who breaks is
 * shamed," says Idaro, and Lt. Szabo can hear that the word he uses is older and stranger than
 * "turn". The captain has to learn the other people's rules, and judge the man, before the run.
 *
 * Seeded and hidden: what the custom really requires at the witness mark (hold until the Arbiter's
 * call; come to a dead stop; or turn to starboard together); Idaro's true resolve (bluster, pride,
 * or grief that will not turn); the form a Saradai apology must take (spoken openly before both
 * ships, brought through the Arbiter, or made with a deed); what the Halcyon actually did to offend
 * (crossed a mourning procession, cleared a cairn-light beacon as a hazard, or hailed him as a
 * "trader"); the Arbiter's temper (kindly or strict); when the run starts and how long the lane is;
 * how long Szabo needs to read the custom; the souls on both clan ships and the toll of a collision.
 *
 * Slots (v0.6 shared engine ids): 'kestrel' = the clan courser Stormcairn, Captain Emrys Idaro
 * (contact A); 'cruiser' = the Saradai witness transport Remembrance, Arbiter Maelis Hythe
 * (contact B). No passenger.
 */
import type { Character, ContactSlots, Fact, Ship, ShipId, ShipSystem, SystemId, WorldState } from '../../engine/types';
import { SYSTEM_IDS } from '../../engine/types';
import { createRng, normaliseSeed } from '../../engine/rng';
import { deriveStatus } from '../../engine/rules';

export const SCENARIO_ID = 'honour-bound';
export const SCENARIO_TITLE = 'Training Simulation 024: Honour Bound';
export const SCENARIO_VERSION = '1.0.0';

/** What the tilting really asks of a ship at the witness mark. */
export type Custom = 'hold' | 'still' | 'open';
/** Captain Idaro's true resolve. */
export type Resolve = 'bluster' | 'proud' | 'grieving';
/** The form a Saradai apology must take. */
export type Form = 'open' | 'arbiter' | 'deed';
/** What the Halcyon did. */
export type Offence = 'procession' | 'beacon' | 'trader';
/** The Arbiter's temper. */
export type Temper = 'kindly' | 'strict';

export const PEOPLE = 'the Saradai';
export const PEOPLE_CAP = 'The Saradai';
export const SHIP = 'Stormcairn';
export const WITNESS = 'Remembrance';
export const IDARO = 'Captain Emrys Idaro';
export const IDARO_SHORT = 'Captain Idaro';
export const HYTHE = 'Arbiter Maelis Hythe';
export const HYTHE_SHORT = 'Arbiter Hythe';
export const HALCYON_SOULS = 212;
/** Kilometres of lane closed each minute of the run. */
export const CLOSE_KM = 12000;
/** The witness mark: how far apart the ships are when it is reached. */
export const MARK_KM = 3000;

export interface HonourVariant {
  custom: Custom;
  resolve: Resolve;
  form: Form;
  offence: Offence;
  temper: Temper;
  /** Minute the run begins. */
  runAt: number;
  /** Minute the ships reach the witness mark. */
  markAt: number;
  /** Minutes Lt. Szabo needs to read the custom. */
  studyTurns: number;
  /** Souls aboard the Stormcairn and the Remembrance. */
  clan: number;
  witness: number;
  /** Halcyon crew killed in a collision. */
  toll: number;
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
  kestrelLead: 'idaro',
  cruiserLead: 'hythe',
  passenger: null,
  kestrelRepair: 'sensors',
  kestrelRepairWords: ['cairn-light', 'cairn light'],
};

export const SHIP_ALIASES = ['stormcairn', 'the stormcairn', 'clan courser', 'the courser', 'courser', 'clan ship', 'the clan ship', 'idaro', 'captain idaro', 'emrys idaro', 'emrys', 'the clan captain'];
export const WITNESS_ALIASES = ['remembrance', 'the remembrance', 'witness ship', 'the witness ship', 'witness transport', 'the witness', 'arbiter', 'the arbiter', 'hythe', 'arbiter hythe', 'maelis hythe', 'maelis'];

const pickOf = <T extends string>(x: unknown, xs: readonly T[], d: T): T => (xs.includes(x as T) ? (x as T) : d);

/** The scenario's seeded choices (stored in variant.extra). */
export function hon(s: WorldState): HonourVariant {
  const e = (s.variant.extra ?? {}) as Record<string, unknown>;
  return {
    custom: pickOf(e.custom, ['hold', 'still', 'open'] as const, 'hold'),
    resolve: pickOf(e.resolve, ['bluster', 'proud', 'grieving'] as const, 'proud'),
    form: pickOf(e.form, ['open', 'arbiter', 'deed'] as const, 'open'),
    offence: pickOf(e.offence, ['procession', 'beacon', 'trader'] as const, 'beacon'),
    temper: pickOf(e.temper, ['kindly', 'strict'] as const, 'kindly'),
    runAt: Number(e.runAt ?? 8),
    markAt: Number(e.markAt ?? 12),
    studyTurns: Number(e.studyTurns ?? 1),
    clan: Number(e.clan ?? 60),
    witness: Number(e.witness ?? 30),
    toll: Number(e.toll ?? 5),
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

/** Starting range: the lane's length plus the witness mark. */
export const laneStart = (v: Pick<HonourVariant, 'runAt' | 'markAt'>) => (v.markAt - v.runAt) * CLOSE_KM + MARK_KM;

export const CUSTOM_TEXT: Record<Custom, string> = {
  hold: 'The tilting is a test of holding. Both ships run the lane; the one that breaks before the witness mark is shamed. If both hold to the mark, the Arbiter calls the draw, and then both must break at once: to run on past the call is as shameful as breaking early.',
  still: 'The tilting is a test of trust. At the witness mark each ship comes to a dead stop and lets the other come on, trusting it to stop too. To turn away is shameful; to run on past a ship that has stopped is the gravest shame of all.',
  open: 'The tilting is a test of the open hand. At the witness mark both ships turn to starboard together, showing each other their flanks and not their guns. To turn early is fear, to turn to port is a threat, and to hold past the mark is to refuse the hand.',
};
export const FORM_TEXT: Record<Form, string> = {
  open: 'A Saradai apology must be spoken openly, before both ships at once, never in private.',
  arbiter: 'A Saradai apology is brought to the Arbiter, who speaks for the clan; an outsider does not apologise to a captain directly.',
  deed: 'A Saradai apology must come with a deed: the ship that gave offence stops, lowers her shields and bares her hull before she speaks.',
};
export const OFFENCE_TEXT: Record<Offence, string> = {
  procession: "Two days ago the Halcyon's survey run crossed a Saradai mourning procession, a line of ships carrying their dead to the sun, without slowing or giving way.",
  beacon: "Two days ago the Halcyon cleared a drifting Saradai cairn-light as a hazard to navigation. It was a memorial beacon, and it had burned for a hundred years.",
  trader: "The Halcyon's first hail logged Captain Idaro as the master of a \"trader\". To the Saradai a trader is a man with no clan.",
};
export const RESOLVE_TEXT: Record<Resolve, string> = {
  bluster: 'Captain Idaro is playing to his crew. The anger is real, but the nerve is for show; he expects to win by being believed.',
  proud: 'Captain Idaro means every word, and he is steady with it. He will keep the custom exactly, whatever it costs him.',
  grieving: 'Captain Idaro is grieving. The offence touched a loss of his own, and he does not care whether he lives through the run. He will not turn for anything.',
};

export function createScenario(seedInput: number | string = 1): WorldState {
  const seed = normaliseSeed(seedInput);
  const rng = createRng(seed);
  // Fixed draw order (the same seed always gives the same world).
  const custom = rng.pick(['hold', 'still', 'open'] as const);
  const resolve = rng.pick(['bluster', 'proud', 'grieving'] as const);
  const form = rng.pick(['open', 'arbiter', 'deed'] as const);
  const offence = rng.pick(['procession', 'beacon', 'trader'] as const);
  const temper = rng.pick(['kindly', 'strict'] as const);
  const runAt = rng.int(7, 9);
  const markAt = runAt + rng.int(4, 5);
  const studyTurns = rng.int(1, 2);
  const clan = rng.int(48, 90);
  const witness = rng.int(20, 40);
  const toll = rng.int(3, 9);
  const start = laneStart({ runAt, markAt });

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
      aliases: SHIP_ALIASES,
      classification: 'Saradai clan courser',
      faction: 'independent',
      position: { x: start, y: 0 },
      heading: 180,
      perf: { maxSpeed: 300, accel: 20, turnRate: 9 },
      hull: 100,
      systems: systems(),
      souls: clan,
      containment: 100,
      detected: true,
      scanLevel: 1,
      disposition: 'neutral',
    }),
    cruiser: ship('cruiser', {
      name: WITNESS,
      aliases: WITNESS_ALIASES,
      classification: 'Saradai witness transport',
      faction: 'independent',
      position: { x: Math.round(start / 2), y: 22000 },
      heading: 270,
      perf: { maxSpeed: 120, accel: 6, turnRate: 4 },
      hull: 100,
      systems: systems({ weapons: sysOf(0, 0) }),
      shields: { raised: false, strength: 60 },
      souls: witness,
      containment: 100,
      detected: true,
      scanLevel: 1,
      disposition: 'neutral',
    }),
  };

  const officer = (id: string, name: string, role: string, motivation: string, goals: string[]) => char(id, name, role, 'halcyon', { motivation, goals, trust: 70, resources: [role] });
  const characters: Record<string, Character> = {
    marrow: officer('marrow', 'Cmdr. Ilse Marrow', 'First Officer', 'Bring everyone home.', ['keep the Saradai talking to the ISA']),
    rask: officer('rask', 'Lt. Cmdr. Teodor Rask', 'Tactical', 'Never let the ship be caught unprepared.', ['keep the weapons cold unless they are needed']),
    varga: officer('varga', 'Lt. Oona Varga', 'Sensors & Science', 'Find out what is really going on.', ['watch the Stormcairn closely']),
    adeyemi: officer('adeyemi', 'Ens. Kofi Adeyemi', 'Helm', 'Prove himself.', ['fly the lane exactly as ordered', 'never let the ship hit anyone']),
    szabo: officer('szabo', 'Lt. Mirela Szabo', 'Communications', 'Words before weapons.', ['understand what the Saradai are really asking']),
    okafor: officer('okafor', 'Chief Dana Okafor', 'Engineering', 'Keep the Halcyon in one piece.', ['have the engines answer the instant the helm asks']),
    osei: officer('osei', 'Dr. Ama Osei', 'Medical', 'Every life counts the same.', ['keep sickbay ready for both ships']),
    relief_xo: officer('relief_xo', 'Lt. Cmdr. Bram Holt', 'First Officer (acting)', 'Hold the line.', []),
    relief_tactical: officer('relief_tactical', 'Ens. Sera Pell', 'Tactical (relief)', 'Do the job.', []),
    relief_sensors: officer('relief_sensors', 'Ens. Juno Hale', 'Sensors (relief)', 'Do the job.', []),
    relief_helm: officer('relief_helm', 'Lt. Rafe Duarte', 'Helm (relief)', 'Do the job.', []),
    relief_comms: officer('relief_comms', 'Ens. Nadia Kerr', 'Communications (relief)', 'Do the job.', []),
    relief_engineering: officer('relief_engineering', 'Petty Officer Lin Cho', 'Engineering (relief)', 'Do the job.', []),
    relief_medical: officer('relief_medical', 'Nurse Tomas Ruiz', 'Medical (relief)', 'Do the job.', []),
    idaro: char('idaro', IDARO, `Captain of the ${SHIP}`, 'kestrel', {
      motivation: resolve === 'grieving' ? 'Answer the offence with his own life if he has to. He has nothing left to lose.' : resolve === 'proud' ? "Have his people's honour answered in the old way, exactly as the custom asks." : 'Be seen by his crew to face down the ISA, and win without having to find out how far he would go.',
      goals: ['have the offence answered', 'not be shamed before his people'],
      knowledge: ['offence'],
      trust: 30,
      memory: {},
    }),
    hythe: char('hythe', HYTHE, `Arbiter of the Saradai, aboard the ${WITNESS}`, 'cruiser', {
      motivation: temper === 'kindly' ? 'Keep the custom, and keep her people from losing a captain or a friend over it.' : 'Keep the custom exactly; outsiders earn its secrets by taking part.',
      goals: ['see the tilting run fairly or not at all', 'keep the Saradai whole'],
      knowledge: ['custom', 'offence'],
      trust: temper === 'kindly' ? 55 : 40,
      memory: {},
    }),
  };

  const f = (id: string, text: string): Fact => ({ id, text, known: false, discoveredTurn: null });
  const facts: Record<string, Fact> = Object.fromEntries(
    [
      { ...f('challenge', `${IDARO} of the ${SHIP} has called the tilting against the Halcyon: two ships run at each other down a lane before a witness, and "the one who breaks is shamed". Refused, the Saradai close their space to the ISA for a generation.`), known: true, discoveredTurn: 0 },
      f('custom', CUSTOM_TEXT[custom]),
      f('form', FORM_TEXT[form]),
      f('offence', OFFENCE_TEXT[offence]),
      f('resolve', RESOLVE_TEXT[resolve]),
    ].map((x) => [x.id, x]),
  );

  const extra: Record<string, string | number> = { custom, resolve, form, offence, temper, runAt, markAt, studyTurns, clan, witness, toll };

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
      torpedoes: 6, kestrelCrewStart: clan, kestrelDead: 0, rescued: 0,
      range: start, hAt: 0, studyAt: 0, crewDead: 0, clanDead: 0, failedApologies: 0, heTurnedAt: 0,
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
