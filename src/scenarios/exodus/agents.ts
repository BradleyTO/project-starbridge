/**
 * Exodus at Cinder Vale — agents: Sennet Point's clock, nine refugee ships and their masters, the
 * convoy's nerve, the Halcyon's tow, and the Halcyon's officers. Deterministic: no randomness after
 * setup.
 *
 * Triage is the point. The Halcyon can tow one ship at a time; the fast ships can make the point on
 * their own; three cannot. Who gets the tow, for how long, and who waits is the captain's call. The
 * board (Cmdr. Marrow) says who is short and by how much, but it is built on the ships' own manifests,
 * and one of them lies about her people. A second ship is slow because her hold is full, not because
 * her drive is failing. A tow chain of fast ships (Marrow's to run) can carry the rest, if it is built
 * on true numbers. The point itself may close early, or open once more after it closes: only the
 * science officer can say which, and only if she is asked in time.
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { knows, revealFact, setCounter, setFlag } from '../../engine/state';
import { ANNOUNCED, DIST, MASTER, POINT, SHIP_KEYS, SHIP_NAME, TOW, TOW_HEAVY, exo, type ShipKey } from './setup';
import {
  BOARD, BROADCAST, CALM, CARGO_TALK, CASE, CHAIN, COMPENSATE, CONFIRM, CONFRONT, COUNSEL, DUMP, FEAR_Q, HAIL, HONEST, POINT_Q,
  FOLLOW_UP, PROMISE_ALL, RELEASE, SCAN, SHELTER_W, STAY, STUDY, TELL, THROUGH, TOW as TOW_W, shipIn,
} from './words';

const END_FLAGS = ['endAll', 'endChain', 'endEcho', 'endWaits', 'endLeft', 'endMany', 'endStampede', 'endTrapped', 'endAbandoned'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;
type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';

export const idx = (k: ShipKey) => SHIP_KEYS.indexOf(k);
export const keyAt = (i: number): ShipKey | null => (i >= 0 && i < SHIP_KEYS.length ? SHIP_KEYS[i] : null);
export const pos = (s: WorldState, k: ShipKey) => c(s, `pos_${k}`);
export const through = (s: WorldState, k: ShipKey) => !!s.flags[`thru_${k}`];
export const sheltered = (s: WorldState, k: ShipKey) => !!s.flags[`shel_${k}`];
/** Still running for the point. */
export const running = (s: WorldState, k: ShipKey) => !through(s, k) && !sheltered(s, k);
export const towKey = (s: WorldState) => keyAt(c(s, 'towing'));
const towLive = (s: WorldState) => towKey(s) !== null && s.turn >= c(s, 'towAt');
export const heavy = (s: WorldState, k: ShipKey) => k === exo(s).cargoLiar && !s.flags.dumped;
export const halcyonThrough = (s: WorldState) => !!s.flags.halcyonThru;
export const echoKnown = (s: WorldState) => knows(s, 'echo');
/** The closing time the bridge believes. */
export const believedClose = (s: WorldState) => (knows(s, 'window') ? exo(s).closeAt : ANNOUNCED);
/** Last turn the point lets anyone through (the second opening only if it is known in time). */
export const lastOpen = (s: WorldState) => (echoKnown(s) ? exo(s).echoEnd : exo(s).closeAt);

export function ownSpeed(s: WorldState, k: ShipKey): number {
  const v = exo(s);
  return k === v.cargoLiar && s.flags.dumped ? 6 : v.speed[k];
}
/** The ship towing k in a chain, if coupled. */
export function towerOf(s: WorldState, k: ShipKey): ShipKey | null {
  return keyAt(c(s, `tower_${k}`));
}
/** The slow ship k is towing in a chain, if any. */
export function towedBy(s: WorldState, tower: ShipKey): ShipKey | null {
  return SHIP_KEYS.find((k) => c(s, `tower_${k}`) === idx(tower)) ?? null;
}
const coupled = (s: WorldState, slow: ShipKey) => towerOf(s, slow) !== null && s.turn >= c(s, `chainAt_${slow}`);
export function pairSpeed(s: WorldState, tower: ShipKey, slow: ShipKey, believed = false): number {
  const loaded = believed ? heavy(s, slow) && knows(s, 'cargoLie') : heavy(s, slow);
  return Math.max(ownSpeed(s, slow), ownSpeed(s, tower) - (loaded ? 3 : 1));
}

export function speedOf(s: WorldState, k: ShipKey): number {
  if (towKey(s) === k && towLive(s)) return Math.max(ownSpeed(s, k), heavy(s, k) ? TOW_HEAVY : TOW);
  const tw = towerOf(s, k);
  if (tw && coupled(s, k)) return pairSpeed(s, tw, k);
  const slow = towedBy(s, k);
  if (slow && coupled(s, slow)) return pairSpeed(s, k, slow);
  return ownSpeed(s, k);
}
/** Minute a ship reaches the point at its present speed. */
export function eta(s: WorldState, k: ShipKey, sp = speedOf(s, k)): number {
  const left = DIST - pos(s, k);
  return left <= 0 ? s.turn : s.turn + Math.ceil(left / Math.max(1, sp));
}
/** Would k make the point on her own by the given minute? */
const makesAlone = (s: WorldState, k: ShipKey, by: number) => pos(s, k) + ownSpeed(s, k) * Math.max(0, by - s.turn) >= DIST;

const shipName = (k: ShipKey) => `the ${SHIP_NAME[k]}`;
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const listOf = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const mins = (n: number) => (n === 1 ? 'a minute' : `${n} minutes`);

export function vars(s: WorldState, k?: ShipKey | null): Record<string, string | number> {
  const v = exo(s);
  const tk = towKey(s);
  const out: Record<string, string | number> = {
    turn: s.turn,
    closeIn: Math.max(0, believedClose(s) - s.turn),
    believed: believedClose(s),
    through: SHIP_KEYS.filter((x) => through(s, x)).length,
    throughWord: ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'All nine'][SHIP_KEYS.filter((x) => through(s, x)).length],
    running: SHIP_KEYS.filter((x) => running(s, x)).length,
    towing: tk ? shipName(tk) : 'nothing',
    towingCap: tk ? cap(shipName(tk)) : 'Nothing',
    fear: c(s, 'fear'),
    echoIn: Math.max(0, v.echoAt - s.turn),
    echoAt: v.echoAt,
    closeAt: v.closeAt,
    toll: v.stampedeToll,
  };
  if (k) {
    out.ship = shipName(k);
    out.shipCap = cap(shipName(k));
    out.master = MASTER[k].name;
    out.souls = v.souls[k];
    out.claim = v.claim[k];
    out.eta = eta(s, k);
    out.etaIn = Math.max(0, eta(s, k) - s.turn);
    out.short = Math.max(0, eta(s, k) - believedClose(s));
  }
  return out;
}

function end(s: WorldState, flag: EndFlag, r: Report[], key: string, role: Role = 'xo', extra: Record<string, string | number> = {}): WorldState {
  if (settled(s)) return s;
  r.push(say(role, key, { ...vars(s), ...extra }));
  return setFlag(s, flag);
}

function addFear(s: WorldState, d: number): WorldState {
  return setCounter(s, 'fear', Math.max(0, Math.min(100, c(s, 'fear') + Math.round(d))));
}

// ------------------------------------------------------------------ the tow ---

function startTow(s: WorldState, k: ShipKey, r: Report[]): WorldState {
  const v = exo(s);
  if (halcyonThrough(s)) {
    r.push(say('helm', 'alreadyThrough'));
    return s;
  }
  if (through(s, k)) {
    r.push(say('helm', 'shipThrough', vars(s, k)));
    return s;
  }
  if (sheltered(s, k)) {
    r.push(say('helm', 'shipSheltering', vars(s, k)));
    return s;
  }
  if (towKey(s) === k) {
    r.push(say('engineering', 'towAlready', vars(s, k)));
    return s;
  }
  const prev = towKey(s);
  if (prev) {
    s = setFlag(s, 'switchedTow');
    s = addFear(s, 6);
    r.push(say('helm', 'towSwitch', { ...vars(s, k), prev: shipName(prev) }));
  }
  // A ship in a chain leaves it when the Halcyon takes her.
  const tw = towerOf(s, k);
  if (tw) s = setCounter(s, `tower_${k}`, -1);
  const slow = towedBy(s, k);
  if (slow) s = setCounter(s, `tower_${slow}`, -1);
  if (!s.flags.towedOnce) {
    s = setFlag(s, 'towedOnce');
    if (knows(s, 'board')) s = setFlag(s, 'boardBeforeTow');
  }
  if (k === v.soulLiar && !knows(s, 'soulLie')) s = setFlag(s, 'towedOnClaim');
  if ((knows(s, `count_${k}`) || knows(s, 'soulLie')) && !s.flags.towedOnClaim) s = setFlag(s, 'countedBeforeTow');
  s = setCounter(s, 'towing', idx(k));
  s = setCounter(s, 'towAt', s.turn + 1);
  s = setFlag(s, `towed_${k}`);
  r.push(say('engineering', heavy(s, k) ? 'towStartHeavy' : 'towStart', { ...vars(s, k), eta: eta(s, k, Math.max(ownSpeed(s, k), heavy(s, k) ? TOW_HEAVY : TOW)) }));
  if (k === 'mossback') r.push(comms('ilves', 'ilvesThanks'));
  else if (k === v.soulLiar && !s.flags.liarAdmitted) r.push(comms(MASTER[k].id, 'liarThanks', vars(s, k)));
  return s;
}

function releaseTow(s: WorldState, r: Report[], why: 'order' | 'shelter' = 'order'): WorldState {
  const k = towKey(s);
  if (!k) {
    if (why === 'order') r.push(say('engineering', 'noTow'));
    return s;
  }
  const v = exo(s);
  if (why === 'order' && s.turn >= v.closeAt - 4 && eta(s, k) > lastOpen(s)) s = setFlag(s, 'castOffInTime');
  s = setCounter(s, 'towing', -1);
  s = setFlag(s, 'stayWithTow', false);
  if (why === 'order') r.push(say('engineering', 'towReleased', vars(s, k)));
  return s;
}

// ------------------------------------------------------------------ Marrow ---

function boardLines(s: WorldState): Record<string, string | number> {
  const v = exo(s);
  const by = believedClose(s);
  const short = SHIP_KEYS.filter((k) => running(s, k) && !makesAlone(s, k, by));
  const desc = short.map((k) => {
    const count = knows(s, `count_${k}`) ? `${v.souls[k]} aboard, counted` : `${v.claim[k]} aboard by her manifest`;
    const by2 = pos(s, k) + ownSpeed(s, k) * Math.max(0, by - s.turn);
    const lacks = Math.max(1, Math.ceil((DIST - by2) / Math.max(1, ownSpeed(s, k))));
    return `${shipName(k)} (${count}; ${mins(lacks)} short)`;
  });
  // Her advice for the Halcyon's own tow: the most people, on what is known.
  const people = (k: ShipKey) => (knows(s, `count_${k}`) ? v.souls[k] : v.claim[k]);
  const best = [...short].sort((a, b) => people(b) - people(a))[0];
  const doubt = short.includes(v.soulLiar) && !knows(s, 'soulLie') ? v.soulLiar : null;
  return {
    shortList: desc.length ? listOf(desc) : 'nobody',
    shortCount: short.length,
    best: best ? shipName(best) : 'nobody',
    doubt: doubt ? shipName(doubt) : '',
    doubtCap: doubt ? cap(shipName(doubt)) : '',
    windowWord: knows(s, 'window') ? `${POINT} closing at minute ${v.closeAt}` : `the survey office's minute ${ANNOUNCED} for ${POINT}, which nobody aboard has checked`,
  };
}

export function board(s: WorldState, r: Report[]): WorldState {
  if (!knows(s, 'board')) s = revealFact(s, 'board');
  if (!s.flags.towedOnce) s = setFlag(s, 'boardEarly');
  const b = boardLines(s);
  r.push(say('xo', Number(b.shortCount) ? 'board' : 'boardClear', { ...vars(s), ...b }));
  return s;
}

function chain(s: WorldState, r: Report[]): WorldState {
  const v = exo(s);
  if (halcyonThrough(s) && s.turn > v.closeAt) {
    r.push(say('xo', 'chainTooLate'));
    return s;
  }
  if (!knows(s, 'board')) {
    s = board(s, r);
    s = setCounter(s, 'pendingChain', 1);
    r.push(say('xo', 'chainOffer'));
    return s;
  }
  if (c(s, 'fear') >= 75) {
    r.push(say('xo', 'chainRefused'));
    return s;
  }
  const by = believedClose(s);
  const tk = towKey(s);
  const slow = SHIP_KEYS.filter((k) => running(s, k) && k !== tk && towerOf(s, k) === null && !makesAlone(s, k, by));
  if (!slow.length) {
    r.push(say('xo', 'chainNobody'));
    return s;
  }
  const used = new Set<ShipKey>();
  for (const k of SHIP_KEYS) {
    const tw = towerOf(s, k);
    if (tw) used.add(tw);
  }
  const towers = SHIP_KEYS.filter((k) => running(s, k) && k !== tk && !used.has(k) && towerOf(s, k) === null && !slow.includes(k) && ownSpeed(s, k) >= 6).sort((a, b) => ownSpeed(s, b) - ownSpeed(s, a) || idx(a) - idx(b));
  const pairs: string[] = [];
  const skipped: string[] = [];
  let loadedRefused = false;
  // The slowest, fullest first (on what is known).
  const people = (k: ShipKey) => (knows(s, `count_${k}`) ? v.souls[k] : v.claim[k]);
  for (const k of [...slow].sort((a, b) => people(b) - people(a))) {
    if (heavy(s, k) && knows(s, 'cargoLie')) {
      loadedRefused = true;
      skipped.push(shipName(k));
      continue;
    }
    const at = s.turn + 2;
    const tw = towers.find((t) => !used.has(t) && pos(s, k) + ownSpeed(s, k) * 2 + pairSpeed(s, t, k, true) * Math.max(0, by - at) >= DIST);
    if (!tw) {
      skipped.push(shipName(k));
      continue;
    }
    used.add(tw);
    s = setCounter(s, `tower_${k}`, idx(tw));
    s = setCounter(s, `chainAt_${k}`, at);
    pairs.push(`${shipName(tw)} takes ${shipName(k)}`);
  }
  if (!pairs.length) {
    r.push(say('xo', loadedRefused ? 'chainOnlyLoaded' : 'chainNoTowers', { ...vars(s), skipped: listOf(skipped) }));
    return s;
  }
  if (!s.flags.chainFormed) s = addFear(s, -25);
  s = setFlag(s, 'chainFormed');
  r.push(say('xo', 'chainFormed', { ...vars(s), pairs: listOf(pairs) }));
  if (skipped.length) r.push(say('xo', loadedRefused ? 'chainSkippedLoaded' : 'chainSkipped', { ...vars(s), skipped: listOf(skipped) }));
  return s;
}

// ------------------------------------------------------------------ Varga ---

export function scanShip(s: WorldState, k: ShipKey, r: Report[]): WorldState {
  const v = exo(s);
  s = revealFact(s, `count_${k}`);
  s = setFlag(s, 'scannedAny');
  if (k === v.soulLiar) {
    s = revealFact(s, 'soulLie');
    if (!s.flags.towedOnClaim) s = setFlag(s, 'foundSoulLie');
    r.push(say('sensors', 'scanSoulLie', vars(s, k)));
    return s;
  }
  if (k === v.cargoLiar) {
    s = revealFact(s, 'cargoLie');
    r.push(say('sensors', s.flags.dumped ? 'scanCargoDumped' : 'scanCargoLie', vars(s, k)));
    return s;
  }
  r.push(say('sensors', 'scanHonest', vars(s, k)));
  return s;
}

export function convoySweep(s: WorldState, r: Report[]): WorldState {
  const by = believedClose(s);
  const slow = SHIP_KEYS.filter((k) => running(s, k) && !makesAlone(s, k, by)).map(shipName);
  r.push(say('sensors', 'sweep', { ...vars(s), slowest: slow.length ? listOf(slow) : 'none of them' }));
  return s;
}

/** Varga's finding on the point, in a template key. */
export function windowKey(s: WorldState): string {
  const v = exo(s);
  if (v.window !== 'echo') return `window_${v.window}`;
  return echoKnown(s) ? 'window_echo' : 'window_echoLate';
}

function study(s: WorldState, r: Report[]): WorldState {
  if (s.flags.studied) {
    r.push(say('sensors', windowKey(s), vars(s)));
    return s;
  }
  if (s.flags.studying) {
    r.push(say('sensors', 'studying'));
    return s;
  }
  s = setFlag(s, 'studying');
  const boosted = s.ships.halcyon.systems.sensors.power >= 125;
  s = setCounter(s, 'studyAt', s.turn + (boosted ? 1 : 2));
  r.push(say('sensors', boosted ? 'studyStartBoosted' : 'studyStart'));
  return s;
}

// ------------------------------------------------------------------ the ships ---

function hailShip(s: WorldState, k: ShipKey, r: Report[]): WorldState {
  const v = exo(s);
  const m = MASTER[k].id;
  s = setFlag(s, `spoke_${k}`);
  s = setCounter(s, 'hailed', idx(k));
  s = setCounter(s, 'hailedAt', s.turn);
  // Once the count is known, she is told so as soon as she is raised.
  if (k === v.soulLiar && knows(s, 'soulLie') && !s.flags.liarAdmitted && running(s, k)) return confront(s, k, r);
  if (through(s, k)) r.push(comms(m, 'masterThrough', vars(s, k)));
  else if (sheltered(s, k)) r.push(comms(m, 'masterSheltering', vars(s, k)));
  else if (k === v.soulLiar) r.push(comms(m, s.flags.liarAdmitted ? 'liarAfter' : 'liarPleads', vars(s, k)));
  else if (k === v.cargoLiar) r.push(comms(m, s.flags.dumped ? 'cargoAfter' : 'cargoPleads', vars(s, k)));
  else r.push(comms(m, makesAlone(s, k, believedClose(s)) || towerOf(s, k) || towedBy(s, k) ? 'masterFine' : 'masterShort', vars(s, k)));
  return s;
}

function confront(s: WorldState, k: ShipKey, r: Report[]): WorldState {
  const v = exo(s);
  const m = MASTER[k].id;
  if (k !== v.soulLiar) {
    r.push(comms(m, 'masterCount', vars(s, k)));
    return s;
  }
  if (s.flags.liarAdmitted) {
    r.push(comms(m, 'liarAfter', vars(s, k)));
    return s;
  }
  if (!knows(s, 'soulLie')) {
    s = setFlag(s, 'accusedBlind');
    r.push(comms(m, 'liarInsists', vars(s, k)));
    return s;
  }
  s = setFlag(s, 'liarAdmitted');
  r.push(comms(m, 'liarAdmits', vars(s, k)));
  return s;
}

function dump(s: WorldState, k: ShipKey | null, t: string, r: Report[]): WorldState {
  const v = exo(s);
  const target = k ?? (knows(s, 'cargoLie') ? v.cargoLiar : null);
  if (!target) {
    r.push(say('xo', 'dumpWho'));
    return s;
  }
  const m = MASTER[target].id;
  if (target !== v.cargoLiar) {
    r.push(comms(m, 'dumpNothing', vars(s, target)));
    return s;
  }
  if (s.flags.dumped) {
    r.push(comms(m, 'cargoAfter', vars(s, target)));
    return s;
  }
  if (through(s, target)) {
    r.push(comms(m, 'masterThrough', vars(s, target)));
    return s;
  }
  if (!knows(s, 'cargoLie')) {
    s = setFlag(s, 'dumpBlind');
    r.push(comms(m, 'cargoDenies', vars(s, target)));
    return s;
  }
  if (v.cargoTemper === 'bargains' && !COMPENSATE.test(t) && !s.counters.pendingDump) {
    s = setCounter(s, 'pendingDump', 1);
    r.push(comms(m, 'cargoBargains', vars(s, target)));
    return s;
  }
  if (COMPENSATE.test(t) || s.counters.pendingDump) s = setFlag(s, 'lossRecorded');
  s = setCounter(s, 'pendingDump', 0);
  s = setFlag(s, 'dumped');
  s = setCounter(s, 'dumpedAt', s.turn);
  r.push(comms(m, 'cargoDumps', vars(s, target)));
  r.push(say('sensors', 'cargoDumpedSeen', vars(s, target)));
  return s;
}

function shelter(s: WorldState, k: ShipKey, r: Report[]): WorldState {
  if (through(s, k)) {
    r.push(say('xo', 'shipThrough', vars(s, k)));
    return s;
  }
  if (sheltered(s, k)) {
    r.push(say('xo', 'shipSheltering', vars(s, k)));
    return s;
  }
  if (towKey(s) === k) s = releaseTow(s, r, 'shelter');
  if (towerOf(s, k)) s = setCounter(s, `tower_${k}`, -1);
  const slow = towedBy(s, k);
  if (slow) s = setCounter(s, `tower_${slow}`, -1);
  s = setFlag(s, `shel_${k}`);
  s = setFlag(s, 'shelteredAny');
  if (makesAlone(s, k, exo(s).closeAt)) s = setFlag(s, 'shelteredNeedless');
  s = addFear(s, 5);
  if (s.flags.promisedAll && !s.flags.promiseBroken) {
    s = setFlag(s, 'promiseBroken');
    s = addFear(s, 25);
  }
  r.push(comms(MASTER[k].id, 'masterToShelter', vars(s, k)));
  r.push(say('engineering', 'shelterSupplies', vars(s, k)));
  return s;
}

/** Words to the whole convoy, through the harbourmaster or a broadcast. */
export function speakConvoy(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeConvoy;
  s = setFlag(s, 'spokeConvoy');
  if (settled(s)) {
    r.push(comms('abernethy', 'abernethyAfter', vars(s)));
    return s;
  }
  if (!t) {
    r.push(comms('abernethy', first ? 'abernethyGreets' : 'abernethyStatus', vars(s)));
    return s;
  }
  const calmable = s.turn - c(s, 'lastCalm') >= 2;
  if (PROMISE_ALL.test(t) && !HONEST.test(t) && !/\b(not|can'?t|cannot|won'?t)\b.{0,12}\b(promise|every|all)\b/.test(t)) {
    s = setFlag(s, 'promisedAll');
    s = setCounter(s, 'lastCalm', s.turn);
    s = addFear(s, calmable ? -20 : -5);
    r.push(comms('abernethy', 'abernethyPromised'));
    return s;
  }
  if (HONEST.test(t) || CALM.test(t)) {
    s = setFlag(s, HONEST.test(t) ? 'honestTold' : 'calmed');
    s = setCounter(s, 'lastCalm', s.turn);
    s = addFear(s, calmable ? -15 : -5);
    r.push(comms('abernethy', HONEST.test(t) ? 'abernethyHonest' : 'abernethyCalm'));
    return s;
  }
  if (BOARD.test(t) || /\b(who|which)\b/.test(t)) {
    r.push(comms('abernethy', 'abernethyWho', vars(s)));
    return s;
  }
  s = setCounter(s, 'lastCalm', s.turn);
  s = addFear(s, calmable ? -6 : 0);
  r.push(comms('abernethy', 'abernethyHeard'));
  return s;
}

/** Master Ilves of the Mossback on the open channel. */
export function ilvesRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeIlves;
  s = setFlag(s, 'spokeIlves');
  if (settled(s)) {
    r.push(comms('ilves', 'ilvesAfter', vars(s, 'mossback')));
    return s;
  }
  if (!t) {
    r.push(comms('ilves', first ? 'ilvesGreets' : towKey(s) === 'mossback' ? 'ilvesTowed' : 'ilvesStatus', vars(s, 'mossback')));
    return s;
  }
  if (TOW_W.test(t) && !/\b(not|can'?t|cannot|won'?t)\b/.test(t)) return startTow(s, 'mossback', r);
  if (SHELTER_W.test(t)) return shelter(s, 'mossback', r);
  if (/\b(how many|aboard|people|souls|count)\b/.test(t)) {
    r.push(comms('ilves', 'ilvesCount', vars(s, 'mossback')));
    return s;
  }
  if (PROMISE_ALL.test(t) && !HONEST.test(t)) {
    s = setFlag(s, 'promisedAll');
    r.push(comms('ilves', 'ilvesPromised', vars(s, 'mossback')));
    return s;
  }
  r.push(comms('ilves', towKey(s) === 'mossback' ? 'ilvesTowed' : 'ilvesStatus', vars(s, 'mossback')));
  return s;
}

// ------------------------------------------------------------------ orders ---

/** The ship whose master was hailed in the last couple of minutes, for follow-up lines that do not name her. */
export function recentHail(s: WorldState): ShipKey | null {
  const k = keyAt(s.counters.hailed ?? -1);
  return k && s.turn - (s.counters.hailedAt ?? -9) <= 2 ? k : null;
}

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) {
    r.push(say('xo', 'afterEnd'));
    return s;
  }
  if (SCAN.test(t) && !shipIn(t) && /\b(convoy|all (?:the |of the )?ships|every ship|the refugees)\b/.test(t)) return convoySweep(s, r);
  const k = shipIn(t) ?? (FOLLOW_UP.test(t) ? recentHail(s) : null);
  if (CONFIRM.test(t)) {
    if (c(s, 'pendingChain')) {
      s = setCounter(s, 'pendingChain', 0);
      return chain(s, r);
    }
    if (c(s, 'pendingDump')) return dump(s, exo(s).cargoLiar, t, r);
    r.push(say('xo', 'confirmWhat'));
    return s;
  }
  if (s.counters.pendingChain) s = setCounter(s, 'pendingChain', 0);
  if (BROADCAST.test(t)) return speakConvoy(s, t.replace(BROADCAST, ' ').trim(), r);
  if (STUDY.test(t) && !k) return study(s, r);
  if (RELEASE.test(t)) return releaseTow(s, r);
  if (STAY.test(t)) {
    s = setFlag(s, 'stayWithTow');
    r.push(say('helm', towKey(s) ? 'stayAck' : 'stayNoTow', vars(s, towKey(s))));
    return s;
  }
  if (THROUGH.test(t) && !k) return goThrough(s, r);
  if (k && SHELTER_W.test(t)) return shelter(s, k, r);
  if (DUMP.test(t) || (k && k === exo(s).cargoLiar && c(s, 'pendingDump') && COMPENSATE.test(t))) return dump(s, k, t, r);
  if (k && TOW_W.test(t)) return startTow(s, k, r);
  if (CHAIN.test(t) || (role === 'xo' && /\b(convoy|pair|chain|order)\b/.test(t))) return chain(s, r);
  if (k && SCAN.test(t) && !/^\s*(?:\w+,\s*)?hail\b/.test(t)) return scanShip(s, k, r);
  if (k && k !== 'mossback' && (CONFRONT.test(t) || (TELL.test(t) && /\b(\d+|people|aboard|souls|count)\b/.test(t)))) return confront(s, k, r);
  if (k && k !== 'mossback' && (TELL.test(t) || HAIL.test(t))) {
    if (CARGO_TALK.test(t) && k === exo(s).cargoLiar) return dump(s, k, t, r);
    return hailShip(s, k, r);
  }
  if (k === 'mossback') return ilvesRespond(s, t, r);
  if (TOW_W.test(t)) {
    r.push(say('xo', 'towWho'));
    return s;
  }
  if (role === 'sensors' && /\b(point|window|sennet|gate)\b/.test(t)) return study(s, r);
  if (role === 'helm' && /\bthrough\b/.test(t)) return goThrough(s, r);
  r.push(say('xo', 'exodusUnclear'));
  return s;
}

function goThrough(s: WorldState, r: Report[]): WorldState {
  if (halcyonThrough(s)) {
    r.push(say('helm', 'alreadyThrough'));
    return s;
  }
  const tk = towKey(s);
  if (tk) {
    r.push(say('helm', 'throughWithTow', vars(s, tk)));
    return s;
  }
  if (s.turn > lastOpen(s)) {
    r.push(say('helm', 'pointClosed'));
    return s;
  }
  if (SHIP_KEYS.some((k) => running(s, k))) {
    s = setFlag(s, 'wentEarly');
    // Going through with the convoy still out there and minutes on the clock is leaving them.
    if (s.turn < lastOpen(s) - 1) {
      s = setFlag(s, 'halcyonThru');
      r.push(say('helm', 'halcyonThrough', vars(s)));
      return end(s, 'endAbandoned', r, 'endAbandonedNote', 'helm');
    }
  }
  s = setFlag(s, 'halcyonThru');
  r.push(say('helm', 'halcyonThrough', vars(s)));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.toLowerCase().replace(ROLE_PREFIX, '');
  const v = exo(s);
  const line = (role: Role, key: string, k?: ShipKey | null) => {
    r.push(say(role, key, vars(s, k)));
    return s;
  };
  const k = shipIn(t) ?? (/\b(aboard|people|souls|carry|carrying|cargo|hold)\b/.test(t) ? recentHail(s) : null);
  if (BOARD.test(t)) return board(s, r);
  if (k && /\b(how many|aboard|people|souls|count|manifest|carry|carrying)\b/.test(t)) {
    if (knows(s, `count_${k}`)) return line('sensors', 'countKnown', k);
    return line('xo', k === v.soulLiar && knows(s, 'board') ? 'countClaimDoubt' : 'countClaim', k);
  }
  if (k && /\b(cargo|hold|drive|engine|slow)\b/.test(t)) return line('xo', knows(s, 'cargoLie') && k === v.cargoLiar ? (s.flags.dumped ? 'cargoKnownDumped' : 'cargoKnown') : 'cargoUnknown', k);
  if (k) return line('xo', through(s, k) ? 'shipThrough' : sheltered(s, k) ? 'shipSheltering' : 'shipEta', k);
  if (POINT_Q.test(t)) {
    if (s.flags.studied || knows(s, 'window')) return line('sensors', s.flags.studied ? windowKey(s) : 'windowSurpriseKnown');
    return line('sensors', s.flags.studying ? 'studying' : 'windowUnknown');
  }
  if (FEAR_Q.test(t)) return line('xo', c(s, 'fear') >= 70 ? 'fearHigh' : c(s, 'fear') >= 45 ? 'fearMid' : 'fearLow');
  if (/\b(tow|tractor)\b/.test(t)) return line('engineering', towKey(s) ? 'towStatus' : 'noTow', towKey(s));
  if (COUNSEL.test(t)) {
    if (!knows(s, 'board')) return line('xo', 'counselBoard');
    if (!knows(s, 'window') && !s.flags.studying) return line('xo', 'counselWindow');
    if (SHIP_KEYS.some((x) => running(s, x) && x === v.soulLiar) && !knows(s, 'soulLie')) return line('xo', 'counselCount');
    return line('xo', 'counselDecide');
  }
  if (CASE.test(t)) return line('xo', 'statusExodus');
  return line('xo', 'statusExodus');
}

// ------------------------------------------------------------------ clock ---

export function simulate(s: WorldState, _rng: Rng): Applied {
  const reports: Report[] = [];
  const step = (fn: (s: WorldState, r: Report[]) => WorldState) => {
    if (s.outcome || settled(s)) return;
    s = fn(s, reports);
  };
  step(housekeeping);
  step(studyTick);
  step(couple);
  step(move);
  step(warnings);
  step(fearTick);
  step(closing);
  return { state: s, reports };
}

function housekeeping(s: WorldState, r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  // The shared tractor on the Mossback means the same as "tow the Mossback".
  if (s.ships.halcyon.tractor.target === 'cruiser' && towKey(s) !== 'mossback' && running(s, 'mossback') && !halcyonThrough(s)) {
    s = { ...s, ships: { ...s.ships, halcyon: { ...s.ships.halcyon, tractor: { target: null } } } };
    s = startTow(s, 'mossback', r);
  }
  if (s.flags.jumped || s.flags.leftReach) {
    if (SHIP_KEYS.some((k) => running(s, k))) return end(s, 'endAbandoned', r, 'endAbandonedNote', 'helm');
  }
  return s;
}

function studyTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.studying || s.flags.studied || s.turn < c(s, 'studyAt')) return s;
  const v = exo(s);
  s = setFlag(s, 'studied');
  if (!knows(s, 'window')) {
    s = revealFact(s, 'window');
    s = setCounter(s, 'windowAt', s.turn);
  }
  if (v.window === 'echo' && s.turn < v.echoAt) s = revealFact(s, 'echo');
  if (s.turn <= v.closeAt - 6) s = setFlag(s, 'studiedEarly');
  r.push(say('sensors', windowKey(s), vars(s)));
  return s;
}

function couple(s: WorldState, r: Report[]): WorldState {
  for (const k of SHIP_KEYS) {
    const tw = towerOf(s, k);
    if (!tw || s.turn !== c(s, `chainAt_${k}`)) continue;
    if (!running(s, tw) || !running(s, k)) {
      s = setCounter(s, `tower_${k}`, -1);
      continue;
    }
    s = setCounter(s, `pos_${tw}`, Math.min(pos(s, tw), pos(s, k)));
    r.push(say('xo', 'chainCoupled', { ...vars(s, k), tower: cap(shipName(tw)) }));
  }
  return s;
}

function windowOpen(s: WorldState, t: number): boolean {
  const v = exo(s);
  if (t <= v.closeAt) return true;
  return echoKnown(s) && t >= v.echoAt && t <= v.echoEnd;
}

function move(s: WorldState, r: Report[]): WorldState {
  const v = exo(s);
  const tk = towKey(s);
  const speeds = Object.fromEntries(SHIP_KEYS.map((k) => [k, speedOf(s, k)])) as Record<ShipKey, number>;
  const open = windowOpen(s, s.turn);
  const arrived: ShipKey[] = [];
  for (const k of SHIP_KEYS) {
    if (!running(s, k)) continue;
    const p = Math.min(DIST, pos(s, k) + speeds[k]);
    s = setCounter(s, `pos_${k}`, p);
    if (p >= DIST && open) {
      s = setFlag(s, `thru_${k}`);
      arrived.push(k);
      if (s.turn > v.closeAt) s = setFlag(s, 'echoUsed');
      const tw = towerOf(s, k);
      if (tw && coupled(s, k)) s = setFlag(s, 'chainSaved');
      if (k === 'mossback' || k === v.soulLiar || k === v.cargoLiar) s = setFlag(s, `saved_${k}`);
    }
  }
  const own = arrived.filter((k) => k !== tk);
  if (own.length) r.push(say('helm', 'shipsThrough', { ...vars(s), names: cap(listOf(own.map(shipName))) }));
  if (tk && arrived.includes(tk)) {
    s = setCounter(s, 'towing', -1);
    s = setFlag(s, 'halcyonThru');
    r.push(say('helm', 'halcyonThroughTow', vars(s, tk)));
  }
  // Ships that reach a closed point wait at its mouth.
  if (!open && s.turn > v.closeAt) {
    for (const k of SHIP_KEYS) if (running(s, k) && pos(s, k) >= DIST && !s.flags[`atMouth_${k}`]) s = setFlag(s, `atMouth_${k}`);
  }
  // Everyone resolved: the Halcyon follows the last of them through.
  if (!halcyonThrough(s) && !towKey(s) && SHIP_KEYS.every((k) => !running(s, k)) && s.turn <= lastOpen(s)) {
    s = setFlag(s, 'halcyonThru');
    r.push(say('helm', 'halcyonThroughLast', vars(s)));
  }
  return s;
}

function warnings(s: WorldState, r: Report[]): WorldState {
  const v = exo(s);
  // The point closing early announces itself, too late to plan around.
  if (!knows(s, 'window') && v.closeAt < ANNOUNCED && s.turn === v.closeAt - 3) {
    s = revealFact(s, 'window');
    s = setCounter(s, 'windowAt', s.turn);
    s = setFlag(s, 'windowSurprise');
    r.push(say('sensors', 'closingEarly', vars(s)));
  }
  // An unannounced second opening: seen, too brief for anyone who was not ready.
  if (v.window === 'echo' && !echoKnown(s) && s.turn === v.echoAt && !s.flags.echoMissed) {
    s = setFlag(s, 'echoMissed');
    if (SHIP_KEYS.some((k) => running(s, k))) r.push(say('sensors', 'echoUnready'));
  }
  const tk = towKey(s);
  if (tk && towLive(s) && !s.flags.towWarned && s.turn >= v.closeAt - 4 && s.turn < lastOpen(s) && eta(s, tk) > lastOpen(s)) {
    s = setFlag(s, 'towWarned');
    s = setCounter(s, 'towWarnedAt', s.turn);
    r.push(say('helm', 'towWontMake', vars(s, tk)));
  }
  // Marrow watches the chain: a pair that will not make it is a pair built on a lie.
  for (const k of SHIP_KEYS) {
    const tw = towerOf(s, k);
    if (!tw || !coupled(s, k) || s.flags[`pairWarned_${k}`] || !running(s, k)) continue;
    if (eta(s, k) > lastOpen(s)) {
      s = setFlag(s, `pairWarned_${k}`);
      r.push(say('xo', heavy(s, k) ? 'pairShortHeavy' : 'pairShort', { ...vars(s, k), tower: shipName(tw) }));
    }
  }
  if (!s.flags.halcyonThru && !tk && s.turn === v.closeAt - 1 && !s.flags.stayWithTow && !(echoKnown(s) && SHIP_KEYS.some((k) => running(s, k)))) {
    r.push(say('helm', 'breakForPoint'));
  }
  return s;
}

function fearTick(s: WorldState, r: Report[]): WorldState {
  const v = exo(s);
  if (s.turn > v.closeAt) return s;
  const base = Math.max(0, (v.nerve === 'brittle' ? 2 : 1) - (s.flags.chainFormed ? 1 : 0));
  let d = base;
  if (s.turn >= v.closeAt - 5) {
    const tk = towKey(s);
    for (const k of SHIP_KEYS) {
      if (!running(s, k) || k === tk || (towerOf(s, k) && coupled(s, k)) || towedBy(s, k)) continue;
      if (eta(s, k) > lastOpen(s)) d += 3;
    }
  }
  const before = c(s, 'fear');
  s = addFear(s, d);
  const after = c(s, 'fear');
  if (before < 60 && after >= 60) r.push(say('xo', 'fearRising'));
  if (before < 85 && after >= 85) r.push(say('tactical', 'fearBreaking'));
  if (after >= 100) {
    s = setCounter(s, 'dead', v.stampedeToll);
    return end(s, 'endStampede', r, 'endStampedeNote', 'tactical');
  }
  return s;
}

function closing(s: WorldState, r: Report[]): WorldState {
  const v = exo(s);
  const last = v.window === 'echo' ? v.echoEnd : v.closeAt;
  // The Halcyon, untowed, keeps station to the last open minute and then goes through.
  if (!halcyonThrough(s) && !towKey(s) && !s.flags.stayWithTow) {
    const waitForEcho = echoKnown(s) && SHIP_KEYS.some((k) => running(s, k)) && s.turn < v.echoAt;
    if (s.turn === v.closeAt && !waitForEcho) {
      s = setFlag(s, 'halcyonThru');
      r.push(say('helm', 'halcyonThroughClose', vars(s)));
    } else if (echoKnown(s) && s.turn === v.echoAt) {
      s = setFlag(s, 'halcyonThru');
      r.push(say('helm', 'halcyonThroughEcho', vars(s)));
    }
  }
  if (s.turn === v.closeAt && SHIP_KEYS.some((k) => running(s, k))) r.push(say('sensors', echoKnown(s) ? 'closedEchoKnown' : 'closed', vars(s)));
  const allDone = SHIP_KEYS.every((k) => !running(s, k)) && halcyonThrough(s);
  if (!allDone && s.turn < last) return s;
  return finish(s, r);
}

export function leftBehind(s: WorldState): ShipKey[] {
  return SHIP_KEYS.filter((k) => !through(s, k));
}
export function soulsLeft(s: WorldState): number {
  const v = exo(s);
  return leftBehind(s).reduce((a, k) => a + v.souls[k], 0);
}

function finish(s: WorldState, r: Report[]): WorldState {
  const left = leftBehind(s);
  const names = cap(listOf(left.map(shipName)));
  const extra = { names, left: soulsLeft(s) };
  if (s.flags.promisedAll && left.length) s = setFlag(s, 'promiseBroken');
  if (!halcyonThrough(s)) return end(s, 'endTrapped', r, 'endTrappedNote', 'helm', extra);
  if (!left.length) {
    if (s.flags.echoUsed) return end(s, 'endEcho', r, 'endEchoNote', 'sensors', extra);
    if (s.flags.chainSaved) return end(s, 'endChain', r, 'endChainNote', 'xo', extra);
    return end(s, 'endAll', r, 'endAllNote', 'xo', extra);
  }
  if (left.includes('mossback')) return end(s, 'endMany', r, 'endManyNote', 'xo', extra);
  if (left.length <= 2 && left.every((k) => sheltered(s, k))) return end(s, 'endWaits', r, 'endWaitsNote', 'xo', extra);
  return end(s, 'endLeft', r, 'endLeftNote', 'xo', extra);
}

export { DIST };
