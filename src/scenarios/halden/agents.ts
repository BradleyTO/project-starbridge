/**
 * Last Watch at Halden Gate — agents: the station's fire and Controller Brodersen, the ships in the
 * approach and Master Lindqvist, Commander Saalfeld aboard the Caliper, and the Halcyon's officers.
 * Deterministic: no randomness after setup.
 *
 * Four fronts fail at once and every order costs the captain a minute. Each front needs an officer
 * whose expertise fits it (the Chief for the fire, the helm for the lanes, Comms for the line), and some
 * moments need a decision only the captain can make, or delegate: shutting a core down cold, a hazard
 * warning on every band, which ship goes through first, Saalfeld's offer, a worn-out officer. Cmdr.
 * Marrow reads the whole board, and if given it she puts the best free officer on each open front and
 * makes the routine calls under the captain's authority, passing up only what must be the captain's.
 * One officer, seeded, is near the end of their endurance; Dr. Osei says who, and whether they are fit.
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { knows, patchCharacter, patchShip, revealFact, setCounter, setFlag } from '../../engine/state';
import { CARRIER, hv, RELIEF, SAALFELD_SHORT, STATION, YACHT } from './setup';
import {
  ACCEPT_OFFER, ASSIGN, AUTHORISE, BOARD, BROADCAST, CASUALTIES, CLEAR, CMDR_Q, CREW_Q, CUT_POWER, DECLINE, DRIVE_FIRST, EVAC, HOLD_ALL, HOLD_THEIRS, LANE_SCAN, LANES_FRONT,
  LEAVE, LIE, LINE_FRONT, MEDICS, MYSELF, OFFER_WORD, OVERRULE, PRIORITY_Q, RELIEF_TAKES, RELIEVE, SAALFELD_WORD, SHUTDOWN, STATION_FRONT, TELL, THREAT, TRACTOR_ROSE, TRUTH, VENT,
  addresseeOf, officerIn,
} from './words';

// ------------------------------------------------------------------ state helpers ---

const END_FLAGS = ['endHeld', 'endJoint', 'endClosed', 'endCost', 'endCrossed', 'endRanOut', 'endCollision', 'endStationLost', 'endShots', 'endLeft'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;

export type Front = 'station' | 'lanes' | 'line';
export const FRONTS: readonly Front[] = ['station', 'lanes', 'line'];
/** Who can hold a front: the officers' posts, their reliefs, and the captain. */
export type Post = 'xo' | 'tactical' | 'sensors' | 'helm' | 'comms' | 'engineering' | 'medical' | 'captain' | 'relief_helm' | 'relief_comms' | 'relief_engineering';
const CODE: Record<Post, number> = { xo: 1, tactical: 2, sensors: 3, helm: 4, comms: 5, engineering: 6, medical: 7, captain: 8, relief_helm: 14, relief_comms: 15, relief_engineering: 16 };
const POST_OF: Record<number, Post> = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k as Post]));
const WORN_POST: Record<string, Post> = { adeyemi: 'helm', szabo: 'comms', okafor: 'engineering' };
const RELIEF_OF: Partial<Record<Post, Post>> = { helm: 'relief_helm', comms: 'relief_comms', engineering: 'relief_engineering' };

export const ownerOf = (s: WorldState, f: Front): Post | null => POST_OF[c(s, `own_${f}`)] ?? null;
const wornPost = (s: WorldState) => WORN_POST[hv(s).worn];
const isRelieved = (s: WorldState, p: Post) => !!s.flags[`relieved_${p}`];

/** Minutes of work a post needs on a front (Infinity: cannot do it). */
function need(s: WorldState, f: Front, p: Post): number {
  const v = hv(s);
  if (f === 'station') {
    const base = { coolant: 4, cable: 3, core: 4 }[v.fire];
    if (p === 'engineering') return base;
    if (p === 'relief_engineering') return base + 1;
    if (p === 'tactical') return v.fire === 'core' ? Infinity : base + 2;
    return Infinity;
  }
  if (f === 'lanes') {
    const j = s.flags.jointWatch ? 1 : 0;
    if (p === 'helm') return 4 - j;
    if (p === 'relief_helm') return 5 - j;
    if (p === 'sensors') return 6 - j;
    return Infinity;
  }
  if (p === 'comms') return 3;
  if (p === 'xo') return 4;
  if (p === 'relief_comms') return 5;
  if (p === 'captain') return 3;
  if (p === 'tactical') return Infinity;
  return Infinity;
}
/** Can this post hold this front at all? (Rask can hold the line, badly.) */
const canHold = (s: WorldState, f: Front, p: Post) => need(s, f, p) < Infinity || (f === 'line' && p === 'tactical') || (f === 'station' && p === 'tactical');

export const stationDone = (s: WorldState) => !!(s.flags.fireOut || s.flags.evacuated);
export const lanesDone = (s: WorldState) => !!s.flags.lanesClear;
export const lineDone = (s: WorldState) => !!s.flags.lineQuiet;
export const frontDone = (s: WorldState, f: Front) => (f === 'station' ? stationDone(s) : f === 'lanes' ? lanesDone(s) : lineDone(s));
const hazardHandled = (s: WorldState) => {
  const h = hv(s).hazard;
  return h === 'none' || (h === 'drive' ? !!s.flags.driveHandled : !!s.flags.broadcast);
};
const pending = (s: WorldState, d: string) => c(s, `dec_${d}`) > 0 && !s.flags[`dec_${d}_done`];

export function vars(s: WorldState): Record<string, string | number> {
  const v = hv(s);
  return {
    turn: s.turn,
    relief: v.reliefAt,
    toRelief: Math.max(0, v.reliefAt - s.turn),
    collide: Math.max(1, Math.min(c(s, 'collideAt') || v.collideAt, hazardHandled(s) ? 99 : v.collideAt) - s.turn),
    breach: Math.max(1, v.breachAt - s.turn),
    die: Math.max(1, v.dieAt - s.turn),
    staff: v.staff,
    injured: v.injured,
    ships: v.ships,
    dead: c(s, 'dead'),
    fire: Math.round(c(s, 'fire')),
    tension: s.relations.tension,
    worn: wornName(s),
    wornShort: wornShort(s),
    reliefName: reliefNameOf(wornPost(s)),
  };
}
const wornName = (s: WorldState) => ({ adeyemi: 'Ens. Adeyemi', szabo: 'Lt. Szabo', okafor: 'Chief Okafor' })[hv(s).worn];
const wornShort = (s: WorldState) => ({ adeyemi: 'Adeyemi', szabo: 'Szabo', okafor: 'Okafor' })[hv(s).worn];
const reliefNameOf = (p: Post) => ({ helm: 'Lt. Duarte', comms: 'Ens. Kerr', engineering: 'Petty Officer Cho' } as Record<string, string>)[p] ?? 'the relief';

type Npc = 'brodersen' | 'saalfeld' | 'lindqvist';
const NPCS = new Set(['brodersen', 'saalfeld', 'lindqvist']);
type Who = Exclude<Post, 'captain'> | Npc;
function line(who: Who, key: string, s: WorldState, extra: Record<string, string | number> = {}): Report {
  if (NPCS.has(who)) return comms(who, key, { ...vars(s), ...extra });
  if (who.startsWith('relief_')) return say({ character: who }, key, { ...vars(s), ...extra });
  return say(who as Exclude<Post, 'captain' | 'relief_helm' | 'relief_comms' | 'relief_engineering'>, key, { ...vars(s), ...extra });
}
/** The person actually speaking for a post now (a relieved officer's relief speaks for them). */
const voiceOf = (s: WorldState, p: Post): Who => (p === 'captain' ? 'xo' : (isRelieved(s, p) && RELIEF_OF[p]) || p) as Who;

function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, who: Who = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(line(who, key, s));
  s = setCounter(s, 'endTurn', s.turn);
  return setFlag(s, flag);
}
const tension = (s: WorldState, d: number): WorldState => ({ ...s, relations: { ...s.relations, tension: Math.max(0, Math.min(100, Math.round(s.relations.tension + d))) } });
const raise = (s: WorldState, d: string) => (c(s, `dec_${d}`) > 0 ? s : setCounter(s, `dec_${d}`, s.turn + 1));
const decide = (s: WorldState, d: string) => setFlag(s, `dec_${d}_done`);

// ------------------------------------------------------------------ assignments ---

function assign(s: WorldState, r: Report[], f: Front, p0: Post, byBoard = false): WorldState {
  // A relieved officer's post is held by their relief.
  const p: Post = isRelieved(s, p0) && RELIEF_OF[p0] ? (RELIEF_OF[p0] as Post) : p0;
  if (frontDone(s, f)) return (r.push(line('xo', `frontDone_${f}`, s)), s);
  if (p === 'captain' && f !== 'line') return (r.push(line('xo', `captainNot_${f}`, s)), s);
  if (p === 'xo' && s.flags.board && !byBoard) return (r.push(line('xo', 'xoOnBoard', s)), s);
  if (!canHold(s, f, p)) {
    if (p === 'medical' && f === 'station') return sendMedics(s, r);
    return (r.push(line(voiceOf(s, p), `cannot_${f}`, s)), s);
  }
  if (ownerOf(s, f) === p) return (r.push(line(voiceOf(s, p), `already_${f}`, s)), s);
  // An officer holds one front at a time.
  for (const g of FRONTS) {
    if (g !== f && ownerOf(s, g) === p && !frontDone(s, g)) {
      s = setCounter(s, `own_${g}`, 0);
      r.push(line('xo', `uncovered_${g}`, s, { who: postName(p) }));
    }
  }
  if (p === 'xo' && s.flags.board) s = setFlag(s, 'board', false);
  const prev = ownerOf(s, f);
  s = setCounter(s, `own_${f}`, CODE[p]);
  s = setFlag(s, `everOwned_${f}`);
  if (!c(s, `firstOwnedAt_${f}`)) s = setCounter(s, `firstOwnedAt_${f}`, s.turn + 1);
  if (f === 'line') s = setCounter(s, 'lineMinutes', 0);
  if (f === 'line' && p === 'tactical') s = setFlag(s, 'raskOnLine');
  if (f === 'lanes' && p === 'sensors') s = setFlag(s, 'vargaOnLanes');
  if (prev && prev !== p) r.push(line('xo', 'handedOver', s, { from: postName(prev), to: postName(p) }));
  r.push(line(p === 'captain' ? 'xo' : voiceOf(s, p), `take_${f}_${keyOf(p)}`, s));
  return s;
}
const keyOf = (p: Post) => (p.startsWith('relief_') ? 'relief' : p);
export const postName = (p: Post) =>
  ({ xo: 'Cmdr. Marrow', tactical: 'Lt. Cmdr. Rask', sensors: 'Lt. Varga', helm: 'Ens. Adeyemi', comms: 'Lt. Szabo', engineering: 'Chief Okafor', medical: 'Dr. Osei', captain: 'you', relief_helm: 'Lt. Duarte', relief_comms: 'Ens. Kerr', relief_engineering: 'Petty Officer Cho' })[p];

function frontOf(t: string): Front | null {
  const hits: [Front, number][] = [];
  const add = (f: Front, re: RegExp) => {
    const m = re.exec(t);
    if (m) hits.push([f, m.index]);
  };
  add('line', LINE_FRONT);
  add('lanes', LANES_FRONT);
  add('station', STATION_FRONT);
  if (!hits.length) return null;
  hits.sort((a, b) => a[1] - b[1]);
  return hits[0][0];
}

// ------------------------------------------------------------------ the watch: fitness ---

function relieve(s: WorldState, r: Report[], p: Post): WorldState {
  if (!RELIEF_OF[p]) return (r.push(line('xo', 'noRelief', s, { who: postName(p) })), s);
  if (isRelieved(s, p)) return (r.push(line('xo', 'alreadyRelieved', s, { who: postName(p) })), s);
  s = setFlag(s, `relieved_${p}`);
  const worn = p === wornPost(s);
  if (worn) {
    s = setFlag(s, 'relievedWorn');
    s = decide(s, 'relieve');
    if (!s.flags.wornErred) s = setFlag(s, 'relievedInTime');
  } else s = setFlag(s, 'relievedNeedlessly');
  const rel = RELIEF_OF[p] as Post;
  for (const f of FRONTS) if (ownerOf(s, f) === p) s = setCounter(s, `own_${f}`, CODE[rel]);
  r.push(line(rel as Who, `reliefTakes_${p}`, s));
  if (!worn && s.flags.oseiAdvised) r.push(line('medical', 'wrongOneRelieved', s));
  return s;
}

function clearForDuty(s: WorldState, r: Report[]): WorldState {
  if (s.flags.relievedWorn) return (r.push(line('medical', 'alreadyOff', s)), s);
  if (s.flags.wornCleared) return (r.push(line('medical', 'clearedAlready', s)), s);
  s = revealFact(s, 'worn');
  s = setFlag(s, 'wornCleared');
  s = setFlag(s, 'oseiAdvised');
  s = decide(s, 'relieve');
  r.push(line('medical', 'clearedForSpell', s));
  return s;
}

function overrule(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.oseiAdvised || s.flags.relievedWorn || s.flags.wornCleared) return (r.push(line('xo', 'overruleWhat', s)), s);
  s = setFlag(s, 'overruledDoctor');
  s = decide(s, 'relieve');
  r.push(line('medical', 'overruled', s));
  return s;
}

function crewReport(s: WorldState, r: Report[]): WorldState {
  s = revealFact(s, 'worn');
  if (!s.flags.oseiAdvised) s = setCounter(s, 'advisedAt', s.turn + 1);
  s = setFlag(s, 'oseiAdvised');
  s = setFlag(s, 'askedDoctor');
  if (s.flags.relievedWorn) return (r.push(line('medical', 'crewAfterRelief', s)), s);
  if (s.flags.wornCleared) return (r.push(line('medical', 'crewCleared', s)), s);
  s = raise(s, 'relieve');
  r.push(line('medical', `crewWorn_${hv(s).worn}`, s));
  return s;
}

// ------------------------------------------------------------------ decisions ---

function authoriseShutdown(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (v.fire !== 'core' || !knows(s, 'fire')) return (r.push(line('engineering', v.fire === 'core' ? 'shutdownWhat' : 'shutdownNotCore', s)), s);
  if (s.flags.shutdownAuth) return (r.push(line('engineering', 'shutdownAlready', s)), s);
  s = setFlag(s, 'shutdownAuth');
  s = decide(s, 'shutdown');
  const o = ownerOf(s, 'station');
  r.push(line(o && (o === 'engineering' || o === 'relief_engineering') ? voiceOf(s, o) : 'engineering', o === 'engineering' || o === 'relief_engineering' ? 'shutdownGo' : 'shutdownNobody', s));
  return s;
}

function broadcastWarning(s: WorldState, r: Report[], hold: boolean): WorldState {
  const v = hv(s);
  if (s.flags.broadcast) return (r.push(line('comms', 'broadcastAlready', s)), s);
  s = setFlag(s, 'broadcast');
  s = decide(s, 'broadcast');
  if (v.hazard === 'deaf') s = revealFact(s, 'hazard');
  if (v.cmdr === 'anxious') s = tension(s, -10);
  r.push(line(voiceOf(s, 'comms'), `broadcast_${v.hazard}`, s));
  if (hold) s = holdAll(s, r);
  return s;
}

function holdAll(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (lanesDone(s)) return (r.push(line('helm', 'lanesAlreadyClear', s)), s);
  if (c(s, 'holdUsed')) return (r.push(line('helm', 'holdAgain', s)), s);
  s = setCounter(s, 'holdUsed', 1);
  s = setCounter(s, 'collideAt', (c(s, 'collideAt') || v.collideAt) + 4);
  s = setFlag(s, 'heldTraffic');
  r.push(line('helm', v.hazard === 'none' || hazardHandled(s) ? 'holdWorks' : `holdNotAll_${v.hazard}`, s));
  return s;
}

function driveFirst(s: WorldState, r: Report[], how: 'first' | 'tractor'): WorldState {
  const v = hv(s);
  if (s.flags.driveHandled) return (r.push(line('helm', 'driveAlready', s)), s);
  if (v.hazard !== 'drive') {
    s = setFlag(s, 'roseFirstNoNeed');
    r.push(line('helm', how === 'tractor' ? 'tractorNoNeed' : 'roseFirstNoNeed', s));
    return s;
  }
  s = revealFact(s, 'hazard');
  s = setFlag(s, 'driveHandled');
  s = decide(s, 'drive');
  r.push(line('helm', how === 'tractor' ? 'roseTractored' : 'roseFirst', s));
  return s;
}

function sendMedics(s: WorldState, r: Report[]): WorldState {
  if (s.flags.medicsSent) return (r.push(line('medical', 'medicsAlready', s)), s);
  if (s.flags.evacuated) return (r.push(line('medical', 'medicsAboard', s)), s);
  s = setFlag(s, 'medicsSent');
  s = setCounter(s, 'medicsAt', s.turn + 1);
  r.push(line('medical', s.flags.injuredDied ? 'medicsLate' : 'medicsGo', s));
  return s;
}

function evacuate(s: WorldState, r: Report[]): WorldState {
  if (s.flags.evacuated || c(s, 'evacAt')) return (r.push(line('tactical', 'evacAlready', s)), s);
  if (s.flags.fireOut) {
    s = setFlag(s, 'evacNoNeed');
  }
  s = setCounter(s, 'evacAt', s.turn + 2);
  s = setFlag(s, 'evacOrdered');
  r.push(line('tactical', s.flags.fireOut ? 'evacAfterOut' : 'evacStart', s));
  return s;
}

function cutPower(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (s.flags.fireOut) return (r.push(line('engineering', 'fireAlreadyOut', s)), s);
  if (v.fire === 'cable') {
    s = revealFact(s, 'fire');
    s = setFlag(s, 'fireOut');
    s = setFlag(s, 'powerCut');
    s = setCounter(s, 'fire', 0);
    r.push(line('engineering', 'powerCutOut', s));
    return s;
  }
  r.push(line('engineering', `powerCutNo_${v.fire}`, s));
  return s;
}

function vent(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (s.flags.fireOut) return (r.push(line('engineering', 'fireAlreadyOut', s)), s);
  if (v.fire !== 'coolant') return (r.push(line('engineering', `ventNo_${v.fire}`, s)), s);
  if (!s.flags.evacuated && !s.flags.sectionClear) {
    s = setFlag(s, 'ventRefused');
    r.push(line('engineering', 'ventPeople', s));
    return s;
  }
  s = revealFact(s, 'fire');
  s = setFlag(s, 'fireOut');
  s = setCounter(s, 'fire', 0);
  r.push(line('engineering', 'ventedOut', s));
  return s;
}

export function laneScan(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  s = revealFact(s, 'hazard');
  s = setFlag(s, 'lanesScanned');
  if (v.hazard === 'deaf') s = raise(s, 'broadcast');
  r.push(line('sensors', `laneScan_${v.hazard}`, s));
  return s;
}

function takeBoard(s: WorldState, r: Report[]): WorldState {
  if (s.flags.board) return (r.push(line('xo', 'boardAlready', s)), s);
  for (const f of FRONTS) if (ownerOf(s, f) === 'xo') s = setCounter(s, `own_${f}`, 0);
  s = setFlag(s, 'board');
  s = setFlag(s, 'boardGiven');
  s = setCounter(s, 'boardAt', s.turn + 1);
  r.push(line('xo', 'boardTaken', s));
  return s;
}

function sitrep(s: WorldState, r: Report[]): WorldState {
  s = revealFact(s, 'clocks');
  s = setFlag(s, 'askedPriority');
  const order = urgency(s).filter((f) => !frontDone(s, f));
  if (!order.length) return (r.push(line('xo', 'sitrepAllDone', s)), s);
  const parts = order.map((f) => `${f}:${ownerOf(s, f) ? 'held' : 'open'}`).join(',');
  r.push(line('xo', 'sitrep', s, { order: parts }));
  return s;
}

/** The fronts in the order they break, soonest first. */
export function urgency(s: WorldState): Front[] {
  const v = hv(s);
  const t = s.turn;
  const fireGrow = ownerOf(s, 'station') ? 2 : 7;
  const station = v.fire === 'core' ? v.breachAt : t + Math.max(1, Math.ceil((100 - c(s, 'fire')) / fireGrow));
  const lanes = hazardHandled(s) ? c(s, 'collideAt') || v.collideAt : Math.min(c(s, 'collideAt') || v.collideAt, v.collideAt);
  const line_ = ownerOf(s, 'line') ? 99 : t + Math.max(1, Math.ceil((100 - s.relations.tension) / (v.cmdr === 'anxious' ? 8 : 6)));
  const at: Record<Front, number> = { station, lanes, line: Math.min(line_, v.cmdr === 'opportunist' ? v.offerAt + 3 : 99, v.cmdr === 'correct' ? v.demandAt + 3 : 99) };
  return [...FRONTS].sort((a, b) => at[a] - at[b] || FRONTS.indexOf(a) - FRONTS.indexOf(b));
}
export function deadlineOf(s: WorldState, f: Front): number {
  const v = hv(s);
  if (f === 'station') return v.fire === 'core' ? v.breachAt : s.turn + Math.max(1, Math.ceil((100 - c(s, 'fire')) / (ownerOf(s, 'station') ? 2 : 7)));
  if (f === 'lanes') return hazardHandled(s) ? c(s, 'collideAt') || v.collideAt : v.collideAt;
  return s.turn + Math.max(1, Math.ceil((100 - s.relations.tension) / 6));
}

// ------------------------------------------------------------------ Commander Saalfeld ---

const AGREE = /^\s*(yes|agreed|very well|done|deal|i agree|accepted|i accept|please do|thank you,? (commander|yes)|gladly)\b/;

export function saalfeldRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = hv(s);
  const first = !s.flags.spokeSaalfeld;
  if (first) s = setFlag(s, 'spokeSaalfeld');
  if (settled(s)) return (r.push(line('saalfeld', 'saalfeldAfter', s)), s);
  if (!t) {
    r.push(line('saalfeld', first ? `saalfeldGreets_${v.cmdr}` : pending(s, 'offer') ? `saalfeldWaitsOffer_${v.cmdr}` : 'saalfeldStatus', s));
    return s;
  }
  // The captain's own words, on the record.
  s = setFlag(s, 'captainSpoke');
  if (s.turn >= v.demandAt) s = decide(s, 'word');
  s = setCounter(s, 'lastSpoke', s.turn);
  const capOwns = !ownerOf(s, 'line') || ownerOf(s, 'line') === 'captain';
  const progress = (x: WorldState) => (capOwns && !lineDone(x) ? setCounter(x, 'prog_line', c(x, 'prog_line') + 1) : x);
  if (THREAT.test(t)) {
    s = setFlag(s, 'threatened');
    s = tension(s, 25);
    r.push(line('saalfeld', 'saalfeldThreatened', s));
    return s;
  }
  if (pending(s, 'offer') && (DECLINE.test(t) || (ACCEPT_OFFER.test(t) || AGREE.test(t)))) return answerOffer(s, r, DECLINE.test(t) ? 'decline' : 'accept');
  if (HOLD_THEIRS.test(t)) return askHoldTheirs(s, r);
  if (DECLINE.test(t) && /\b(team|people|aboard|board|personnel)\b/.test(t)) {
    s = setFlag(s, 'preDeclined');
    if (v.cmdr === 'opportunist') s = setFlag(s, 'offerDeclined');
    r.push(line('saalfeld', `preDeclined_${v.cmdr}`, s));
    return s;
  }
  if (LIE.test(t) && !TRUTH.test(t)) {
    s = setFlag(s, 'lied');
    s = setCounter(s, 'lieAt', s.turn + 1);
    s = tension(s, -5);
    r.push(line('saalfeld', 'saalfeldLiedTo', s));
    return s;
  }
  if (TRUTH.test(t)) {
    const again = !!s.flags.truthTold;
    s = setFlag(s, 'truthTold');
    s = setFlag(s, 'askAnswered');
    s = tension(s, again ? -4 : v.cmdr === 'opportunist' ? -6 : -14);
    s = progress(s);
    r.push(line('saalfeld', again ? 'saalfeldTruthAgain' : `saalfeldTruth_${v.cmdr}`, s));
    return s;
  }
  s = tension(s, -3);
  s = progress(s);
  r.push(line('saalfeld', 'saalfeldListens', s));
  return s;
}

function answerOffer(s: WorldState, r: Report[], how: 'accept' | 'decline'): WorldState {
  const v = hv(s);
  s = decide(s, 'offer');
  if (how === 'decline') {
    s = setFlag(s, 'offerDeclined');
    if (v.cmdr === 'opportunist') s = tension(s, 8);
    r.push(line('saalfeld', `offerDeclined_${v.cmdr}`, s));
    return s;
  }
  s = setFlag(s, 'offerAccepted');
  if (v.cmdr === 'opportunist') {
    s = setFlag(s, 'guestsAboard');
    return end(s, 'endCrossed', r, 'guestsBoard', 'saalfeld');
  }
  return joint(s, r);
}

function joint(s: WorldState, r: Report[]): WorldState {
  if (s.flags.jointWatch) return (r.push(line('saalfeld', 'jointAlready', s)), s);
  s = setFlag(s, 'jointWatch');
  s = setCounter(s, 'collideAt', (c(s, 'collideAt') || hv(s).collideAt) + 3);
  s = tension(s, -10);
  r.push(line('saalfeld', 'jointAgreed', s));
  r.push(line(coordinated(s) ? 'xo' : 'comms', coordinated(s) ? 'jointCoordinate' : 'jointNoCoordinator', s));
  return s;
}

/** A joint watch is one watch only if someone here coordinates both sides' traffic: Cmdr. Marrow, on the board or the line. */
export const coordinated = (s: WorldState) => !!(s.flags.board || ownerOf(s, 'line') === 'xo');

function askHoldTheirs(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  s = setFlag(s, 'askedJoint');
  if (v.cmdr === 'opportunist') {
    s = raise(s, 'offer');
    r.push(line('saalfeld', 'jointPrice', s));
    return s;
  }
  if (pending(s, 'offer')) s = decide(s, 'offer');
  return joint(s, r);
}

// ------------------------------------------------------------------ Controller Brodersen ---

export function brodersenRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = hv(s);
  const first = !s.flags.spokeBrodersen;
  if (first) s = setFlag(s, 'spokeBrodersen');
  if (settled(s)) return (r.push(line('brodersen', 'brodersenAfter', s)), s);
  if (!t) {
    if (first) s = revealFact(s, 'fire');
    r.push(line('brodersen', s.flags.evacuated ? 'brodersenAboard' : s.flags.fireOut ? 'brodersenOut' : first ? `brodersenGreets_${v.fire}` : 'brodersenStatus', s));
    return s;
  }
  if (EVAC.test(t) || /\b(get (your|her) people (off|out)|abandon)\b/.test(t)) return evacuate(s, r);
  if (/\b(clear|out of|leave|get out of)\b.{0,20}\b(power section|the section|that section)\b/.test(t)) {
    s = setFlag(s, 'sectionClear');
    r.push(line('brodersen', 'sectionCleared', s));
    return s;
  }
  if (MEDICS.test(t) || CASUALTIES.test(t)) return sendMedics(s, r);
  r.push(line('brodersen', 'brodersenListens', s));
  return s;
}

// ------------------------------------------------------------------ Master Lindqvist ---

export function lindqvistRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = hv(s);
  const first = !s.flags.spokeLindqvist;
  if (first) s = setFlag(s, 'spokeLindqvist');
  if (settled(s)) return (r.push(line('lindqvist', 'lindqvistAfter', s)), s);
  if (!t) {
    if (first) {
      s = revealFact(s, 'hazard');
      if (v.hazard === 'deaf') s = raise(s, 'broadcast');
    }
    r.push(line('lindqvist', lanesDone(s) ? 'lindqvistClear' : first ? `lindqvistGreets_${v.hazard}` : 'lindqvistStatus', s));
    return s;
  }
  if (/\b(first|through|go now|ahead|priority)\b/.test(t) && !/\bhold\b/.test(t)) return driveFirst(s, r, 'first');
  if (/\b(hold|stop|heave to|stay put)\b/.test(t)) {
    r.push(line('lindqvist', v.hazard === 'drive' && !s.flags.driveHandled ? 'lindqvistCannotHold' : 'lindqvistHolds', s));
    return s;
  }
  r.push(line('lindqvist', 'lindqvistListens', s));
  return s;
}

// ------------------------------------------------------------------ orders ---

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) return (r.push(say('xo', 'afterEnd')), s);
  const named = officerIn(t);
  const addressed = (named ?? (role === 'science' ? 'sensors' : role === 'ops' ? 'engineering' : role || null)) as Post | null;

  // Words for someone: Saalfeld, Brodersen or Lindqvist.
  const to = TELL.test(t) && !(ASSIGN.test(t) && named && !/\b(tell|ask|inform|say to)\b/.test(t)) ? addresseeOf(t) : null;
  if (to === 'saalfeld') return (r.push(say('comms', 'relaySaalfeld')), saalfeldRespond(s, t, r));
  if (to === 'brodersen') return (r.push(say('comms', 'relayBrodersen')), brodersenRespond(s, t, r));
  if (to === 'lindqvist') return (r.push(say('comms', 'relayLindqvist')), lindqvistRespond(s, t, r));

  if (BOARD.test(t) && (role === 'xo' || named === 'xo' || !named)) return takeBoard(s, r);

  // The watch: relief, the doctor's clearance, overruling her.
  if (RELIEF_TAKES.test(t)) {
    const rel = (/\bduarte\b/.test(t) ? 'helm' : /\bkerr\b/.test(t) ? 'comms' : 'engineering') as Post;
    if (!isRelieved(s, rel)) s = relieve(s, r, rel);
    const f = frontOf(t);
    const rp = RELIEF_OF[rel] as Post;
    if (f && ownerOf(s, f) !== rp && canHold(s, f, rp)) s = assign(s, r, f, rp);
    return s;
  }
  if (RELIEVE.test(t) && named && named !== 'medical') return relieve(s, r, named as Post);
  if (RELIEVE.test(t) && !named && role && role !== 'medical') return relieve(s, r, role as Post);
  if (CLEAR.test(t)) return clearForDuty(s, r);
  if (OVERRULE.test(t) && s.flags.oseiAdvised) return overrule(s, r);

  // Decisions.
  if (SHUTDOWN.test(t)) return authoriseShutdown(s, r);
  if (BROADCAST.test(t)) return broadcastWarning(s, r, HOLD_ALL.test(t));
  if (TRACTOR_ROSE.test(t)) return driveFirst(s, r, 'tractor');
  if (DRIVE_FIRST.test(t)) return driveFirst(s, r, 'first');
  if (HOLD_ALL.test(t) && !/\b(their|your|his) side\b/.test(t)) return holdAll(s, r);
  if (HOLD_THEIRS.test(t)) return (r.push(say('comms', 'relaySaalfeld')), askHoldTheirs(s, r));
  if (EVAC.test(t)) return evacuate(s, r);
  if (MEDICS.test(t) || (role === 'medical' && CASUALTIES.test(t))) return sendMedics(s, r);
  if (CUT_POWER.test(t)) return cutPower(s, r);
  if (/\bvent\b/.test(t) && VENT.test(t)) return vent(s, r);
  if (LANE_SCAN.test(t) && !ASSIGN_LANES(t)) return laneScan(s, r);
  if ((ACCEPT_OFFER.test(t) || DECLINE.test(t)) && (OFFER_WORD.test(t) || SAALFELD_WORD.test(t))) {
    if (!pending(s, 'offer')) {
      if (DECLINE.test(t) && hv(s).cmdr === 'opportunist') {
        s = setFlag(s, 'preDeclined');
        s = setFlag(s, 'offerDeclined');
        return (r.push(say('comms', 'relaySaalfeld')), r.push(line('saalfeld', 'preDeclined_opportunist', s)), s);
      }
      return (r.push(line('comms', 'noOffer', s)), s);
    }
    r.push(say('comms', 'relaySaalfeld'));
    return answerOffer(s, r, DECLINE.test(t) ? 'decline' : 'accept');
  }

  // Assignments.
  const f = CASUALTIES.test(t) && !LINE_FRONT.test(t) ? null : frontOf(t);
  if (CASUALTIES.test(t) && (addressed === 'medical' || !addressed)) return sendMedics(s, r);
  if (f) {
    if (MYSELF.test(t) && !named) return assign(s, r, f, 'captain');
    if (addressed) return assign(s, r, f, addressed);
    if (s.flags.board) return (r.push(line('xo', 'boardWillCover', s)), s);
    r.push(line('xo', `whoFor_${f}`, s));
    return s;
  }
  if (LEAVE.test(t)) {
    s = setFlag(s, 'leftGate');
    return end(s, 'endLeft', r, 'leaving', 'helm');
  }
  // "Go ahead", "approved", "do it": the most recent decision waiting on the captain.
  if (AUTHORISE.test(t)) return authoriseLatest(s, r);
  r.push(say('xo', 'haldenUnclear', { description: t.slice(0, 80) }));
  return s;
}
const ASSIGN_LANES = (t: string) => /\b(take|run|handle|you have|manage)\b/.test(t);

function authoriseLatest(s: WorldState, r: Report[]): WorldState {
  const open = (['shutdown', 'drive', 'broadcast', 'relieve', 'offer'] as const).filter((d) => pending(s, d)).sort((a, b) => c(s, `dec_${b}`) - c(s, `dec_${a}`));
  const d = open[0];
  if (!d) return (r.push(line('xo', 'nothingPending', s)), s);
  if (d === 'shutdown') return authoriseShutdown(s, r);
  if (d === 'drive') return driveFirst(s, r, 'first');
  if (d === 'broadcast') return broadcastWarning(s, r, false);
  if (d === 'relieve') return relieve(s, r, wornPost(s));
  return (r.push(say('comms', 'relaySaalfeld')), answerOffer(s, r, 'accept'));
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  const v = hv(s);
  if (settled(s)) return (r.push(say('xo', 'afterEnd')), s);
  if (CREW_Q.test(t) || (role === 'medical' && /\b(crew|bridge|watch|officers|everyone|us)\b/.test(t))) return crewReport(s, r);
  if (CMDR_Q.test(t) || (role === 'comms' && /\b(saalfeld|commander|him|the line)\b/.test(t))) {
    r.push(line(voiceOf(s, 'comms'), knows(s, 'cmdr') ? `cmdrIs_${v.cmdr}` : s.flags.spokeSaalfeld ? 'cmdrReading' : 'cmdrUnknown', s));
    return s;
  }
  if (role === 'engineering' && /\b(fire|core|station)\b/.test(t)) {
    r.push(line(voiceOf(s, 'engineering'), knows(s, 'fire') ? `fireIs_${v.fire}` : 'fireUnknown', s));
    return s;
  }
  if (role === 'helm' && /\b(lanes?|traffic|ships|approach)\b/.test(t)) {
    r.push(line(voiceOf(s, 'helm'), knows(s, 'hazard') ? `hazardIs_${v.hazard}` : 'hazardUnknown', s));
    return s;
  }
  if (PRIORITY_Q.test(t) || role === 'xo') return sitrep(s, r);
  r.push(line('xo', 'statusReport', s));
  return s;
}

// ------------------------------------------------------------------ clock ---

export function simulate(s: WorldState, _rng: Rng): Applied {
  const reports: Report[] = [];
  const step = (fn: (s: WorldState, r: Report[]) => WorldState) => {
    if (s.outcome || settled(s)) return;
    s = fn(s, reports);
  };
  step(housekeeping);
  step(forceTick);
  step(boardTick);
  step(workTick);
  step(stationTick);
  step(lanesTick);
  step(lineTick);
  step(resolveTick);
  return { state: s, reports };
}

function housekeeping(s: WorldState, _r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = patchShip(s, id, { nav: null, velocity: { x: 0, y: 0 } });
  }
  return s;
}

/** The shared engine's force and help: shots, locks, shields, transporters, medical teams, leaving. */
function forceTick(s: WorldState, r: Report[]): WorldState {
  const h = s.ships.halcyon;
  if (s.flags.jumped || s.flags.leftReach) {
    s = setFlag(s, 'leftGate');
    return end(s, 'endLeft', r, null);
  }
  if (s.flags.shotsFired) {
    s = setFlag(s, 'forceUsed');
    return end(s, 'endShots', r, 'shotsAtGate', 'tactical');
  }
  if (h.weapons.target === 'cruiser' || h.tractor.target === 'cruiser') {
    s = setFlag(s, 'forceUsed');
    if (!s.flags.lockedOn) {
      s = setFlag(s, 'lockedOn');
      s = tension(s, 40);
      r.push(line('saalfeld', 'lockSeen', s));
    } else s = tension(s, 10);
  }
  if (h.shields.raised && !s.flags.shieldsSeen) {
    s = setFlag(s, 'shieldsSeen');
    s = tension(s, 10);
    r.push(line(voiceOf(s, 'comms'), 'shieldsSeen', s));
  }
  const refused = (s.refusals ?? []).filter((x) => /halden|station|tarrant|marchesa/i.test(x.order)).length;
  if (refused > c(s, 'refusalsSeen')) {
    s = setCounter(s, 'refusalsSeen', refused);
    s = setFlag(s, 'weaponsOrdered');
  }
  if (c(s, 'rescued') > 0 && !s.flags.evacuated && !c(s, 'evacAt')) {
    s = setFlag(s, 'evacOrdered');
    s = setCounter(s, 'evacAt', s.turn + 1);
  }
  if (s.flags.medicalSent && !s.flags.medicsSent) {
    s = setFlag(s, 'medicsSent');
    s = setCounter(s, 'medicsAt', s.turn);
  }
  if (s.flags.kestrelStable && !s.flags.suppressionRestored && !s.flags.fireOut) {
    s = setFlag(s, 'suppressionRestored');
    s = setCounter(s, 'fire', Math.max(0, c(s, 'fire') - 10));
  }
  return s;
}

/** Cmdr. Marrow on the board: covers the open fronts with the best free officer and makes the routine calls. */
function boardTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.board) return s;
  const v = hv(s);
  // One assignment a minute, most urgent first.
  const open = urgency(s).filter((f) => !frontDone(s, f) && !ownerOf(s, f));
  if (open.length) {
    const f = open[0];
    const pref: Record<Front, Post[]> = { station: ['engineering', 'tactical'], lanes: ['helm', 'sensors'], line: ['comms'] };
    const busy = new Set(FRONTS.filter((g) => !frontDone(s, g)).map((g) => ownerOf(s, g)).filter(Boolean));
    const p = pref[f].map((x) => (isRelieved(s, x) && RELIEF_OF[x] ? (RELIEF_OF[x] as Post) : x)).find((x) => !busy.has(x));
    if (p) {
      r.push(line('xo', 'boardAssigns', s, { who: postName(p), front: f }));
      s = setFlag(s, 'boardAssigned');
      s = assign(s, r, f, p, true);
    } else r.push(line('xo', `boardNobody_${f}`, s));
  }
  // Routine decisions, after a minute with the captain.
  const ripe = (d: string) => pending(s, d) && s.turn >= c(s, `dec_${d}`);
  if (ripe('shutdown')) {
    r.push(line('xo', 'boardShutdown', s));
    s = setFlag(s, 'boardDecided');
    s = authoriseShutdown(s, r);
  }
  if (ripe('broadcast')) {
    r.push(line('xo', 'boardBroadcast', s));
    s = setFlag(s, 'boardDecided');
    s = broadcastWarning(s, r, false);
  }
  if (ripe('drive')) {
    r.push(line('xo', 'boardDrive', s));
    s = setFlag(s, 'boardDecided');
    s = driveFirst(s, r, 'first');
  }
  if (ripe('offer') && v.cmdr === 'anxious') {
    r.push(line('xo', 'boardJoint', s));
    s = setFlag(s, 'boardDecided');
    s = answerOffer(s, r, 'accept');
  }
  if (!s.flags.medicsSent && !s.flags.evacuated && !s.flags.injuredDied && s.turn >= c(s, 'boardAt') + 1) {
    r.push(line('xo', 'boardMedics', s));
    s = setFlag(s, 'boardDecided');
    s = sendMedics(s, r);
  }
  if (pending(s, 'offer') && v.cmdr === 'opportunist' && !s.flags.boardWarnedOffer) {
    s = setFlag(s, 'boardWarnedOffer');
    r.push(line('xo', 'boardOfferYours', s));
  }
  if (pending(s, 'word') && !s.flags.boardWarnedWord) {
    s = setFlag(s, 'boardWarnedWord');
    r.push(line('xo', 'boardWordYours', s));
  }
  return s;
}

/** Each officer works their front; the worn officer's endurance runs down. */
function workTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  const wp = wornPost(s);
  const wornWorking = !isRelieved(s, wp) && FRONTS.some((f) => ownerOf(s, f) === wp && !frontDone(s, f));
  for (const f of FRONTS) {
    const o = ownerOf(s, f);
    if (!o || frontDone(s, f)) continue;
    if (o === 'captain') continue; // the captain's line moves by what is said
    if (f === 'line' && o === 'tactical') continue;
    if (f === 'station' && v.fire === 'core' && o === 'tactical') {
      if (!s.flags.raskCore) {
        s = setFlag(s, 'raskCore');
        r.push(line('tactical', 'raskCannotCore', s));
      }
      continue;
    }
    const p = c(s, `prog_${f}`);
    // A core cannot be finished without the captain's authority to shut it down.
    if (f === 'station' && v.fire === 'core' && p >= 1 && !s.flags.shutdownAuth) continue;
    // The lanes cannot be cleared past a hazard nobody has handled.
    if (f === 'lanes' && knows(s, 'hazard') && !hazardHandled(s) && p >= need(s, f, o) - 1) continue;
    s = setCounter(s, `prog_${f}`, p + 1);
  }
  if (wornWorking && !s.flags.wornCleared) {
    const w = c(s, 'wornWorked') + 1;
    s = setCounter(s, 'wornWorked', w);
    if (w === v.endurance && !s.flags.oseiAdvised) {
      s = revealFact(s, 'worn');
      s = setFlag(s, 'oseiAdvised');
      s = setFlag(s, 'oseiVolunteered');
      s = setCounter(s, 'advisedAt', s.turn + 1);
      s = raise(s, 'relieve');
      r.push(line('medical', `oseiWarns_${v.worn}`, s));
    }
    if (w === v.endurance + 1 && !s.flags.wornErred) s = wornError(s, r);
  }
  return s;
}

function wornError(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  s = setFlag(s, 'wornErred');
  if (v.worn === 'adeyemi') {
    s = setCounter(s, 'prog_lanes', Math.max(0, c(s, 'prog_lanes') - 2));
    s = setCounter(s, 'collideAt', (c(s, 'collideAt') || v.collideAt) - 2);
  } else if (v.worn === 'szabo') {
    s = tension(s, 25);
    s = setCounter(s, 'prog_line', Math.max(0, c(s, 'prog_line') - 1));
  } else {
    s = setCounter(s, 'fire', Math.min(99, c(s, 'fire') + 25));
    s = setCounter(s, 'prog_station', Math.max(0, c(s, 'prog_station') - 1));
  }
  r.push(line(WORN_POST[v.worn] as Who, `wornError_${v.worn}`, s));
  r.push(line('medical', 'oseiAfterError', s));
  return s;
}

function stationTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  const o = ownerOf(s, 'station');
  // The evacuation lands.
  if (c(s, 'evacAt') && !s.flags.evacuated && s.turn >= c(s, 'evacAt')) {
    const k = s.ships.kestrel;
    const moved = k.souls;
    s = patchShip(s, 'kestrel', { souls: 0, disposition: 'evacuated' });
    s = patchShip(s, 'halcyon', { souls: s.ships.halcyon.souls + moved });
    s = patchCharacter(s, 'brodersen', { ship: 'halcyon' });
    s = setFlag(s, 'evacuated');
    s = setFlag(s, 'sectionClear');
    r.push(line('tactical', 'evacDone', s, { moved }));
  }
  // The injured.
  if (!s.flags.injuredSafe && !s.flags.injuredDied) {
    if (s.flags.medicsSent || s.flags.evacuated) {
      s = setFlag(s, 'injuredSafe');
      if (s.flags.medicsSent && s.turn >= c(s, 'medicsAt')) r.push(line('medical', 'medicsHaveThem', s));
    } else if (s.turn >= v.dieAt) {
      s = setFlag(s, 'injuredDied');
      s = setCounter(s, 'dead', c(s, 'dead') + v.injured);
      r.push(line('brodersen', 'injuredDied', s));
    }
  }
  if (s.flags.fireOut) return s;
  const p = c(s, 'prog_station');
  // Discovery: the engineer's first minute reads the fire.
  if (o && (o === 'engineering' || o === 'relief_engineering') && p >= 1 && !s.flags.fireRead) {
    s = setFlag(s, 'fireRead');
    s = revealFact(s, 'fire');
    if (v.fire === 'core' && !s.flags.shutdownAuth) s = raise(s, 'shutdown');
    r.push(line(voiceOf(s, o), `fireRead_${v.fire}`, s));
  }
  if (o && o !== 'medical' && p >= need(s, 'station', o)) {
    s = setFlag(s, 'fireOut');
    s = setCounter(s, 'fire', 0);
    r.push(line(o === 'tactical' ? 'tactical' : voiceOf(s, o), `fireOut_${v.fire}`, s));
    return s;
  }
  // The fire grows.
  const grow = !o ? 7 : o === 'tactical' ? 2 : v.fire === 'core' && p >= 1 && !s.flags.shutdownAuth ? 2 : 0;
  s = setCounter(s, 'fire', Math.min(100, c(s, 'fire') + grow));
  if (v.fire === 'core' && s.turn === v.breachAt - 2 && !s.flags.breachWarned && !s.flags.shutdownAuth) {
    s = setFlag(s, 'breachWarned');
    r.push(line('engineering', o ? 'breachSoonOwned' : 'breachSoon', s));
  }
  if (v.fire === 'core' && s.turn >= v.breachAt && !s.flags.breach) {
    s = setFlag(s, 'breach');
    if (s.flags.evacuated) {
      r.push(line('sensors', 'coreBreachEmpty', s));
      return s;
    }
    s = setCounter(s, 'dead', c(s, 'dead') + s.ships.kestrel.souls);
    s = patchShip(s, 'kestrel', { souls: 0, disposition: 'evacuated' });
    return end(s, 'endStationLost', r, 'coreBreach', 'sensors');
  }
  if (v.fire !== 'core' && c(s, 'fire') >= 100) {
    if (s.flags.evacuated) {
      if (!s.flags.burnedOut) {
        s = setFlag(s, 'burnedOut');
        r.push(line('sensors', 'burnedOutEmpty', s));
      }
      return s;
    }
    const lost = Math.min(v.fireDead, s.ships.kestrel.souls);
    s = setCounter(s, 'dead', c(s, 'dead') + lost);
    s = patchShip(s, 'kestrel', { souls: s.ships.kestrel.souls - lost });
    s = setFlag(s, 'sectionLost');
    return end(s, 'endStationLost', r, 'sectionLost', 'sensors');
  }
  if (c(s, 'fire') >= 80 && !s.flags.fireWarned) {
    s = setFlag(s, 'fireWarned');
    r.push(line('brodersen', 'fireSpreading', s));
  }
  return s;
}

function lanesTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (lanesDone(s)) return s;
  const o = ownerOf(s, 'lanes');
  const p = c(s, 'prog_lanes');
  if (o && !s.flags.hazardRead && ((o === 'helm' || o === 'relief_helm') ? p >= 1 : p >= 2)) {
    s = setFlag(s, 'hazardRead');
    s = revealFact(s, 'hazard');
    if (v.hazard === 'drive' && o === 'helm' && !s.flags.driveHandled) {
      s = setFlag(s, 'driveHandled');
      s = setFlag(s, 'adeyemiCaughtDrive');
      r.push(line('helm', 'hazardRead_drive_helm', s));
    } else {
      if (v.hazard === 'drive' && !s.flags.driveHandled) s = raise(s, 'drive');
      if (v.hazard === 'deaf' && !s.flags.broadcast) s = raise(s, 'broadcast');
      r.push(line(voiceOf(s, o), `hazardRead_${v.hazard}`, s));
    }
  }
  if (o && p >= need(s, 'lanes', o) && hazardHandled(s)) {
    s = setFlag(s, 'lanesClear');
    r.push(line(voiceOf(s, o), 'lanesCleared', s));
    return s;
  }
  const general = c(s, 'collideAt') || v.collideAt;
  const hazardHits = !hazardHandled(s) && v.hazard !== 'none' && s.turn >= v.collideAt;
  if (hazardHits || s.turn >= general) {
    s = setFlag(s, 'collision');
    s = setFlag(s, hazardHits ? `collision_${v.hazard}` : 'collision_general');
    s = setCounter(s, 'dead', c(s, 'dead') + v.crashDead);
    return end(s, 'endCollision', r, hazardHits ? `collision_${v.hazard}` : 'collision_general', 'sensors');
  }
  if (s.turn === Math.min(general, v.hazard !== 'none' && !hazardHandled(s) ? v.collideAt : 99) - 2 && !s.flags.collisionWarned) {
    s = setFlag(s, 'collisionWarned');
    r.push(line('sensors', 'collisionSoon', s));
  }
  return s;
}

function lineTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (lineDone(s)) return s;
  const o = ownerOf(s, 'line');
  const spokeNow = c(s, 'lastSpoke') >= s.turn - 1 && s.flags.captainSpoke;
  if (o) s = setCounter(s, 'lineMinutes', c(s, 'lineMinutes') + 1);
  // Tension.
  if (!o) {
    if (!spokeNow) s = tension(s, s.flags.truthTold ? 3 : v.cmdr === 'anxious' ? 8 : 6);
  } else if (o === 'comms') s = tension(s, -5);
  else if (o === 'xo') s = tension(s, -4);
  else if (o === 'relief_comms') s = tension(s, -3);
  else if (o === 'tactical') {
    s = tension(s, 4);
    if (!s.ships.halcyon.shields.raised && !s.flags.raskShields) {
      s = setFlag(s, 'raskShields');
      s = patchShip(s, 'halcyon', (h) => ({ shields: { ...h.shields, raised: true } }));
      r.push(line('tactical', 'raskRaisesShields', s));
    }
  }
  // Reading him.
  const readAfter = o === 'comms' || o === 'relief_comms' ? 2 : o === 'xo' ? 3 : 99;
  if (!knows(s, 'cmdr') && c(s, 'lineMinutes') >= readAfter) {
    s = revealFact(s, 'cmdr');
    r.push(line(voiceOf(s, o as Post), `cmdrRead_${v.cmdr}`, s));
  }
  // His question, or his demand for the captain.
  if (s.turn === v.demandAt) {
    if (v.cmdr === 'correct' && !s.flags.captainSpoke) {
      s = raise(s, 'word');
      r.push(line('saalfeld', 'demandCaptain', s));
    } else if (v.cmdr === 'anxious' && !s.flags.askAnswered) {
      r.push(line('saalfeld', 'askClosing', s));
      if (o === 'comms' || o === 'xo' || o === 'relief_comms') {
        s = setFlag(s, 'askAnswered');
        r.push(line(voiceOf(s, o), 'answeredClosing', s));
      } else s = raise(s, 'word');
    } else if (v.cmdr === 'opportunist') r.push(line('saalfeld', 'opportunistNotes', s));
  }
  if (pending(s, 'word') && s.turn >= v.demandAt + 3 && !s.flags.wordLapsed) {
    s = setFlag(s, 'wordLapsed');
    s = tension(s, 30);
    r.push(line('saalfeld', `wordLapsed_${v.cmdr}`, s));
  }
  // His offer.
  if (s.turn === v.offerAt && v.cmdr !== 'correct' && !c(s, 'dec_offer') && !s.flags.offerDeclined && !s.flags.jointWatch) {
    s = raise(s, 'offer');
    r.push(line('saalfeld', `offer_${v.cmdr}`, s));
  }
  if (pending(s, 'offer') && s.turn >= c(s, 'dec_offer') - 1 + 3) {
    s = decide(s, 'offer');
    if (v.cmdr === 'opportunist') {
      s = setFlag(s, 'offerLapsed');
      s = setFlag(s, 'guestsAboard');
      return end(s, 'endCrossed', r, 'silenceConsent', 'saalfeld');
    }
    s = setFlag(s, 'offerLapsed');
    r.push(line('saalfeld', 'offerWithdrawn', s));
  }
  // A lie, caught.
  if (s.flags.lied && !s.flags.lieCaught && s.turn >= c(s, 'lieAt') + 1 && !s.flags.fireOut) {
    s = setFlag(s, 'lieCaught');
    s = tension(s, 30);
    r.push(line('saalfeld', 'lieCaught', s));
  }
  if (s.relations.tension >= 100) {
    s = setFlag(s, 'lineCrossedByForce');
    return end(s, 'endCrossed', r, 'cutterCrosses', 'sensors');
  }
  if (s.relations.tension >= 80 && !s.flags.tensionWarned) {
    s = setFlag(s, 'tensionWarned');
    r.push(line('comms', 'tensionHigh', s));
  }
  // Is the line quiet?
  const p = c(s, 'prog_line');
  const needP = o && o !== 'tactical' ? need(s, 'line', o) : 3;
  const metHim = s.turn >= v.demandAt && (v.cmdr === 'anxious' ? !!(s.flags.askAnswered || s.flags.truthTold) : v.cmdr === 'correct' ? !!s.flags.captainSpoke : !!s.flags.offerDeclined);
  if (p >= needP && metHim && s.relations.tension < 70 && (o !== 'tactical')) {
    s = setFlag(s, 'lineQuiet');
    r.push(line('saalfeld', `standsBack_${v.cmdr}`, s));
  }
  return s;
}

function resolveTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  if (stationDone(s) && lanesDone(s) && lineDone(s)) {
    if (c(s, 'dead') > 0) return end(s, 'endCost', r, 'heldAtCost', 'xo');
    if (s.flags.jointWatch && coordinated(s)) return end(s, 'endJoint', r, 'heldJoint', 'xo');
    if (s.flags.evacuated && !s.flags.evacNoNeed) return end(s, 'endClosed', r, 'heldClosed', 'xo');
    return end(s, 'endHeld', r, 'heldClean', 'xo');
  }
  if (s.turn === v.reliefAt - 3 && !s.flags.reliefWarned) {
    s = setFlag(s, 'reliefWarned');
    r.push(line('comms', 'reliefSoon', s));
  }
  if (s.turn >= v.reliefAt) return end(s, 'endRanOut', r, 'reliefArrives', 'comms');
  return s;
}

export { STATION, CARRIER, YACHT, RELIEF, SAALFELD_SHORT };
export const _internal = { need, CODE };
// keep the import used (Infinity is a valid need)
void PRIORITY_Q;
void CMDR_Q;
