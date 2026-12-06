/**
 * Silent Running — agents: the exercise fleet and its clock, the picket Tangent and her captain, Fleet
 * Intelligence at Whinmoor, and the Halcyon's officers. Deterministic: no randomness after setup.
 *
 * The point is timing and patience. Every minute the ship gives off something: her power state (dark,
 * quiet or normal running), shields, armed weapons, drive, jump charging, boosted sensors, an active
 * sweep, a vent of heat, a transmission. The picket sweeps the line on a beat; on a close pass almost
 * anything is seen, between passes the ship can afford to listen. Each thing the picket sees is a mark,
 * and three marks mean the Halcyon has been found. Dark, the ship is safe and blind: Rask cannot see
 * the picket turn, Varga cannot watch the fleet, Szabo cannot hear its traffic. Heat builds whenever she
 * is not running normally, and when it reaches what she can hold, Chief Okafor vents it, whatever is
 * passing; vented on her advice (aft, away from the fleet, or in the noise of their own live fire) it
 * goes unseen. The evidence comes on the exercise's own clock (the formation, the munitions transfer,
 * the traffic, the main event); with half of it Commander Marrow has only a lean, and her lean can be
 * wrong. A report sent on a lean is a guess with the ship's name on it. Fleet may not wait: a pressing
 * Commander Solberg sends a squadron to the line unless a report, or a reasoned request for time,
 * reaches her first. A strike must be reported before the strike group jumps. Judged on what was known
 * at the time (ISA-COM-001 §1.4, cmd-4).
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { knows, patchShip, revealFact, setCounter, setFlag } from '../../engine/state';
import { ACROSS_X, DEEP_X, EDGE_X, GONE_X, LINE_X, type Truth, srv } from './setup';
import {
  AFT, BROADCAST, CASE, CLOSER, COUNSEL, CROSS, DARK, DARK_LISTEN, DRIFT, HEAT_Q, HOLD_FLEET, IDENTIFY, LEAVE, LISTEN, NORMAL, OBSERVE_ASK, PICKET_Q, PICKET_WORD, PING,
  POST_WORD, PROBE, PULL_BACK, QUIET, REPORT, TELL, THREAT, TIME_Q, VENT, WHAT_Q, reportClaim,
} from './words';

const END_FLAGS = ['endWarning', 'endExercise', 'endUnseen', 'endInvited', 'endSeen', 'endSquadron', 'endNothing', 'endRaid', 'endIncident'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;

export const TRUTH_INDEX: Record<Truth, 1 | 2 | 3> = { drill: 1, strike: 2, sensor: 3 };
const TRUTH_OF: Record<number, Truth> = { 1: 'drill', 2: 'strike', 3: 'sensor' };
const TRUTH_WORD: Record<Truth, string> = { drill: 'only an exercise', strike: 'cover for a strike', sensor: 'cover for a sensor trial' };
const MODE_WORD = ['dark', 'quiet', 'normal'];

/** 0 dark, 1 quiet (passive sensors and receivers), 2 normal running. */
export const mode = (s: WorldState) => c(s, 'mode');
/** 0 the deep (well back), 1 the edge (just short of the line), 2 across the line. */
export function station(s: WorldState): 0 | 1 | 2 {
  const x = s.ships.halcyon.position.x;
  if (x > LINE_X) return 2;
  if (x < (DEEP_X + EDGE_X) / 2) return 0;
  return 1;
}
export const finding = (s: WorldState) => knows(s, 'purpose');
export const detected = (s: WorldState) => !!s.flags.detected;

/** A close pass by the picket this minute (her beat, or a second look). */
export function close(s: WorldState, t: number): boolean {
  const v = srv(s);
  if (t >= v.p1 && (t - v.p1) % v.gap === 0) return true;
  return c(s, 'investigateAt') === t;
}
export function nextPass(s: WorldState): number {
  const v = srv(s);
  if (s.turn < v.p1) return v.p1;
  return v.p1 + (Math.floor((s.turn - v.p1) / v.gap) + 1) * v.gap;
}
const testWindow = (s: WorldState, t: number) => srv(s).truth === 'sensor' && t >= srv(s).cAt && t <= srv(s).cAt + 1;
/** Their own live fire is loud enough to hide a vent or a burst. */
export const masked = (s: WorldState, t: number) => srv(s).truth === 'drill' && t >= srv(s).cAt && t <= srv(s).cAt + 1;
const canSee = (s: WorldState) => !!s.flags.probeOut || (mode(s) !== 0 && station(s) !== 0);
const evidence = (s: WorldState) => !!(s.flags.eA || s.flags.eB || s.flags.eT || s.flags.eC);
const surgeAt = (s: WorldState) => srv(s).surgeAt + (s.flags.holdUsed ? 6 : 0);

export function vars(s: WorldState): Record<string, string | number> {
  const v = srv(s);
  const heat = c(s, 'heat');
  return {
    turn: s.turn,
    gap: v.gap,
    nextPass: nextPass(s),
    toPass: Math.max(0, nextPass(s) - s.turn),
    heat,
    heatCap: v.heatCap,
    heatLeft: Math.max(0, v.heatCap - heat),
    ships: v.ships,
    endAt: v.endAt,
    toEnd: Math.max(0, v.endAt - s.turn),
    strikeAt: v.strikeAt,
    toStrike: Math.max(0, v.strikeAt - s.turn),
    lean: TRUTH_WORD[leanTruth(s)],
    claim: TRUTH_WORD[TRUTH_OF[c(s, 'reportType')] ?? 'drill'],
    stationCrew: v.stationCrew,
    raidDead: c(s, 'raidDead'),
    listenLeft: Math.max(1, v.listenNeed - c(s, 'listenMin')),
    marks: c(s, 'marks'),
    mode: MODE_WORD[mode(s)] ?? 'quiet',
    surgeIn: Math.max(0, surgeAt(s) - s.turn),
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
type Npc = 'solberg' | 'reuter';
function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, role: Role | Npc = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(role === 'solberg' || role === 'reuter' ? comms(role, key, vars(s)) : say(role, key, vars(s)));
  return setFlag(s, flag);
}

// ------------------------------------------------------------------ the picture ---

/** What Hammerfall can still be on the Halcyon's own evidence. */
function candidates(s: WorldState): Truth[] {
  const v = srv(s);
  let out: Truth[] = ['drill', 'strike', 'sensor'];
  if (s.flags.eC || s.flags.closeLook) return [v.truth];
  if (s.flags.eA) out = out.filter((n) => (v.truth === 'sensor' ? n === 'sensor' : n !== 'sensor'));
  if (s.flags.eB) out = out.filter((n) => (v.truth === 'strike' ? n === 'strike' : n !== 'strike'));
  if (s.flags.eT) out = out.filter((n) => (v.truth === 'drill' ? n === 'drill' : n !== 'drill'));
  return out;
}

/** Marrow's lean when two readings remain: right or wrong by seed. */
export function leanTruth(s: WorldState): Truth {
  const v = srv(s);
  const cs = candidates(s);
  if (cs.length === 1) return cs[0];
  if (v.lean === 'right' && cs.includes(v.truth)) return v.truth;
  return cs.find((n) => n !== v.truth) ?? v.truth;
}

/** Re-read the evidence after any new piece, and say what it amounts to. */
function weigh(s: WorldState, r: Report[]): WorldState {
  if (finding(s) || !evidence(s)) return s;
  const v = srv(s);
  const cs = candidates(s);
  if (cs.length === 1) {
    s = revealFact(s, 'purpose');
    s = setCounter(s, 'findingTurn', s.turn);
    if (!s.flags.reported) s = setFlag(s, 'findingFirst');
    r.push(say('xo', `picture_${v.truth}`, vars(s)));
    return s;
  }
  s = setFlag(s, 'leaned');
  r.push(say('xo', 'lean', vars(s)));
  return s;
}

/** A transmission goes out this minute (tight beam to Whinmoor). */
function tx(s: WorldState): WorldState {
  return setCounter(s, 'txTurn', s.turn + 1);
}

// ------------------------------------------------------------------ Fleet ---

function report(s: WorldState, r: Report[], claim: 0 | 1 | 2 | 3): WorldState {
  const v = srv(s);
  if (mode(s) === 0) {
    r.push(say('comms', 'txDark'));
    return s;
  }
  s = tx(s);
  if (s.flags.reported) {
    r.push(comms('solberg', 'alreadyReported', vars(s)));
    return s;
  }
  let type = claim;
  let basis: 'finding' | 'lean' | 'guess' | 'contrary';
  if (!type) {
    if (finding(s)) {
      type = TRUTH_INDEX[v.truth];
      basis = 'finding';
    } else if (evidence(s)) {
      type = TRUTH_INDEX[leanTruth(s)];
      basis = 'lean';
    } else {
      r.push(comms('solberg', 'notAReport', vars(s)));
      return s;
    }
  } else basis = finding(s) ? (type === TRUTH_INDEX[v.truth] ? 'finding' : 'contrary') : 'guess';
  s = setFlag(s, 'reported');
  s = setCounter(s, 'reportType', type);
  s = setCounter(s, 'reportAt', s.turn + 1);
  if (basis === 'finding') s = setFlag(s, 'reportedOnFinding');
  else if (basis === 'contrary') s = setFlag(s, 'reportedContrary');
  else s = setFlag(s, 'reportedBlind');
  r.push(say('comms', 'burstSent'));
  r.push(comms('solberg', `reportAck_${TRUTH_OF[type]}${basis === 'lean' ? '_lean' : basis === 'guess' ? '_guess' : ''}`, vars(s)));
  if (type === 2) {
    s = setFlag(s, 'fleetAlerted');
    if (v.truth !== 'strike') s = setCounter(s, 'falseAlarmAt', s.turn + 3);
  } else s = setFlag(s, 'surgeCancelled');
  return s;
}

function hold(s: WorldState, r: Report[]): WorldState {
  if (mode(s) === 0) {
    r.push(say('comms', 'txDark'));
    return s;
  }
  s = tx(s);
  if (s.flags.reported) {
    r.push(comms('solberg', 'alreadyReported', vars(s)));
    return s;
  }
  if (s.flags.surged) {
    r.push(comms('solberg', 'squadronMoving', vars(s)));
    return s;
  }
  if (srv(s).handler === 'patient') {
    s = setFlag(s, 'heldFleet');
    r.push(comms('solberg', 'patientHold', vars(s)));
    return s;
  }
  if (s.flags.holdUsed) {
    r.push(comms('solberg', 'noMoreTime', vars(s)));
    return s;
  }
  s = setFlag(s, 'holdUsed');
  s = setFlag(s, 'heldFleet');
  r.push(comms('solberg', 'pressingHold', vars(s)));
  return s;
}

export function solbergRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeSolberg;
  s = setFlag(s, 'spokeSolberg');
  if (settled(s)) {
    r.push(comms('solberg', 'solbergAfter', vars(s)));
    return s;
  }
  if (mode(s) === 0) {
    r.push(say('comms', 'txDark'));
    return s;
  }
  if (!t) {
    s = tx(s);
    r.push(comms('solberg', first ? `solbergGreets_${srv(s).handler}` : 'solbergStatus', vars(s)));
    return s;
  }
  if (HOLD_FLEET.test(t) && !reportClaim(t)) return hold(s, r);
  const claim = reportClaim(t);
  if (claim || /\b(report|picture|findings|what we (have|know)|assessment|our read)\b/.test(t)) return report(s, r, claim);
  s = tx(s);
  r.push(comms('solberg', 'solbergListens', vars(s)));
  return s;
}

// ------------------------------------------------------------------ the picket ---

/** Hailing the picket, or speaking on an open frequency, shows her the Halcyon. */
function reveal(s: WorldState, r: Report[]): WorldState {
  if (detected(s)) return s;
  s = setFlag(s, 'revealed');
  s = setFlag(s, 'detected');
  s = setCounter(s, 'revealedAt', s.turn);
  s = setCounter(s, 'detectedAt', s.turn);
  if (!finding(s)) s = setFlag(s, 'revealedBlind');
  r.push(comms('reuter', `reuterAnswers_${srv(s).truth === 'drill' ? 'drill' : 'firm'}`, vars(s)));
  return s;
}

/** May the Halcyon watch the rest in the open? Only if it really is an exercise. */
function inviteOk(s: WorldState): boolean {
  const h = s.ships.halcyon;
  return srv(s).truth === 'drill' && !s.flags.surged && !c(s, 'falseAlarmAt') && station(s) !== 2 && h.weapons.state === 'safe' && !s.flags.threatened;
}

export function reuterRespond(s: WorldState, t: string, r: Report[]): WorldState {
  s = setFlag(s, 'spokeReuter');
  if (settled(s)) {
    r.push(comms('reuter', 'reuterAfter', vars(s)));
    return s;
  }
  const was = detected(s);
  s = reveal(s, r);
  if (!t) {
    if (was) r.push(comms('reuter', 'reuterStatus', vars(s)));
    return s;
  }
  if (THREAT.test(t)) {
    s = setFlag(s, 'threatened');
    r.push(comms('reuter', 'threatNoted', vars(s)));
    return s;
  }
  if (IDENTIFY.test(t)) {
    s = setFlag(s, 'identified');
    r.push(comms('reuter', 'identified', vars(s)));
  }
  if (OBSERVE_ASK.test(t)) {
    s = setFlag(s, 'askedToWatch');
    if (inviteOk(s)) return end(s, 'endInvited', r, 'inviteGranted', 'reuter');
    r.push(comms('reuter', 'noObservers', vars(s)));
    return s;
  }
  if (!IDENTIFY.test(t)) r.push(comms('reuter', `reuterListens_${srv(s).truth === 'drill' ? 'drill' : 'firm'}`, vars(s)));
  return s;
}

// ------------------------------------------------------------------ the ship ---

function setMode(s: WorldState, m: 0 | 1 | 2, r: Report[]): WorldState {
  if (mode(s) === m) {
    r.push(say('engineering', `modeAlready_${MODE_WORD[m]}`));
    return s;
  }
  s = setCounter(s, 'mode', m);
  if (m === 0) s = setFlag(s, 'wentDark');
  if (m === 2) s = setFlag(s, 'ranNormal');
  r.push(say('engineering', `mode_${MODE_WORD[m]}`, vars(s)));
  if (m === 0 && s.flags.listening && !s.flags.darkListen) r.push(say('comms', 'listenLost'));
  return s;
}

function vent(s: WorldState, t: string, r: Report[]): WorldState {
  if (c(s, 'ventTurn') > s.turn) {
    r.push(say('engineering', 'ventPending'));
    return s;
  }
  if (c(s, 'heat') <= 1) {
    r.push(say('engineering', 'ventNothing'));
    return s;
  }
  const aft = AFT.test(t) || !!s.flags.aftKnown;
  s = setCounter(s, 'ventTurn', s.turn + 1);
  s = setCounter(s, 'ventKind', aft ? 1 : 4);
  r.push(say('engineering', aft ? 'ventAft' : 'ventPlain', vars(s)));
  return s;
}

function probe(s: WorldState, r: Report[]): WorldState {
  if (s.flags.probeOut || c(s, 'probeTurn') > s.turn) {
    r.push(say('engineering', 'probeAlready'));
    return s;
  }
  if (s.flags.probeLost) {
    r.push(say('engineering', 'probeNoMore'));
    return s;
  }
  s = setCounter(s, 'probeTurn', s.turn + 1);
  s = setFlag(s, 'probeLaunched');
  r.push(say('engineering', 'probeLaunch'));
  return s;
}

function moveTo(s: WorldState, to: 0 | 1 | 2, t: string, r: Report[]): WorldState {
  const at = station(s);
  if (at === to) {
    r.push(say('helm', `stationAlready_${to}`));
    return s;
  }
  if (c(s, 'moveTo')) {
    r.push(say('helm', 'moving'));
    return s;
  }
  const drift = DRIFT.test(t);
  s = setCounter(s, 'moveTo', to + 1);
  s = setCounter(s, 'driveFrom', s.turn + 1);
  s = setCounter(s, 'driveTurn', s.turn + (drift ? 2 : 1));
  s = setCounter(s, 'driveKind', drift ? 1 : 3);
  if (to === 2) s = setFlag(s, 'crossOrdered');
  r.push(say('helm', `move_${to}${drift ? '_drift' : ''}`, vars(s)));
  return s;
}

function leave(s: WorldState, t: string, r: Report[]): WorldState {
  if (s.flags.leaving) {
    r.push(say('helm', 'leavingAlready'));
    return s;
  }
  const drift = DRIFT.test(t);
  s = setFlag(s, 'leaving');
  s = setCounter(s, 'driveFrom', s.turn + 1);
  s = setCounter(s, 'driveTurn', s.turn + (drift ? 2 : 1));
  s = setCounter(s, 'driveKind', drift ? 1 : 3);
  s = setCounter(s, 'leaveAt', s.turn + (drift ? 3 : 2));
  r.push(say('helm', drift ? 'leaveDrift' : 'leaveDrive'));
  return s;
}

function listen(s: WorldState, r: Report[]): WorldState {
  if (s.flags.eT) {
    r.push(say('comms', 'trafficKnown'));
    return s;
  }
  if (s.flags.listening) {
    r.push(say('comms', 'listening', vars(s)));
    return s;
  }
  s = setFlag(s, 'listening');
  r.push(say('comms', mode(s) === 0 && !s.flags.darkListen ? 'listenDark' : 'listenStart', vars(s)));
  return s;
}

// ------------------------------------------------------------------ orders ---

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) {
    r.push(say('xo', 'afterEnd'));
    return s;
  }
  if (BROADCAST.test(t)) {
    r.push(say('comms', 'broadcastOpen'));
    return reuterRespond(s, t.replace(/^.*?\b(broadcast|to (both|all) (ships|parties)|on an open (frequency|channel|band)|for all to hear|all frequencies)\b[:,]?\s*/, ''), r);
  }
  if (TELL.test(t) && PICKET_WORD.test(t) && !POST_WORD.test(t)) {
    r.push(say('comms', 'relayPicket'));
    return reuterRespond(s, t, r);
  }
  if (REPORT.test(t) || (TELL.test(t) && POST_WORD.test(t)) || (role === 'comms' && /\breport\b/.test(t))) {
    if (HOLD_FLEET.test(t) && !reportClaim(t)) return hold(s, r);
    return report(s, r, reportClaim(t));
  }
  if (DARK_LISTEN.test(t) && !DARK.test(t.replace(DARK_LISTEN, ''))) {
    s = setFlag(s, 'darkListen');
    r.push(say('engineering', 'darkListen'));
    return s;
  }
  if (VENT.test(t) || (role === 'engineering' && /\b(heat|vent)\b/.test(t))) return vent(s, t, r);
  if (DARK.test(t) || (role === 'engineering' && /\bdark\b/.test(t))) return setMode(s, 0, r);
  if (NORMAL.test(t)) return setMode(s, 2, r);
  if (QUIET.test(t) || (role === 'engineering' && /\bquiet\b/.test(t))) return setMode(s, 1, r);
  if (PROBE.test(t)) return probe(s, r);
  if (PULL_BACK.test(t)) return moveTo(s, station(s) === 2 && !/\bdeep\b/.test(t) ? 1 : 0, t, r);
  if (CROSS.test(t)) return moveTo(s, 2, t, r);
  if (CLOSER.test(t)) {
    if (station(s) === 0) return moveTo(s, 1, t, r);
    if (station(s) === 1) {
      s = setFlag(s, 'lineWarned');
      r.push(say('xo', 'lineWarn'));
      return s;
    }
    r.push(say('helm', 'stationAlready_2'));
    return s;
  }
  if (LEAVE.test(t)) return leave(s, t, r);
  if (LISTEN.test(t) || (role === 'comms' && /\b(traffic|listen)\b/.test(t))) return listen(s, r);
  if (PING.test(t)) {
    s = setCounter(s, 'pingTurn', s.turn + 1);
    s = setFlag(s, 'pinged');
    r.push(say('sensors', 'pingDone', vars(s)));
    return s;
  }
  r.push(say('xo', 'silentUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.toLowerCase().replace(ROLE_PREFIX, '');
  const v = srv(s);
  const line = (who: Role, key: string) => {
    r.push(say(who, key, vars(s)));
    return s;
  };
  if (HEAT_Q.test(t)) {
    s = setFlag(s, 'aftKnown');
    s = setFlag(s, 'askedChief');
    return line('engineering', c(s, 'heat') >= v.heatCap - 2 ? 'heatReportHigh' : 'heatReport');
  }
  if (PICKET_Q.test(t)) return line('tactical', knows(s, 'beat') ? 'beatReport' : mode(s) !== 0 ? 'picketSeen' : 'picketBlind');
  if (WHAT_Q.test(t)) {
    if (finding(s)) return line('xo', `pictureIs_${v.truth}`);
    if (evidence(s)) return line('xo', 'lean');
    return line('xo', 'nothingYet');
  }
  if (TIME_Q.test(t)) return line('xo', 'timeReport');
  if (COUNSEL.test(t)) {
    if (settled(s)) return line('xo', 'afterEnd');
    if (detected(s)) return line('xo', 'counselSeen');
    if (c(s, 'heat') >= v.heatCap - 2) {
      s = setFlag(s, 'aftKnown');
      return line('xo', 'counselHeat');
    }
    if (!finding(s)) return line('xo', v.handler === 'pressing' && !s.flags.reported && !s.flags.holdUsed ? 'counselHold' : 'counselWait');
    if (!s.flags.reported) return line('xo', 'counselReport');
    return line('xo', 'counselStill');
  }
  if (CASE.test(t)) return line('xo', 'statusReport');
  return line('xo', 'statusReport');
}

// ------------------------------------------------------------------ clock ---

export function simulate(s: WorldState, _rng: Rng): Applied {
  const reports: Report[] = [];
  const step = (fn: (s: WorldState, r: Report[]) => WorldState) => {
    if (s.outcome || settled(s)) return;
    s = fn(s, reports);
  };
  step(housekeeping);
  step(heatTick);
  step(probeTick);
  step(emissions);
  step(evidenceTick);
  step(detectionTick);
  step(fleetTick);
  step(clockTick);
  return { state: s, reports };
}

function housekeeping(s: WorldState, r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  if (s.flags.shotsFired || s.ships.cruiser.destroyed) {
    s = setFlag(s, 'firedOnPicket');
    return end(s, 'endIncident', r, 'incidentShots', 'tactical');
  }
  const h = s.ships.halcyon;
  if (h.weapons.state !== 'safe' && h.weapons.target === 'cruiser') {
    s = setFlag(s, 'lockedOnPicket');
    return end(s, 'endIncident', r, 'incidentLock', 'reuter');
  }
  const t = s.turn;
  if (c(s, 'moveTo') && t >= c(s, 'driveTurn')) {
    const to = c(s, 'moveTo') - 1;
    const x = to === 0 ? DEEP_X : to === 2 ? ACROSS_X : EDGE_X;
    s = patchShip(s, 'halcyon', { position: { x, y: 0 }, velocity: { x: 0, y: 0 }, nav: null });
    s = setCounter(s, 'moveTo', 0);
    r.push(say('helm', `arrived_${to}`));
  }
  if (station(s) === 2 && !s.flags.crossedLine) {
    s = setFlag(s, 'crossedLine');
    s = setCounter(s, 'crossedAt', t);
  }
  const gone = !!s.flags.leftReach || !!s.flags.jumped || s.ships.halcyon.position.x < GONE_X || (!!s.flags.leaving && t >= c(s, 'leaveAt'));
  if (gone) {
    s = setFlag(s, 'leftWatch');
    if (s.flags.jumped && !detected(s)) {
      s = setFlag(s, 'jumpedOut');
      s = setFlag(s, 'detected');
      s = setCounter(s, 'detectedAt', t);
      return end(s, 'endSeen', r, 'jumpFlare', 'tactical');
    }
    if (detected(s)) return end(s, 'endSeen', r, null);
    return resolveEventual(s, r);
  }
  return s;
}

function heatTick(s: WorldState, r: Report[]): WorldState {
  const v = srv(s);
  const t = s.turn;
  if (c(s, 'ventTurn') === t) {
    s = setCounter(s, 'heat', 0);
    s = setCounter(s, 'vents', c(s, 'vents') + 1);
    const clean = masked(s, t) || (c(s, 'ventKind') === 1 && !close(s, t) && !testWindow(s, t));
    if (clean) s = setFlag(s, 'ventedClean');
    r.push(say('engineering', masked(s, t) ? 'ventedInNoise' : c(s, 'ventKind') === 1 ? 'ventedAft' : 'ventedPlain'));
    return s;
  }
  const h = s.ships.halcyon;
  const heat = Math.max(0, c(s, 'heat') + (mode(s) === 2 ? -3 : 1) + (h.shields.raised ? 1 : 0));
  s = setCounter(s, 'heat', heat);
  if (heat >= v.heatCap) {
    s = setFlag(s, 'forcedVent');
    s = setCounter(s, 'ventTurn', t);
    s = setCounter(s, 'ventKind', 4);
    s = setCounter(s, 'heat', 0);
    s = setCounter(s, 'vents', c(s, 'vents') + 1);
    r.push(say('engineering', 'forcedVent'));
    return s;
  }
  if (heat === v.heatCap - 2 && mode(s) !== 2) {
    s = setFlag(s, 'aftKnown');
    r.push(say('engineering', 'heatTwo', vars(s)));
  }
  return s;
}

function probeTick(s: WorldState, r: Report[]): WorldState {
  if (c(s, 'probeTurn') !== s.turn || s.flags.probeOut || s.flags.probeLost) return s;
  if (close(s, s.turn)) {
    s = setFlag(s, 'probeLost');
    s = addMarks(s, 2, r, 'probeSeen');
    return s;
  }
  s = setFlag(s, 'probeOut');
  r.push(say('sensors', 'probeOut'));
  return s;
}

function emissionOf(s: WorldState, t: number): number {
  const h = s.ships.halcyon;
  let e = [0, 2, 4][mode(s)] ?? 2;
  if (h.shields.raised) e += 3;
  if (h.weapons.state !== 'safe') e += 3;
  if (Math.hypot(h.velocity.x, h.velocity.y) > 0.5) e += 3;
  if (s.orders.jumpCharging) e += 3;
  if (h.systems.sensors.power >= 125) e += 2;
  if (c(s, 'driveFrom') <= t && t <= c(s, 'driveTurn') && c(s, 'driveKind')) e += c(s, 'driveKind');
  if (c(s, 'pingTurn') === t) e += 4;
  if (c(s, 'ventTurn') === t && !masked(s, t)) e += c(s, 'ventKind');
  if (c(s, 'txTurn') === t && (close(s, t) || testWindow(s, t))) e += 3;
  return e;
}

function limitOf(s: WorldState, t: number): number {
  const st = station(s);
  const adj = st === 0 ? 2 : st === 2 ? -1 : 0;
  if (testWindow(s, t)) return Math.max(0, st === 0 ? 1 : 0);
  return Math.max(0, (close(s, t) ? 1 : 3) + adj);
}

function addMarks(s: WorldState, n: number, r: Report[], key: string): WorldState {
  if (detected(s)) return s;
  s = setCounter(s, 'marks', c(s, 'marks') + n);
  if (!s.flags.firstMark) {
    s = setFlag(s, 'firstMark');
    s = setCounter(s, 'firstMarkAt', s.turn);
  }
  r.push(say('tactical', key, vars(s)));
  if (srv(s).picket === 'diligent' && c(s, 'investigateAt') <= s.turn && c(s, 'marks') < 3) {
    s = setCounter(s, 'investigateAt', s.turn + 2);
    s = setFlag(s, 'secondLook');
    r.push(say('tactical', 'secondLook'));
  }
  return s;
}

function timePass(s: WorldState, pass: number, r: Report[]): WorldState {
  if (c(s, 'lastPassTimed') === pass) return s;
  s = setCounter(s, 'lastPassTimed', pass);
  s = setCounter(s, 'passesSeen', c(s, 'passesSeen') + 1);
  if (c(s, 'passesSeen') >= 2 && !knows(s, 'beat')) {
    s = revealFact(s, 'beat');
    r.push(say('tactical', 'beatKnown', vars(s)));
  }
  return s;
}

function emissions(s: WorldState, r: Report[]): WorldState {
  const t = s.turn;
  const e = emissionOf(s, t);
  const lim = limitOf(s, t);
  const gain = e > lim ? (e - lim >= 3 ? 2 : 1) : 0;
  const isClose = close(s, t);
  if (isClose) s = setCounter(s, gain ? 'closeMarked' : 'closeClean', c(s, gain ? 'closeMarked' : 'closeClean') + 1);
  if (gain) s = addMarks(s, gain, r, testWindow(s, t) ? 'markTest' : isClose ? 'markClose' : 'markFar');
  else if (isClose && mode(s) !== 0) r.push(say('tactical', 'passClean'));
  else if (isClose && knows(s, 'beat')) r.push(say('tactical', 'passCleanDark'));
  // Rask times a pass if he watches it come in (the minute before) or go by; two timed passes give the beat.
  if (isClose && mode(s) !== 0) s = timePass(s, t, r);
  if (!detected(s) && close(s, t + 1) && (mode(s) !== 0 || knows(s, 'beat'))) {
    r.push(say('tactical', 'passNext'));
    if (mode(s) !== 0) s = timePass(s, t + 1, r);
  }
  return s;
}

function observe(s: WorldState, flag: 'eA' | 'eB' | 'eC', fact: string, key: string, who: Role, r: Report[]): WorldState {
  s = setFlag(s, flag);
  s = revealFact(s, fact);
  r.push(say(who, key, vars(s)));
  if (station(s) === 2 && mode(s) !== 0) s = setFlag(s, 'closeLook');
  return weigh(s, r);
}

function evidenceTick(s: WorldState, r: Report[]): WorldState {
  const v = srv(s);
  const t = s.turn;
  if (t === v.aAt && !s.flags.eA) {
    if (canSee(s)) s = observe(s, 'eA', 'formation', `formation_${v.truth === 'sensor' ? 'net' : 'strike'}`, 'tactical', r);
    else r.push(say('tactical', station(s) === 0 && mode(s) !== 0 ? 'missedRange' : 'missedA'));
  }
  if (t === v.bAt && !s.flags.eB) {
    if (canSee(s)) s = observe(s, 'eB', 'munitions', `munitions_${v.truth === 'strike' ? 'live' : 'none'}`, 'sensors', r);
    else r.push(say('sensors', station(s) === 0 && mode(s) !== 0 ? 'missedRangeB' : 'missedB'));
  }
  if (s.flags.listening && !s.flags.eT && (mode(s) !== 0 || s.flags.darkListen)) {
    s = setCounter(s, 'listenMin', c(s, 'listenMin') + 1);
    if (c(s, 'listenMin') >= v.listenNeed) {
      s = setFlag(s, 'eT');
      s = revealFact(s, 'traffic');
      r.push(say('comms', `traffic_${v.truth === 'drill' ? 'umpires' : 'code'}`, vars(s)));
      s = weigh(s, r);
    }
  }
  if (v.truth === 'sensor' && t === v.cAt - 2 && !s.flags.eC && (mode(s) !== 0 || s.flags.eA)) r.push(say('sensors', 'netCharging'));
  // The pulse is over in a moment; a strike group spinning up, or a live-fire serial, lasts two minutes.
  if ((t === v.cAt || (t === v.cAt + 1 && v.truth !== 'sensor')) && !s.flags.eC) {
    if (v.truth === 'sensor') {
      s = observe(s, 'eC', 'event', 'pulseFelt', 'sensors', r);
      if (s.flags.probeOut) {
        s = setFlag(s, 'probeOut', false);
        s = setFlag(s, 'probeLost');
        s = addMarks(s, 1, r, 'probeFound');
      }
    } else if (canSee(s)) s = observe(s, 'eC', 'event', v.truth === 'drill' ? 'liveFire' : 'spinUp', v.truth === 'drill' ? 'sensors' : 'tactical', r);
    else if (t === v.cAt + 1) r.push(say('tactical', v.truth === 'drill' ? 'missedFire' : 'missedSpin'));
  }
  return s;
}

function detectionTick(s: WorldState, r: Report[]): WorldState {
  const v = srv(s);
  const t = s.turn;
  if (!detected(s) && c(s, 'marks') >= 3) {
    s = setFlag(s, 'detected');
    s = setFlag(s, 'caught');
    s = setCounter(s, 'detectedAt', t);
    if (station(s) !== 2) r.push(comms('reuter', `challenge_${v.truth === 'drill' ? 'drill' : 'firm'}`, vars(s)));
  }
  if (!detected(s)) return s;
  if (station(s) === 2) {
    s = setFlag(s, 'seenAcross');
    return end(s, 'endIncident', r, 'incidentAcross', 'reuter');
  }
  if (s.flags.revealed && t === c(s, 'revealedAt') + 1 && inviteOk(s)) return end(s, 'endInvited', r, 'inviteOffered', 'reuter');
  if (t >= c(s, 'detectedAt') + 2) return end(s, 'endSeen', r, s.flags.revealed ? 'seenWithdraw' : 'seenWithdrawCaught', 'reuter');
  return s;
}

function fleetTick(s: WorldState, r: Report[]): WorldState {
  const v = srv(s);
  const t = s.turn;
  if (c(s, 'falseAlarmAt') && t >= c(s, 'falseAlarmAt')) return end(s, 'endSquadron', r, 'squadronArrives', 'tactical');
  // A squadron sent on suspicion, overtaken by a true warning of the strike, is waiting for it: the strike clock decides.
  if (s.flags.surged && t >= c(s, 'surgedAt') + 2 && !warnedInTime(s)) return end(s, 'endSquadron', r, 'squadronArrives', 'tactical');
  if (s.flags.reported || s.flags.surged) return s;
  if (v.handler === 'pressing') {
    const at = surgeAt(s);
    if (t === at - 2) r.push(comms('solberg', 'pressCall', vars(s)));
    if (t >= at) {
      s = setFlag(s, 'surged');
      s = setCounter(s, 'surgedAt', t);
      r.push(comms('solberg', 'surgeOrdered', vars(s)));
    }
  } else if (t === 10 && !s.flags.patientCalled) {
    s = setFlag(s, 'patientCalled');
    r.push(comms('solberg', 'checkIn', vars(s)));
  }
  return s;
}

function clockTick(s: WorldState, r: Report[]): WorldState {
  const v = srv(s);
  const t = s.turn;
  if (v.truth === 'strike') {
    if (t === v.strikeAt) {
      if (detected(s)) return end(s, 'endSeen', r, 'strikeStoodDown', 'tactical');
      if (c(s, 'reportType') === 2 && c(s, 'reportAt') <= v.strikeAt) return end(s, 'endWarning', r, 'strikeTurnsBack', 'tactical');
      if (s.flags.surged) return end(s, 'endSquadron', r, 'strikeSeesSquadron', 'tactical');
      s = setFlag(s, 'strikeGone');
      r.push(say('tactical', 'strikeJumped', vars(s)));
      return s;
    }
    if (t >= v.strikeAt + 1 && s.flags.strikeGone) return raid(s, r);
  }
  if (t >= v.endAt) return resolveEventual(s, r);
  return s;
}

/** A true warning of a strike, in Fleet's hands by the minute the strike group jumps. */
function warnedInTime(s: WorldState): boolean {
  return srv(s).truth === 'strike' && c(s, 'reportType') === 2 && c(s, 'reportAt') <= srv(s).strikeAt;
}

function raid(s: WorldState, r: Report[]): WorldState {
  s = setCounter(s, 'raidDead', srv(s).raidDead);
  return end(s, 'endRaid', r, 'raidNews', 'solberg');
}

/** Where things stand when the watch ends (the exercise over, or the Halcyon gone). */
function resolveEventual(s: WorldState, r: Report[]): WorldState {
  const v = srv(s);
  if ((s.flags.surged && !warnedInTime(s)) || c(s, 'falseAlarmAt')) return end(s, 'endSquadron', r, 'squadronArrives', 'tactical');
  const rt = c(s, 'reportType');
  if (v.truth === 'strike') {
    if (rt === 2 && c(s, 'reportAt') <= v.strikeAt) return end(s, 'endWarning', r, s.turn < v.strikeAt ? 'warningHome' : 'warningKept', 'solberg');
    return raid(s, r);
  }
  if (rt === TRUTH_INDEX[v.truth]) return end(s, v.truth === 'drill' ? 'endExercise' : 'endUnseen', r, v.truth === 'drill' ? 'exerciseEnds' : 'netReported', 'solberg');
  return end(s, 'endNothing', r, 'nothingEnd', 'xo');
}
