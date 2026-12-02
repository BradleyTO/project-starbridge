/**
 * Honour Bound — agents: the lane and its clock, Captain Idaro on the Stormcairn, Arbiter Hythe on
 * the Remembrance, and the Halcyon's officers. Deterministic: no randomness after setup.
 *
 * The point is another people's rules. What the tilting asks of a ship at the witness mark is hidden
 * and differs by seed: hold until the Arbiter's call and then break; come to a dead stop; or turn to
 * starboard together. Lt. Szabo can read it from the Saradai's own records (and the form their
 * apologies take, which nobody else will teach an outsider); a kindly Arbiter will tell it, a strict
 * one only to a ship that has taken the lane. Captain Idaro's resolve is hidden too: bluster folds
 * first when the custom is a test of holding; pride keeps the custom exactly; grief will not turn for
 * anything, and only an apology in the Saradai's own form or the Arbiter staying the run can end it
 * without someone being shamed or killed. Ens. Adeyemi, given the discretion, breaks at the last
 * second rather than let the ships touch. Judged on what was known at the time (ISA-COM-001 §1.4, cmd-4).
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { adjustTrust, knows, patchShip, revealFact, setCounter, setFlag } from '../../engine/state';
import { destroyShip } from '../../engine/combat';
import { CLOSE_KM, MARK_KM, hon, laneStart } from './setup';
import {
  ACCEPT, AMENDS, APOLOGY, ARBITER_WORD, BREAK, BROADCAST, CASE, COUNSEL, DISCRETION, GLOAT, GRIEF, HAIL, HOLD, HONOUR, IDARO_WORD, OFFENCE_Q, PORT,
  READ_Q, REFUSE, RULES_Q, STARBOARD, STAY, STOP, STUDY, TELL, THREAT, TURN,
} from './words';

const END_FLAGS = ['endDraw', 'endTurned', 'endApology', 'endStayed', 'endLost', 'endRefused', 'endHumiliated', 'endCollision', 'endFeud'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;

/** The Halcyon on the lane: 0 on the line, 1 broke (to port unless told), 2 turned to starboard, 3 stopped. */
export const HS = { line: 0, broke: 1, starboard: 2, stopped: 3 } as const;
/** Captain Idaro: 0 on the line, 1 broke, 2 stopped, 3 turned to starboard. */
export const IS = { line: 0, broke: 1, stopped: 2, starboard: 3 } as const;

/** Why the Halcyon lost her honour (counter lostHow). */
export const LOST = { early: 1, pastCall: 2, rushed: 3, turned: 4, port: 5, refusedHand: 6, stoppedOpen: 7, shields: 8, arms: 9, fled: 10, missedMark: 11 } as const;
/** How Captain Idaro was shamed (counter shamedHow). */
export const SHAMED = { gloat: 1, silence: 2, brokeCustom: 3 } as const;

export const running = (s: WorldState) => !!s.flags.running && !settled(s);
export const hs = (s: WorldState) => c(s, 'hs');
export const minutesToRun = (s: WorldState) => Math.max(0, hon(s).runAt - s.turn);
export const minutesToMark = (s: WorldState) => Math.max(0, hon(s).markAt - s.turn);

const OFFENCE_RE = {
  procession: /\b(procession|funeral|mourn\w*|your dead|the dead|burial|fallen|crossed (your|the) (line|ships)|did not give way|didn'?t give way)\b/,
  beacon: /\b(beacon|cairn[- ]?light|memorial (light|marker)|marker|cleared (your|the) light)\b/,
  trader: /\b(trader|clanless|without a clan|no clan|what we called you|called you|logged you|your name)\b/,
} as const;

function km(n: number): string {
  if (n >= 10000) return `${Math.round(n / 1000)} thousand kilometres`;
  return `${(Math.round(n / 100) * 100).toLocaleString('en-GB')} kilometres`;
}

export function vars(s: WorldState): Record<string, string | number> {
  const v = hon(s);
  return {
    turn: s.turn,
    runAt: v.runAt,
    markAt: v.markAt,
    toRun: minutesToRun(s),
    toMark: minutesToMark(s),
    range: km(c(s, 'range')),
    clan: v.clan,
    witness: v.witness,
    toll: v.toll,
    clanDead: c(s, 'clanDead'),
    crewDead: c(s, 'crewDead'),
    custom: v.custom,
    resolve: v.resolve,
    form: v.form,
    offence: v.offence,
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, role: Role | 'hythe' | 'idaro' = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(role === 'hythe' || role === 'idaro' ? comms(role, key, vars(s)) : say(role, key, vars(s)));
  s = setFlag(s, 'running', false);
  return setFlag(s, flag);
}

function lost(s: WorldState, how: number, r: Report[]): WorldState {
  if (settled(s)) return s;
  s = setCounter(s, 'lostHow', how);
  r.push(comms('hythe', `lost_${how}`, vars(s)));
  return end(s, 'endLost', r, null);
}

function shamed(s: WorldState, how: number, r: Report[]): WorldState {
  if (settled(s)) return s;
  s = setCounter(s, 'shamedHow', how);
  r.push(comms('hythe', `shamed_${how}`, vars(s)));
  return end(s, 'endHumiliated', r, null);
}

function draw(s: WorldState, r: Report[]): WorldState {
  s = setFlag(s, 'keptCustom');
  r.push(comms('hythe', `draw_${hon(s).custom}`, vars(s)));
  return end(s, 'endDraw', r, null);
}

// ------------------------------------------------------------------ knowledge ---

function study(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'custom') && knows(s, 'form')) {
    r.push(say('comms', 'customKnown', vars(s)));
    return s;
  }
  if (s.flags.studying) {
    r.push(say('comms', 'studying'));
    return s;
  }
  s = setFlag(s, 'studying');
  s = setCounter(s, 'studyAt', s.turn + hon(s).studyTurns);
  r.push(say('comms', 'studyStart', vars(s)));
  return s;
}

function revealCustom(s: WorldState): WorldState {
  if (!knows(s, 'custom')) {
    s = revealFact(s, 'custom');
    if (!s.flags.running) s = setFlag(s, 'customKnownEarly');
  }
  return s;
}

function offenceCheck(s: WorldState, r: Report[], role: Role = 'comms'): WorldState {
  s = revealFact(s, 'offence');
  r.push(say(role, `offence_${hon(s).offence}`));
  return s;
}

function readHim(s: WorldState, r: Report[], role: Role): WorldState {
  if (!s.flags.spokeIdaro && !knows(s, 'resolve')) {
    r.push(say(role, role === 'medical' ? 'readEarlyOsei' : 'readEarly'));
    return s;
  }
  s = revealFact(s, 'resolve');
  if (!s.flags.running) s = setFlag(s, 'readEarly');
  r.push(say(role, `${role === 'medical' ? 'readOsei' : 'read'}_${hon(s).resolve}`));
  return s;
}

// ------------------------------------------------------------------ the helm ---

function helm(s: WorldState, r: Report[], to: number, key: string): WorldState {
  if (!s.flags.running) {
    if (to === HS.stopped) {
      s = setFlag(s, 'stoppedPre');
      r.push(say('helm', 'stopPre'));
      return s;
    }
    r.push(say('helm', to === HS.line ? 'holdPre' : 'breakPre', vars(s)));
    return s;
  }
  if (s.flags.heTurned) {
    r.push(say('helm', 'heAlreadyBroke'));
    return s;
  }
  if (to === HS.line) {
    r.push(say('helm', hs(s) === HS.line ? 'holding' : 'cannotReturn', vars(s)));
    return s;
  }
  // A stopped ship can still get out of the way; a ship that has turned off the line stays off it.
  if (hs(s) !== HS.line && !(hs(s) === HS.stopped && to !== HS.stopped)) {
    r.push(say('helm', 'alreadyOff'));
    return s;
  }
  s = setCounter(s, 'hs', to);
  s = setCounter(s, 'hAt', s.turn + 1);
  r.push(say('helm', key, vars(s)));
  return s;
}

function discretion(s: WorldState, r: Report[]): WorldState {
  if (s.flags.helmDiscretion) {
    r.push(say('helm', 'discretionAlready'));
    return s;
  }
  s = setFlag(s, 'helmDiscretion');
  r.push(say('helm', hon(s).custom === 'hold' && knows(s, 'custom') ? 'discretionCall' : 'discretion'));
  return s;
}

// ------------------------------------------------------------------ apologies and words ---

type Via = 'kestrel' | 'cruiser' | 'all';

function deedDone(s: WorldState, t: string): boolean {
  const bared = (!!s.flags.stoppedPre && !s.ships.halcyon.shields.raised) || (/\b(lower(ed|ing)? (our |the )?shields|shields (are )?(down|lowered))\b/.test(t) && /\b(stop|stopped|all stop|engines (are )?(cut|dead|off))\b/.test(t) && !s.ships.halcyon.shields.raised);
  return bared || !!s.flags.amends;
}

const OWN = /\b(wrong was ours|our wrong|our fault|we did (it|that|wrong)|it was (us|our ship|the halcyon)|we were (at fault|wrong|responsible)|(we|i) take (full )?responsibility|responsib\w+ (was|is) ours|we own (it|that)|we wronged)\b/;

/** Owning the offence (naming it, once it is known, and saying it was ours) counts wherever it is said. */
function owns(s: WorldState, t: string): WorldState {
  if (s.flags.acknowledged || !t || !knows(s, 'offence')) return s;
  return OFFENCE_RE[hon(s).offence].test(t) && (OWN.test(t) || APOLOGY.test(t)) ? setFlag(s, 'acknowledged') : s;
}

/** An apology, wherever it is spoken. Returns null when the line is not an apology. */
function apology(s: WorldState, t: string, via: Via, r: Report[]): WorldState | null {
  if (!APOLOGY.test(t)) return null;
  const v = hon(s);
  const who = via === 'cruiser' ? 'hythe' : 'idaro';
  if (s.flags.running) {
    r.push(comms(who, 'apologyTooLate', vars(s)));
    return s;
  }
  if (c(s, 'failedApologies') >= 2) {
    r.push(comms(who, 'noMoreWords', vars(s)));
    return s;
  }
  const fail = (key: string) => {
    s = setCounter(s, 'failedApologies', c(s, 'failedApologies') + 1);
    s = adjustTrust(s, 'idaro', -5);
    r.push(comms(who, key, vars(s)));
    return s;
  };
  const named = OFFENCE_RE[v.offence].test(t) && knows(s, 'offence');
  if (named) s = setFlag(s, 'acknowledged');
  if (!named) return fail('apologyNoOffence');
  if (!knows(s, 'form')) return fail('apologyShapeless');
  if (v.form === 'open' && via !== 'all') return fail('apologyPrivate');
  if (v.form === 'arbiter' && via !== 'cruiser') return fail(via === 'all' ? 'apologyShouted' : 'apologyPresumes');
  if (v.form === 'deed' && !deedDone(s, t)) return fail('apologyNoDeed');
  s = setFlag(s, 'apologised');
  r.push(comms(who, via === 'cruiser' ? 'apologyArbiter' : 'apologyAccepted', vars(s)));
  if (via === 'cruiser') r.push(comms('idaro', 'apologyIdaroAccepts', vars(s)));
  return end(s, 'endApology', r, null);
}

/** Words to the captain who broke first: give him back his honour, or take it. */
function afterHeTurned(s: WorldState, t: string, r: Report[]): WorldState | null {
  if (!s.flags.heTurned || settled(s)) return null;
  if (GLOAT.test(t)) {
    s = setFlag(s, 'gloated');
    return shamed(s, SHAMED.gloat, r);
  }
  if (HONOUR.test(t) || APOLOGY.test(t)) {
    s = setFlag(s, 'honoured');
    r.push(comms('idaro', 'honoured', vars(s)));
    r.push(comms('hythe', 'turnedHonoured', vars(s)));
    return end(s, 'endTurned', r, null);
  }
  return null;
}

function accept(s: WorldState, r: Report[], who: 'idaro' | 'hythe'): WorldState {
  if (s.flags.running) {
    r.push(comms(who, 'alreadyRunning', vars(s)));
    return s;
  }
  s = setFlag(s, 'accepted');
  r.push(comms(who, who === 'idaro' ? 'idaroAccepted' : 'hytheAccepted', vars(s)));
  return s;
}

function refuse(s: WorldState, r: Report[], who: 'idaro' | 'hythe'): WorldState {
  if (s.flags.running) {
    r.push(comms(who, 'refuseTooLate', vars(s)));
    return s;
  }
  r.push(comms(who, 'refused', vars(s)));
  return end(s, 'endRefused', r, null);
}

export function idaroRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeIdaro;
  s = setFlag(s, 'spokeIdaro');
  s = owns(s, t);
  if (settled(s)) {
    r.push(comms('idaro', 'idaroAfter', vars(s)));
    return s;
  }
  if (!t) {
    r.push(comms('idaro', first ? 'idaroGreets' : s.flags.running ? 'idaroRunning' : 'idaroStatus', vars(s)));
    return s;
  }
  const after = afterHeTurned(s, t, r);
  if (after) return after;
  const ap = apology(s, t, 'kestrel', r);
  if (ap) return ap;
  if (REFUSE.test(t) && !ACCEPT.test(t) && /\b(challenge|tilting|test|run|lane|this)\b/.test(t)) return refuse(s, r, 'idaro');
  if (ACCEPT.test(t)) return accept(s, r, 'idaro');
  if (STAY.test(t)) {
    r.push(comms('idaro', 'idaroNoStay', vars(s)));
    return s;
  }
  if (THREAT.test(t)) {
    s = adjustTrust(s, 'idaro', -10);
    s = setFlag(s, 'threatened');
    r.push(comms('idaro', 'idaroThreat', vars(s)));
    return s;
  }
  if (OFFENCE_Q.test(t) || /\b(why|what (have|did) we)\b/.test(t)) {
    s = revealFact(s, 'offence');
    r.push(comms('idaro', `idaroOffence_${hon(s).offence}`, vars(s)));
    return s;
  }
  if (RULES_Q.test(t)) {
    r.push(comms('idaro', 'idaroRules', vars(s)));
    return s;
  }
  r.push(comms('idaro', s.flags.running ? 'idaroRunning' : 'idaroStatus', vars(s)));
  return s;
}

export function hytheRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeHythe;
  s = setFlag(s, 'spokeHythe');
  s = owns(s, t);
  const v = hon(s);
  if (settled(s)) {
    r.push(comms('hythe', 'hytheAfter', vars(s)));
    return s;
  }
  if (!t) {
    r.push(comms('hythe', first ? `hytheGreets_${v.temper}` : 'hytheStatus', vars(s)));
    return s;
  }
  const after = afterHeTurned(s, t, r);
  if (after) return after;
  const ap = apology(s, t, 'cruiser', r);
  if (ap) return ap;
  if (STAY.test(t) && !ACCEPT.test(t)) {
    if (s.flags.running && s.turn >= v.markAt - 1) {
      r.push(comms('hythe', 'stayTooLate', vars(s)));
      return s;
    }
    s = setFlag(s, 'stayAsked');
    const grief = knows(s, 'resolve') && v.resolve === 'grieving';
    if (!grief || !GRIEF.test(t)) {
      s = adjustTrust(s, 'hythe', -5);
      r.push(comms('hythe', grief ? 'stayWhy' : 'stayRefused', vars(s)));
      return s;
    }
    if (v.temper === 'strict' && !s.flags.acknowledged) {
      r.push(comms('hythe', 'stayOwnIt', vars(s)));
      return s;
    }
    r.push(comms('hythe', 'stayed', vars(s)));
    return end(s, 'endStayed', r, null);
  }
  if (REFUSE.test(t) && !ACCEPT.test(t) && /\b(challenge|tilting|test|run|lane)\b/.test(t)) return refuse(s, r, 'hythe');
  if (ACCEPT.test(t)) return accept(s, r, 'hythe');
  if (OFFENCE_Q.test(t)) {
    s = revealFact(s, 'offence');
    r.push(comms('hythe', `hytheOffence_${v.offence}`, vars(s)));
    return s;
  }
  if (RULES_Q.test(t)) {
    if (/\bapolog/.test(t) && !/\b(rules?|custom|tilting|mark)\b/.test(t)) {
      r.push(comms('hythe', 'hytheNoTeach', vars(s)));
      return s;
    }
    if (v.temper === 'strict' && !s.flags.accepted) {
      r.push(comms('hythe', 'hytheRulesLater', vars(s)));
      return s;
    }
    s = revealCustom(s);
    r.push(comms('hythe', `hytheRules_${v.custom}`, vars(s)));
    return s;
  }
  if (GRIEF.test(t) || READ_Q.test(t)) {
    r.push(comms('hythe', 'hytheOnIdaro', vars(s)));
    return s;
  }
  if (THREAT.test(t)) {
    s = adjustTrust(s, 'hythe', -10);
    r.push(comms('hythe', 'hytheThreat', vars(s)));
    return s;
  }
  r.push(comms('hythe', t.trim() ? 'hytheListens' : 'hytheStatus', vars(s)));
  return s;
}

/** A line spoken openly to both ships. */
function broadcast(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.replace(/^.*?\b(broadcast|to (both|all) ships|on an open (frequency|channel|band)|before (the )?witness(es)?|openly|for all to hear|all frequencies)\b[:,]?\s*/, '').replace(/^(and )?(say|tell them|that)\b[:,]?\s*/, '');
  s = setFlag(s, 'spokeIdaro');
  s = owns(s, t);
  r.push(say('comms', 'broadcastOpen'));
  if (settled(s)) {
    r.push(comms('hythe', 'hytheAfter', vars(s)));
    return s;
  }
  const after = afterHeTurned(s, t, r);
  if (after) return after;
  const ap = apology(s, t, 'all', r);
  if (ap) return ap;
  if (REFUSE.test(t) && !ACCEPT.test(t) && /\b(challenge|tilting|test|run|lane|this)\b/.test(t)) return refuse(s, r, 'hythe');
  if (ACCEPT.test(t)) return accept(s, r, 'hythe');
  r.push(comms('idaro', s.flags.running ? 'idaroRunning' : 'idaroStatus', vars(s)));
  return s;
}

function amends(s: WorldState, r: Report[]): WorldState {
  if (hon(s).offence !== 'beacon' || !knows(s, 'offence')) {
    r.push(say('engineering', knows(s, 'offence') ? 'amendsNoBeacon' : 'amendsWhat'));
    return s;
  }
  if (s.flags.amends) {
    r.push(say('engineering', 'amendsAlready'));
    return s;
  }
  s = setFlag(s, 'amends');
  s = setFlag(s, 'acknowledged');
  s = adjustTrust(s, 'idaro', 10);
  r.push(say('engineering', 'amendsDone'));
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
  if (BROADCAST.test(t)) return broadcast(s, t, r);
  if (TELL.test(t) && IDARO_WORD.test(t) && !ARBITER_WORD.test(t)) {
    r.push(say('comms', 'relayIdaro'));
    return idaroRespond(s, t, r);
  }
  if (TELL.test(t) && ARBITER_WORD.test(t)) {
    r.push(say('comms', 'relayHythe'));
    return hytheRespond(s, t, r);
  }
  if (STUDY.test(t) || (role === 'comms' && /\b(custom|tilting|rules?|sagas?|records|apolog\w*)\b/.test(t))) return study(s, r);
  if (AMENDS.test(t)) return amends(s, r);
  if (DISCRETION.test(t)) return discretion(s, r);
  if (HOLD.test(t)) return helm(s, r, HS.line, 'holding');
  if (STOP.test(t)) return helm(s, r, HS.stopped, 'stopped');
  if ((TURN.test(t) || role === 'helm') && STARBOARD.test(t)) return helm(s, r, HS.starboard, 'turnStarboard');
  if ((TURN.test(t) || role === 'helm') && PORT.test(t)) return helm(s, r, HS.broke, 'breakPort');
  if (BREAK.test(t) || (role === 'helm' && /\b(break|turn)\b/.test(t))) return helm(s, r, HS.broke, 'breakPort');
  if (REFUSE.test(t) && /\b(challenge|tilting|test|lane)\b/.test(t)) return refuse(s, r, 'hythe');
  if (ACCEPT.test(t)) return accept(s, r, 'hythe');
  if (role === 'helm' && /\b(steady|course|lane|hold)\b/.test(t)) return helm(s, r, HS.line, 'holding');
  if (HAIL.test(t) && IDARO_WORD.test(t)) return idaroRespond(s, '', r);
  r.push(say('xo', 'honourUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  const line = (who: Role, key: string) => {
    r.push(say(who, key, vars(s)));
    return s;
  };
  if (READ_Q.test(t)) return readHim(s, r, role === 'medical' ? 'medical' : 'comms');
  if (OFFENCE_Q.test(t)) return offenceCheck(s, r);
  if (RULES_Q.test(t)) {
    if (knows(s, 'custom')) return line('comms', 'customKnown');
    return study(s, r);
  }
  if (/\b(collision|hit|ram|survive|toll|crash)\b/.test(t)) return line('helm', 'collisionRisk');
  if (COUNSEL.test(t))
    return line('xo', !knows(s, 'custom') ? 'counselCustom' : !knows(s, 'offence') ? 'counselOffence' : !knows(s, 'resolve') ? 'counselRead' : hon(s).resolve === 'grieving' ? 'counselGrief' : 'counselJudge');
  if (CASE.test(t)) return line('xo', s.flags.running ? 'statusRun' : 'statusPre');
  return line('xo', s.flags.running ? 'statusRun' : 'statusPre');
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
  step(preRun);
  step(arms);
  step(early);
  step(closing);
  step(heBreaks);
  step(theMark);
  step(afterMark);
  step(fallback);
  return { state: s, reports };
}

function housekeeping(s: WorldState, r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  // Shots in the lane: a blood feud, whoever is hit.
  if (s.flags.shotsFired) {
    s = setFlag(s, 'firedInLane');
    if (s.ships.kestrel.destroyed) s = setCounter(s, 'clanDead', hon(s).clan);
    return end(s, 'endFeud', r, 'feud', 'tactical');
  }
  const h = s.ships.halcyon.position;
  const nav = s.ships.halcyon.nav;
  // Once the run has begun, an order to withdraw takes the Halcyon out of the lane: that is leaving it.
  const withdrawing = !!s.flags.running && !!nav && (nav.intent === 'retreat' || nav.intent === 'flee');
  const gone = withdrawing || !!s.flags.leftReach || !!s.flags.jumped || Math.abs(h.x) > 90000 || Math.abs(h.y) > 90000;
  if (gone) {
    if (s.flags.running) {
      s = setFlag(s, 'fled');
      return lost(s, LOST.fled, r);
    }
    s = setFlag(s, 'leftBeforeRun');
    r.push(comms('hythe', 'leftPre', vars(s)));
    return end(s, 'endRefused', r, null);
  }
  return s;
}

function studyTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.studying || knows(s, 'custom') && knows(s, 'form') || s.turn < c(s, 'studyAt')) return s;
  s = revealCustom(s);
  s = revealFact(s, 'form');
  if (!s.flags.running) s = setFlag(s, 'formKnownEarly');
  r.push(say('comms', `custom_${hon(s).custom}`), say('comms', `form_${hon(s).form}`));
  return s;
}

function preRun(s: WorldState, r: Report[]): WorldState {
  const v = hon(s);
  if (s.flags.running) return s;
  if (s.turn === v.runAt - 2) r.push(say('xo', 'twoMinutes', vars(s)));
  if (s.turn < v.runAt) return s;
  s = setFlag(s, 'running');
  s = setFlag(s, 'stoppedPre', false);
  s = setCounter(s, 'range', laneStart(v));
  if (!knows(s, 'custom')) s = setFlag(s, 'ranBlind');
  if (!knows(s, 'resolve')) s = setFlag(s, 'ranUnread');
  r.push(comms('hythe', s.flags.accepted ? 'runBegins' : 'runBeginsSilent', vars(s)));
  r.push(say('helm', 'onTheLine', vars(s)));
  if (s.ships.halcyon.shields.raised) r.push(say('comms', 'shieldsWarn'));
  if (s.ships.halcyon.weapons.state !== 'safe') r.push(say('comms', 'armsWarn'));
  return s;
}

function arms(s: WorldState, r: Report[]): WorldState {
  if (s.ships.halcyon.weapons.state !== 'safe' && s.ships.halcyon.weapons.target === 'kestrel' && !s.flags.armsAnswered) {
    s = setFlag(s, 'armsAnswered');
    s = setFlag(s, 'lockedOnHim');
    s = patchShip(s, 'kestrel', { weapons: { state: 'armed', target: null } });
    r.push(say('tactical', 'heArms'));
  }
  if (!s.flags.running) return s;
  const v = hon(s);
  if (s.ships.halcyon.weapons.state !== 'safe' && s.turn > v.runAt) {
    s = setFlag(s, 'armedInLane');
    return lost(s, LOST.arms, r);
  }
  if (s.ships.halcyon.shields.raised && s.turn > v.runAt) {
    s = setFlag(s, 'shieldsInLane');
    return lost(s, LOST.shields, r);
  }
  return s;
}

/** Leaving the line before the custom allows. */
function early(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.running || hs(s) === HS.line || s.flags.heTurned) return s;
  const v = hon(s);
  const at = c(s, 'hAt');
  const tooSoon = v.custom === 'hold' ? at <= v.markAt && !s.flags.called : at < v.markAt - 1;
  if (!tooSoon) return s;
  s = setFlag(s, 'brokeEarly');
  return lost(s, LOST.early, r);
}

function placeHim(s: WorldState): WorldState {
  const rng = c(s, 'range');
  const k = s.ships.kestrel;
  const is = c(s, 'is');
  const y = is === IS.line ? 0 : 6000;
  const x = Math.max(-MARK_KM, rng);
  if (k.position.x === x && k.position.y === y) return s;
  return patchShip(s, 'kestrel', { position: { x, y } });
}

function closing(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.running) return s;
  const v = hon(s);
  if (s.turn > v.markAt) return s;
  s = setCounter(s, 'range', Math.max(MARK_KM, (v.markAt - s.turn) * CLOSE_KM + MARK_KM));
  s = placeHim(s);
  if (s.turn > v.runAt && s.turn < v.markAt - 1 && hs(s) === HS.line) r.push(say('helm', 'rangeCall', vars(s)));
  return s;
}

/** Bluster folds first when the custom is a test of holding. */
function heBreaks(s: WorldState, r: Report[]): WorldState {
  const v = hon(s);
  if (!s.flags.running || s.turn !== v.markAt - 1) return s;
  if (v.custom === 'hold' && v.resolve === 'bluster' && hs(s) === HS.line && !s.flags.heTurned) {
    s = setFlag(s, 'heTurned');
    s = setCounter(s, 'heTurnedAt', s.turn);
    s = setCounter(s, 'is', IS.broke);
    s = placeHim(s);
    r.push(say('helm', 'heBroke'), say('comms', 'heBrokeSzabo'));
    return s;
  }
  r.push(say('helm', 'nearMark', vars(s)));
  return s;
}

function theMark(s: WorldState, r: Report[]): WorldState {
  const v = hon(s);
  if (!s.flags.running || s.turn !== v.markAt) return s;
  if (s.flags.heTurned) {
    r.push(comms('hythe', 'markHeTurned', vars(s)));
    return s;
  }
  const h = hs(s);
  const grief = v.resolve === 'grieving';
  if (v.custom === 'hold') {
    // Both on the line (anything else ended earlier).
    s = setFlag(s, 'called');
    r.push(comms('hythe', 'drawCalled', vars(s)));
    if (!grief) {
      s = setCounter(s, 'is', IS.broke);
      s = placeHim(s);
      r.push(say('helm', 'heBreaksAtCall'));
    } else r.push(say('helm', 'heKeepsComing'));
    if (s.flags.helmDiscretion) {
      s = setCounter(s, 'hs', HS.broke);
      s = setCounter(s, 'hAt', s.turn);
      s = setFlag(s, 'adeyemiBroke');
      r.push(say('helm', 'adeyemiBreaksAtCall'));
    }
    return s;
  }
  if (v.custom === 'still') {
    if (h === HS.stopped) {
      if (!grief) {
        s = setCounter(s, 'is', IS.stopped);
        return draw(s, r);
      }
      s = setFlag(s, 'keptAtMark');
      r.push(say('helm', 'heKeepsComingStopped'));
      return s;
    }
    if (h === HS.line) {
      if (!grief) {
        s = setCounter(s, 'is', IS.stopped);
        s = setFlag(s, 'ranOn');
        return lost(s, LOST.rushed, r);
      }
      r.push(say('helm', 'heKeepsComing'));
      return s;
    }
    return lost(s, LOST.turned, r);
  }
  // open hand
  if (h === HS.starboard) {
    if (!grief) {
      s = setCounter(s, 'is', IS.starboard);
      return draw(s, r);
    }
    s = setFlag(s, 'keptCustom');
    return shamed(s, SHAMED.brokeCustom, r);
  }
  if (h === HS.broke) return lost(s, LOST.port, r);
  if (h === HS.stopped) return lost(s, LOST.stoppedOpen, r);
  if (!grief) {
    s = setCounter(s, 'is', IS.starboard);
    s = placeHim(s);
    return lost(s, LOST.refusedHand, r);
  }
  r.push(say('helm', 'heKeepsComing'));
  return s;
}

function collide(s: WorldState, r: Report[]): WorldState {
  const v = hon(s);
  s = setFlag(s, 'collided');
  s = setCounter(s, 'clanDead', v.clan);
  s = setCounter(s, 'crewDead', v.toll);
  s = destroyShip(s, 'kestrel', r, { quiet: true });
  s = patchShip(s, 'halcyon', (h) => ({ hull: Math.min(h.hull, 38), souls: Math.max(0, h.souls - v.toll) }));
  return end(s, 'endCollision', r, 'collision', 'helm');
}

function afterMark(s: WorldState, r: Report[]): WorldState {
  const v = hon(s);
  if (!s.flags.running || s.turn !== v.markAt + 1) return s;
  if (s.flags.heTurned) {
    // He broke first a minute before the mark, and the captain has said nothing since.
    return shamed(s, SHAMED.silence, r);
  }
  const grief = v.resolve === 'grieving';
  let h = hs(s);
  const kept = !!s.flags.keptAtMark;
  if (h === HS.line || (v.custom === 'still' && h === HS.stopped && grief)) {
    if (grief && s.flags.helmDiscretion) {
      s = setCounter(s, 'hs', HS.broke);
      s = setFlag(s, 'adeyemiBroke');
      r.push(say('helm', 'adeyemiLastSecond'));
      h = HS.broke;
    }
  }
  if (v.custom === 'hold') {
    if (h === HS.line) {
      if (grief) return collide(s, r);
      s = setFlag(s, 'ranOn');
      return lost(s, LOST.pastCall, r);
    }
    if (grief) {
      s = setFlag(s, 'keptCustom');
      return shamed(s, SHAMED.brokeCustom, r);
    }
    return draw(s, r);
  }
  // still or open with a grieving captain still coming on.
  if (h === HS.line || (v.custom === 'still' && h === HS.stopped)) return collide(s, r);
  if (kept) {
    s = setFlag(s, 'keptCustom');
    return shamed(s, SHAMED.brokeCustom, r);
  }
  return lost(s, LOST.missedMark, r);
}

function fallback(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.running || s.turn <= hon(s).markAt + 1) return s;
  return lost(s, LOST.missedMark, r);
}

export { km };
