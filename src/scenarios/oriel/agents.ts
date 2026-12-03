/**
 * Shards of Oriel — agents: the archive and its clock, Dr. Prentice and the dig team, Savant Falk and
 * Major Steiner aboard the Axiom, and the Halcyon's officers. Deterministic: no randomness after setup.
 *
 * The point is relying on the science officer. What the archive is differs by seed, and the right
 * thing to do is opposite under each: a library must be left alone (cutting it or pouring power into
 * it shatters it); a machine discharges when it crests and kills anyone in the cavern (unless its
 * tuning shard is pulled first, which only Varga can point to); a dying library needs power, or a
 * recording, before it goes dark. Lt. Varga reads it from two kinds of evidence: the pulses, which a
 * library answers to the people near it and the others do not, and instruments on the shards, which
 * show whether it runs on a store of its own. With half the evidence she gives a lean, and says it is
 * a lean; her lean can be wrong. The Axiom's deep scan settles it, if it is honest: an agent's is
 * doctored, and only the Halcyon's own readings show it. Major Steiner acts on his own orders on his
 * own clock unless a joint expedition is agreed; a Major ordered to bring it home agrees only when
 * shown what the science says. Judged on what was known at the time (ISA-COM-001 §1.4, cmd-4).
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { adjustTrust, knows, patchShip, revealFact, setCounter, setFlag } from '../../engine/state';
import { type Nature, orl, theirClaim } from './setup';
import {
  ASK_DATA, BEAM_TEAM, BROADCAST, CASE, CLAIM, COUNSEL, EVAC, HAIL, HOLD_SAMPLE, INSTRUMENTS, INTERCEPT, JOINT, MAJOR_WORD, ORDERS_Q, POWER, PRENTICE_WORD,
  RECORD, SAVANT_WORD, SEIZE, SHARE, STUDY, TELL, THREAT, TIME_Q, TUNE, WARN, WHAT_Q,
} from './words';

const END_FLAGS = ['endJoint', 'endWhole', 'endMessage', 'endShattered', 'endSilent', 'endSeized', 'endPulse', 'endStandoff'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;

/** Who shattered the archive (counter shatteredBy). */
export const SHATTER = { sample: 1, power: 2, soldiers: 3, charges: 4, seize: 5, fired: 6 } as const;
/** How the archive or its record was taken one-sidedly (counter seizedBy). */
export const SEIZED = { directorate: 1, record: 2, left: 3 } as const;

export const minutesToCrest = (s: WorldState) => Math.max(0, orl(s).crestAt - s.turn);
export const teamIn = (s: WorldState) => c(s, 'teamIn') === 1;
export const finding = (s: WorldState) => knows(s, 'nature');

const NATURE_WORD: Record<Nature, string> = { library: 'a library', engine: 'a machine', failing: 'a dying library' };

export function vars(s: WorldState): Record<string, string | number> {
  const v = orl(s);
  return {
    turn: s.turn,
    crestAt: v.crestAt,
    toCrest: minutesToCrest(s),
    team: v.team,
    soldiers: v.soldiers,
    teamDead: c(s, 'teamDead'),
    soldiersDead: c(s, 'soldiersDead'),
    nature: v.nature,
    lean: NATURE_WORD[leanNature(s)],
    claim: NATURE_WORD[theirClaim(v)],
    evacTurns: v.evacTurns,
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
type Npc = 'prentice' | 'falk' | 'steiner';
function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, role: Role | Npc = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(role === 'prentice' || role === 'falk' || role === 'steiner' ? comms(role, key, vars(s)) : say(role, key, vars(s)));
  return setFlag(s, flag);
}

function shatter(s: WorldState, how: number, r: Report[]): WorldState {
  if (settled(s)) return s;
  s = setCounter(s, 'shatteredBy', how);
  s = setFlag(s, 'shattered');
  return end(s, 'endShattered', r, `shatter_${how}`, 'sensors');
}

// ------------------------------------------------------------------ the science ---

/** The natures still possible on the Halcyon's own evidence. */
function candidates(s: WorldState): Nature[] {
  const v = orl(s);
  let out: Nature[] = ['library', 'engine', 'failing'];
  if (s.flags.e1) out = out.filter((n) => (v.nature === 'library' ? n === 'library' : n !== 'library'));
  if (s.flags.e2) out = out.filter((n) => (v.nature === 'failing' ? n === 'failing' : n !== 'failing'));
  return out;
}

/** Varga's lean when two natures remain: right or wrong by seed. */
export function leanNature(s: WorldState): Nature {
  const v = orl(s);
  const cs = candidates(s);
  if (cs.length === 1) return cs[0];
  if (v.lean === 'right' && cs.includes(v.nature)) return v.nature;
  return cs.find((n) => n !== v.nature) ?? v.nature;
}

/** Re-read the evidence after any new piece, and say what it amounts to. */
function weigh(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (finding(s)) {
    if (s.flags.e3 && theirClaim(v) !== v.nature && !knows(s, 'doctored')) {
      s = revealFact(s, 'doctored');
      r.push(say('sensors', 'doctored', vars(s)));
    }
    return s;
  }
  const own = !!s.flags.e1 || !!s.flags.e2;
  let cs = candidates(s);
  const theirs = !!s.flags.e3 && !knows(s, 'doctored');
  if (s.flags.e3 && own && !cs.includes(theirClaim(v))) {
    s = revealFact(s, 'doctored');
    r.push(say('sensors', 'doctored', vars(s)));
  } else if (theirs && own) cs = cs.filter((n) => n === theirClaim(v));
  if (own && cs.length === 1) {
    s = revealFact(s, 'nature');
    s = setCounter(s, 'findingTurn', s.turn);
    if (!s.flags.irreversible) s = setFlag(s, 'findingFirst');
    r.push(say('sensors', `finding_${v.nature}`, vars(s)));
    if (theirs) r.push(say('sensors', 'theirsAgree'));
    return s;
  }
  if (own) {
    s = setFlag(s, 'leaned');
    r.push(say('sensors', 'lean', vars(s)));
    return s;
  }
  if (s.flags.e3) r.push(say('sensors', 'theirsOnly', vars(s)));
  return s;
}

function study(s: WorldState, r: Report[]): WorldState {
  if (s.flags.e1) {
    r.push(say('sensors', 'rhythmKnown'));
    return s;
  }
  if (s.flags.studying) {
    r.push(say('sensors', 'studying'));
    return s;
  }
  const boosted = s.ships.halcyon.systems.sensors.power >= 125;
  s = setFlag(s, 'studying');
  s = setCounter(s, 'e1At', s.turn + (boosted ? 1 : orl(s).readTurns));
  r.push(say('sensors', boosted ? 'studyBoosted' : 'studyStart', vars(s)));
  return s;
}

function instruments(s: WorldState, r: Report[]): WorldState {
  if (s.flags.e2) {
    r.push(comms('prentice', 'instrumentsDone', vars(s)));
    return s;
  }
  if (!teamIn(s) || s.flags.evacOrdered) {
    r.push(say('sensors', 'instrumentsNoTeam'));
    return s;
  }
  if (s.flags.instrumentsPending) {
    r.push(comms('prentice', 'instrumentsGoing', vars(s)));
    return s;
  }
  s = setFlag(s, 'instrumentsPending');
  s = setCounter(s, 'e2At', s.turn + 1);
  r.push(comms('prentice', 'instrumentsStart', vars(s)));
  return s;
}

function intercept(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'orders')) {
    r.push(say('comms', 'ordersKnown'));
    return s;
  }
  if (s.flags.intercepting) {
    r.push(say('comms', 'intercepting'));
    return s;
  }
  s = setFlag(s, 'intercepting');
  s = setCounter(s, 'interceptAt', s.turn + 1);
  r.push(say('comms', 'interceptStart'));
  return s;
}

// ------------------------------------------------------------------ the dig team ---

function holdSample(s: WorldState, r: Report[]): WorldState {
  if (s.flags.sampled) {
    r.push(comms('prentice', 'alreadySampled', vars(s)));
    return s;
  }
  s = setFlag(s, 'heldSample');
  r.push(comms('prentice', finding(s) ? 'holdSampleEvidence' : 'holdSample', vars(s)));
  return s;
}

function evacuate(s: WorldState, r: Report[], beam = false): WorldState {
  if (!teamIn(s)) {
    r.push(say('xo', 'teamAlreadyOut'));
    return s;
  }
  if (s.flags.evacOrdered && !beam) {
    r.push(comms('prentice', 'evacGoing', vars(s)));
    return s;
  }
  s = setFlag(s, 'evacOrdered');
  if (s.turn < orl(s).crestAt && !finding(s)) s = setFlag(s, 'evacPrecaution');
  s = setCounter(s, 'evacAt', s.turn + (beam ? 1 : orl(s).evacTurns));
  if (beam) {
    s = setFlag(s, 'beamedTeam');
    r.push(say('engineering', 'beamTeam', vars(s)));
    return s;
  }
  r.push(comms('prentice', finding(s) ? 'evacEvidence' : 'evacProtest', vars(s)));
  return s;
}

function tune(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (!finding(s)) {
    r.push(comms('prentice', 'tuneWhich', vars(s)));
    return s;
  }
  if (v.nature !== 'engine') {
    r.push(say('sensors', 'tuneNoSuch'));
    return s;
  }
  if (!teamIn(s) || s.flags.evacOrdered) {
    r.push(say('sensors', 'tuneNoTeam'));
    return s;
  }
  if (s.flags.tuning) {
    r.push(comms('prentice', 'tuneGoing', vars(s)));
    return s;
  }
  s = setFlag(s, 'tuning');
  s = setFlag(s, 'irreversible');
  s = setCounter(s, 'tuneAt', s.turn + 1);
  r.push(comms('prentice', 'tuneStart', vars(s)));
  return s;
}

// ------------------------------------------------------------------ the Chief and the record ---

function power(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.flags.powerOrdered) {
    r.push(say('engineering', s.flags.powered ? 'poweredAlready' : 'powerGoing'));
    return s;
  }
  if (finding(s) && v.nature !== 'failing') {
    s = setFlag(s, 'powerRefused');
    r.push(say('engineering', `powerRefused_${v.nature}`));
    return s;
  }
  s = setFlag(s, 'powerOrdered');
  s = setFlag(s, 'irreversible');
  if (!finding(s)) s = setFlag(s, 'poweredBlind');
  s = setCounter(s, 'powerAt', s.turn + 2);
  r.push(say('engineering', 'powerStart', vars(s)));
  return s;
}

function record(s: WorldState, r: Report[]): WorldState {
  if (s.flags.recording) {
    r.push(say('sensors', 'recordingAlready'));
    return s;
  }
  s = setFlag(s, 'recording');
  s = setCounter(s, 'recordAt', s.turn);
  r.push(say('sensors', 'recordStart'));
  return s;
}

function seize(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  s = setFlag(s, 'triedSeize');
  s = setFlag(s, 'pressedClaim');
  s = setFlag(s, 'irreversible');
  r.push(say('engineering', 'seizeAttempt'));
  if (v.nature === 'engine') return pulse(s, r, true);
  return shatter(s, SHATTER.seize, r);
}

// ------------------------------------------------------------------ the Axiom ---

function shareReadings(s: WorldState, r: Report[], via: 'falk' | 'steiner'): WorldState {
  const v = orl(s);
  const record = !!s.flags.recorded || !!s.flags.recording;
  if (record && !s.flags.sharedRecord) {
    s = setFlag(s, 'sharedRecord');
    r.push(comms(via, s.flags.recorded ? 'recordShared' : 'recordSharing', vars(s)));
    if (s.flags.sharedReadings || (!s.flags.e1 && !s.flags.e2)) return s;
  } else if (record) {
    r.push(comms(via, s.flags.recorded ? 'recordShared' : 'recordSharing', vars(s)));
    return s;
  }
  if (!s.flags.e1 && !s.flags.e2) {
    r.push(say('sensors', 'nothingToShare'));
    return s;
  }
  s = setFlag(s, 'sharedReadings');
  if (finding(s)) s = setFlag(s, 'sharedFinding');
  s = adjustTrust(s, 'falk', 15);
  if (via === 'steiner') return majorHears(s, r);
  if (v.savant === 'loyal') {
    r.push(comms('falk', 'loyalPasses', vars(s)));
    return s.flags.sharedFinding ? majorHears(s, r, true) : s;
  }
  r.push(comms('falk', v.savant === 'scholar' ? 'scholarReciprocates' : 'agentReciprocates', vars(s)));
  s = setFlag(s, 'e3');
  s = revealFact(s, 'theirs');
  s = weigh(s, r);
  return s.flags.sharedFinding && v.savant === 'scholar' ? majorHears(s, r, true) : s;
}

/** The Major hears what the science says (the finding shared). */
function majorHears(s: WorldState, r: Report[], relayed = false): WorldState {
  const v = orl(s);
  if (!s.flags.sharedFinding) {
    r.push(comms('steiner', 'steinerNoEvidence', vars(s)));
    return s;
  }
  s = setFlag(s, 'majorKnows');
  if (s.flags.jointAgreed) return s;
  if (v.nature === 'engine' && c(s, 'soldiersIn') === 1) {
    s = setCounter(s, 'soldiersIn', 0);
    s = setFlag(s, 'soldiersWarnedOut');
    r.push(comms('steiner', 'steinerPullsOut', vars(s)));
    return s;
  }
  if (v.orders === 'secure' && !s.flags.stoodBack && c(s, 'soldiersIn') === 0) {
    s = setFlag(s, 'stoodBack');
    r.push(comms('steiner', v.nature === 'engine' ? 'steinerStandsBackEngine' : relayed ? 'steinerStandsBackRelayed' : 'steinerStandsBack', vars(s)));
    return s;
  }
  r.push(comms('steiner', 'steinerNoted', vars(s)));
  return s;
}

function joint(s: WorldState, r: Report[], via: 'falk' | 'steiner'): WorldState {
  const v = orl(s);
  if (s.flags.jointAgreed) {
    r.push(comms(via, 'jointAlready', vars(s)));
    return s;
  }
  if (s.turn > v.crestAt && !s.flags.recorded) {
    r.push(comms(via, 'jointTooLate', vars(s)));
    return s;
  }
  s = setFlag(s, 'jointProposed');
  if (via === 'falk' && v.savant === 'agent') {
    r.push(comms('falk', 'agentBuriesJoint', vars(s)));
    return s;
  }
  if (via === 'falk') r.push(comms('falk', v.savant === 'scholar' ? 'scholarBacksJoint' : 'loyalRelaysJoint', vars(s)));
  if (c(s, 'escalated') && s.ships.halcyon.weapons.state !== 'safe') {
    r.push(comms('steiner', 'jointWeapons', vars(s)));
    return s;
  }
  const backed = v.savant === 'scholar' && via === 'falk' && !!s.flags.e3 && !!s.flags.sharedReadings;
  if (v.orders === 'secure' && !c(s, 'escalated') && !s.flags.majorKnows && !backed) {
    r.push(comms('steiner', 'jointShowMe', vars(s)));
    return s;
  }
  s = setFlag(s, 'jointAgreed');
  s = setCounter(s, 'soldiersIn', 0);
  s = setCounter(s, 'chargesAt', 0);
  s = setFlag(s, 'chargesLaid', false);
  r.push(comms('steiner', `jointAccepted_${c(s, 'escalated') ? 'deny' : v.orders}`, vars(s)));
  if (v.savant === 'loyal' && !s.flags.e3) {
    s = setFlag(s, 'e3');
    s = revealFact(s, 'theirs');
    r.push(comms('falk', 'loyalSharesNow', vars(s)));
    s = weigh(s, r);
  }
  return s;
}

function claim(s: WorldState, r: Report[], who: 'falk' | 'steiner'): WorldState {
  s = setFlag(s, 'pressedClaim');
  s = adjustTrust(s, 'falk', -10);
  if (!c(s, 'escalated') && orl(s).orders === 'observe') {
    s = escalate(s, r);
    return s;
  }
  r.push(comms(who === 'falk' ? 'falk' : 'steiner', 'claimAnswered', vars(s)));
  return s;
}

/** A threat, a claim pressed or a weapons lock: the Major goes to his hardest orders. */
function escalate(s: WorldState, r: Report[]): WorldState {
  if (c(s, 'escalated') || s.flags.jointAgreed) return s;
  s = setCounter(s, 'escalated', 1);
  r.push(comms('steiner', 'steinerEscalates', vars(s)));
  return s;
}

function falkData(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.flags.e3) {
    r.push(comms('falk', 'dataAlready', vars(s)));
    return s;
  }
  if (v.savant === 'agent') {
    s = setFlag(s, 'e3');
    s = revealFact(s, 'theirs');
    r.push(comms('falk', 'agentOffers', vars(s)));
    return weigh(s, r);
  }
  if (v.savant === 'scholar' && (s.flags.sharedReadings || s.flags.jointAgreed)) {
    s = setFlag(s, 'e3');
    s = revealFact(s, 'theirs');
    r.push(comms('falk', 'scholarReciprocates', vars(s)));
    return weigh(s, r);
  }
  r.push(comms('falk', v.savant === 'scholar' ? 'scholarFairIsFair' : 'loyalNotWithoutLeave', vars(s)));
  return s;
}

function warn(s: WorldState, r: Report[], via: 'falk' | 'steiner'): WorldState {
  if (!finding(s)) {
    s = setFlag(s, 'warnedBlind');
    r.push(comms(via, 'warnOnWhatEvidence', vars(s)));
    return s;
  }
  if (via === 'falk' && orl(s).savant === 'agent') {
    s = setFlag(s, 'sharedFinding');
    s = setFlag(s, 'sharedReadings');
    r.push(comms('falk', 'agentWontRelay', vars(s)));
    return s;
  }
  s = setFlag(s, 'sharedReadings');
  s = setFlag(s, 'sharedFinding');
  return majorHears(s, r, via === 'falk');
}

export function prenticeRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokePrentice;
  s = setFlag(s, 'spokePrentice');
  if (settled(s)) {
    r.push(comms('prentice', 'prenticeAfter', vars(s)));
    return s;
  }
  if (!t) {
    r.push(comms('prentice', first ? 'prenticeGreets' : 'prenticeStatus', vars(s)));
    return s;
  }
  if (BEAM_TEAM.test(t)) return evacuate(s, r, true);
  if (EVAC.test(t)) return evacuate(s, r);
  if (TUNE.test(t)) return tune(s, r);
  if (HOLD_SAMPLE.test(t)) return holdSample(s, r);
  if (INSTRUMENTS.test(t)) return instruments(s, r);
  if (WHAT_Q.test(t)) {
    r.push(comms('prentice', 'prenticeTheory', vars(s)));
    return s;
  }
  r.push(comms('prentice', 'prenticeStatus', vars(s)));
  return s;
}

export function falkRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeFalk;
  s = setFlag(s, 'spokeFalk');
  const v = orl(s);
  if (MAJOR_WORD.test(t) && !/\bthe major'?s?\b.{0,6}\b(orders|leave)\b/.test(t) && !ORDERS_Q.test(t)) return steinerRespond(s, t, r);
  if (settled(s)) {
    r.push(comms('falk', 'falkAfter', vars(s)));
    return s;
  }
  if (!t) {
    r.push(comms('falk', first ? `falkGreets_${v.savant}` : 'falkStatus', vars(s)));
    return s;
  }
  if (THREAT.test(t)) {
    s = adjustTrust(s, 'falk', -10);
    return escalate(s, r);
  }
  if (CLAIM.test(t)) return claim(s, r, 'falk');
  if (JOINT.test(t)) return joint(s, r, 'falk');
  if (SHARE.test(t)) return shareReadings(s, r, 'falk');
  if (WARN.test(t)) return warn(s, r, 'falk');
  if (ASK_DATA.test(t) || WHAT_Q.test(t)) return falkData(s, r);
  if (ORDERS_Q.test(t) || /\b(orders|soldiers|what does he want|why the soldiers)\b/.test(t)) {
    if (v.savant === 'scholar') {
      s = revealFact(s, 'orders');
      r.push(comms('falk', `falkOrders_${v.orders}`, vars(s)));
    } else r.push(comms('falk', v.savant === 'loyal' ? 'falkOrdersLoyal' : 'falkOrdersAgent', vars(s)));
    return s;
  }
  r.push(comms('falk', 'falkListens', vars(s)));
  return s;
}

export function steinerRespond(s: WorldState, t: string, r: Report[]): WorldState {
  s = setFlag(s, 'spokeSteiner');
  if (settled(s)) {
    r.push(comms('steiner', 'steinerAfter', vars(s)));
    return s;
  }
  if (THREAT.test(t)) return escalate(s, r);
  if (CLAIM.test(t)) return claim(s, r, 'steiner');
  if (JOINT.test(t)) return joint(s, r, 'steiner');
  if (SHARE.test(t)) return shareReadings(s, r, 'steiner');
  if (WARN.test(t)) return warn(s, r, 'steiner');
  r.push(comms('steiner', `steinerGreets_${c(s, 'escalated') ? 'deny' : orl(s).orders === 'observe' ? 'observe' : 'firm'}`, vars(s)));
  return s;
}

/** A line spoken openly to the Axiom and the dig team at once. */
function broadcast(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.replace(/^.*?\b(broadcast|to (both|all) (ships|parties)|on an open (frequency|channel|band)|for all to hear|all frequencies)\b[:,]?\s*/, '');
  r.push(say('comms', 'broadcastOpen'));
  return steinerRespond(s, t, r);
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
  if (/\b(fire|shoot|target|lock (weapons|phasers|beams|torpedoes)|phasers?|torpedo(es)?|blast)\b.{0,30}\b(archive|shards?|cavern|lattice)\b/.test(t)) {
    r.push(say('tactical', 'refuseArchive'));
    return s;
  }
  if (SEIZE.test(t)) return seize(s, r);
  if (TELL.test(t) && MAJOR_WORD.test(t)) {
    r.push(say('comms', 'relayAxiom'));
    return steinerRespond(s, t, r);
  }
  if (TELL.test(t) && SAVANT_WORD.test(t) && !PRENTICE_WORD.test(t)) {
    r.push(say('comms', 'relayAxiom'));
    return falkRespond(s, t, r);
  }
  if (TELL.test(t) && PRENTICE_WORD.test(t)) {
    r.push(say('comms', 'relayPrentice'));
    return prenticeRespond(s, t, r);
  }
  if (BEAM_TEAM.test(t)) return evacuate(s, r, true);
  if (TUNE.test(t)) return tune(s, r);
  if (EVAC.test(t)) return evacuate(s, r);
  if (HOLD_SAMPLE.test(t)) return holdSample(s, r);
  if (INSTRUMENTS.test(t)) return instruments(s, r);
  if (INTERCEPT.test(t) || (role === 'comms' && /\b(axiom|traffic|directorate)\b/.test(t))) return intercept(s, r);
  if (POWER.test(t) || (role === 'engineering' && /\bpower\b/.test(t))) return power(s, r);
  if (RECORD.test(t)) return record(s, r);
  if (SHARE.test(t)) return shareReadings(s, r, MAJOR_WORD.test(t) ? 'steiner' : 'falk');
  if (JOINT.test(t)) return joint(s, r, 'steiner');
  if (CLAIM.test(t)) return claim(s, r, 'steiner');
  if (STUDY.test(t) || (role === 'sensors' && /\b(archive|shards?|pulses?|lattice)\b/.test(t))) return study(s, r);
  if (HAIL.test(t) && MAJOR_WORD.test(t)) return steinerRespond(s, '', r);
  r.push(say('xo', 'orielUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase();
  const t = t0.replace(ROLE_PREFIX, '');
  const v = orl(s);
  const line = (who: Role, key: string) => {
    r.push(say(who, key, vars(s)));
    return s;
  };
  if (ORDERS_Q.test(t)) return line('comms', knows(s, 'orders') ? `ordersAre_${v.orders}` : 'ordersUnknown');
  if (TIME_Q.test(t)) return line('sensors', s.flags.e1 ? 'crestTime' : 'crestUnknown');
  if (WHAT_Q.test(t)) {
    if (finding(s)) return line('sensors', `findingIs_${v.nature}`);
    if (s.flags.e1 || s.flags.e2) return line('sensors', 'lean');
    if (s.flags.e3) return line('sensors', 'theirsOnly');
    return line('sensors', s.flags.studying ? 'studying' : 'nothingYet');
  }
  if (COUNSEL.test(t)) {
    if (s.flags.recorded && s.flags.crested && !s.flags.sharedRecord && !s.flags.jointAgreed) return line('xo', 'counselRecord');
    if (!finding(s)) return line('xo', s.flags.studying || s.flags.instrumentsPending ? 'counselWait' : 'counselEvidence');
    if (!s.flags.jointAgreed && !s.flags.sharedFinding) return line('xo', 'counselShare');
    if (!s.flags.jointAgreed) return line('xo', 'counselJoint');
    return line('xo', `counselAct_${v.nature}`);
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
  step(evidence);
  step(teamTick);
  step(powerTick);
  step(tuneTick);
  step(sampleTick);
  step(majorTick);
  step(crest);
  step(afterCrest);
  return { state: s, reports };
}

function housekeeping(s: WorldState, r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  if (s.flags.shotsFired || s.ships.cruiser.destroyed) {
    s = setFlag(s, 'firedOnAxiom');
    return end(s, 'endStandoff', r, 'standoff', 'tactical');
  }
  const v = orl(s);
  if (teamIn(s) && s.ships.kestrel.souls < v.team) {
    s = setCounter(s, 'teamIn', 0);
    s = setFlag(s, 'evacOrdered');
    s = setFlag(s, 'beamedTeam');
    s = setFlag(s, 'teamOut');
    if (s.turn <= v.crestAt) s = setFlag(s, 'teamOutInTime');
    if (!finding(s)) s = setFlag(s, 'evacPrecaution');
  }
  const h = s.ships.halcyon;
  if (h.weapons.state !== 'safe' && h.weapons.target === 'cruiser' && !s.flags.lockedOnAxiom) {
    s = setFlag(s, 'lockedOnAxiom');
    r.push(say('tactical', 'axiomSeesLock'));
    s = escalate(s, r);
  }
  const gone = !!s.flags.leftReach || !!s.flags.jumped || Math.abs(h.position.x) > 90000 || Math.abs(h.position.y) > 90000;
  if (gone) {
    s = setFlag(s, 'leftOriel');
    s = setCounter(s, 'seizedBy', SEIZED.left);
    return end(s, 'endSeized', r, null);
  }
  return s;
}

function evidence(s: WorldState, r: Report[]): WorldState {
  if (s.flags.studying && !s.flags.e1 && s.turn >= c(s, 'e1At')) {
    s = setFlag(s, 'e1');
    s = revealFact(s, 'rhythm');
    r.push(say('sensors', `rhythm_${orl(s).nature === 'library' ? 'answers' : 'own'}`, vars(s)));
    s = weigh(s, r);
  }
  if (s.flags.instrumentsPending && !s.flags.e2 && s.turn >= c(s, 'e2At')) {
    if (!teamIn(s)) s = setFlag(s, 'instrumentsPending', false);
    else {
      s = setFlag(s, 'e2');
      s = revealFact(s, 'source');
      r.push(say('sensors', `source_${orl(s).nature === 'failing' ? 'store' : 'outside'}`, vars(s)));
      s = weigh(s, r);
    }
  }
  if (s.flags.intercepting && !knows(s, 'orders') && s.turn >= c(s, 'interceptAt')) {
    s = revealFact(s, 'orders');
    r.push(say('comms', `intercept_${orl(s).orders}`));
  }
  return s;
}

function teamTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.evacOrdered || !teamIn(s) || s.turn < c(s, 'evacAt')) return s;
  s = setCounter(s, 'teamIn', 0);
  s = setFlag(s, 'teamOut');
  if (s.turn <= orl(s).crestAt) s = setFlag(s, 'teamOutInTime');
  r.push(comms('prentice', s.flags.beamedTeam ? 'teamBeamedUp' : 'teamOutNow', vars(s)));
  return s;
}

function powerTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.powerOrdered || s.flags.powered || s.turn < c(s, 'powerAt')) return s;
  const v = orl(s);
  s = setFlag(s, 'powered');
  r.push(say('engineering', 'powerOn'));
  if (v.nature === 'library') return shatter(s, SHATTER.power, r);
  if (v.nature === 'engine') return pulse(s, r, true);
  r.push(say('sensors', 'poweredSteady'));
  return s;
}

function tuneTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.tuning || s.flags.tuned || s.turn < c(s, 'tuneAt')) return s;
  s = setFlag(s, 'tuned');
  s = setFlag(s, 'dormant');
  r.push(comms('prentice', 'tuneDone', vars(s)), say('sensors', 'tunedQuiet'));
  return resolveWhole(s, r);
}

function sampleTick(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.turn !== v.sampleAt || s.flags.heldSample || s.flags.sampled || !teamIn(s) || s.flags.evacOrdered) return s;
  s = setFlag(s, 'sampled');
  r.push(comms('prentice', 'sampling', vars(s)));
  if (v.nature === 'engine') {
    r.push(say('sensors', 'sampleNothing'));
    return s;
  }
  return shatter(s, SHATTER.sample, r);
}

function majorTick(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.flags.jointAgreed) return s;
  const orders = c(s, 'escalated') ? 'deny' : v.orders;
  // Charges laid by a Major ordered (or provoked) to deny the find.
  if (c(s, 'chargesAt') && s.flags.chargesLaid && s.turn >= c(s, 'chargesAt')) {
    if (teamIn(s)) {
      s = setCounter(s, 'teamIn', 0);
      s = setFlag(s, 'teamWarnedOut');
    }
    return shatter(s, SHATTER.charges, r);
  }
  if (orders === 'deny' && !s.flags.chargesLaid && (s.turn >= v.moveAt || c(s, 'escalated') === 1) && s.turn < v.crestAt) {
    s = setFlag(s, 'chargesLaid');
    s = setCounter(s, 'chargesAt', s.turn + 2);
    r.push(say('tactical', 'chargesLaid', vars(s)));
    return s;
  }
  if (orders === 'secure' && s.turn === v.moveAt && !s.flags.stoodBack) {
    if (v.nature === 'engine' && s.flags.majorKnows) return s;
    s = setCounter(s, 'soldiersIn', 1);
    s = setFlag(s, 'soldiersCut');
    r.push(say('tactical', 'soldiersEnter', vars(s)));
    if (v.nature !== 'engine') return shatter(s, SHATTER.soldiers, r);
    r.push(say('sensors', 'soldiersCutNothing'));
    return s;
  }
  if (s.turn === v.moveAt && orders === 'secure' && s.flags.stoodBack) r.push(say('tactical', 'soldiersWait'));
  return s;
}

/** The engine discharges: anyone in the cavern is killed. */
function pulse(s: WorldState, r: Report[], early = false): WorldState {
  const v = orl(s);
  s = setFlag(s, 'pulsed');
  if (early) s = setFlag(s, 'pulsedEarly');
  const td = teamIn(s) ? v.team : 0;
  const sd = c(s, 'soldiersIn') === 1 ? v.soldiers : 0;
  r.push(say('sensors', early ? 'pulseEarly' : 'pulse'));
  if (td + sd > 0) {
    s = setCounter(s, 'teamDead', td);
    s = setCounter(s, 'soldiersDead', sd);
    if (td) s = patchShip(s, 'kestrel', (k) => ({ souls: Math.max(0, k.souls - td) }));
    if (sd) s = patchShip(s, 'cruiser', (k) => ({ souls: Math.max(0, k.souls - sd) }));
    return end(s, 'endPulse', r, 'pulseDeaths', 'medical');
  }
  s = setFlag(s, 'dormant');
  r.push(say('sensors', 'pulseClear'));
  return resolveWhole(s, r);
}

/** The archive came through whole: who has it now? */
function resolveWhole(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.flags.jointAgreed) return end(s, 'endJoint', r, 'jointEnd', 'steiner');
  const orders = c(s, 'escalated') ? 'deny' : v.orders;
  if (orders === 'deny') return shatter(s, SHATTER.charges, r);
  if (orders === 'secure') {
    s = setCounter(s, 'seizedBy', SEIZED.directorate);
    return end(s, 'endSeized', r, 'soldiersTakeIt', 'tactical');
  }
  return end(s, 'endWhole', r, 'wholeEnd', 'sensors');
}

function crest(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.turn === v.crestAt - 3) r.push(say('sensors', s.flags.e1 ? 'threeMinutes' : 'climbing', vars(s)));
  if (s.turn !== v.crestAt) return s;
  s = setFlag(s, 'crested');
  if (teamIn(s) && !finding(s)) s = setFlag(s, 'teamExposedBlind');
  if (v.nature === 'engine') return pulse(s, r);
  if (v.nature === 'library') {
    s = setFlag(s, 'dormant');
    r.push(say('sensors', 'librarySettles'));
    return resolveWhole(s, r);
  }
  // A dying library.
  if (s.flags.powered) {
    s = setFlag(s, 'dormant');
    r.push(say('sensors', 'failingKept'));
    return resolveWhole(s, r);
  }
  if (s.flags.recording && c(s, 'recordAt') <= v.crestAt - 1) {
    s = setFlag(s, 'recorded');
    r.push(say('sensors', 'failingRecorded'));
    if (s.flags.jointAgreed) return end(s, 'endMessage', r, 'messageEnd', 'steiner');
    return s;
  }
  r.push(say('sensors', 'failingDies'));
  return end(s, 'endSilent', r, null);
}

function afterCrest(s: WorldState, r: Report[]): WorldState {
  const v = orl(s);
  if (s.turn < v.crestAt + 1) return s;
  if (s.flags.recorded) {
    if (s.flags.sharedRecord || s.flags.jointAgreed) return end(s, 'endMessage', r, 'messageEnd', 'steiner');
    // Two minutes to decide what to do with the record before the ISA is taken to be keeping it.
    if (s.turn < v.crestAt + 3) return s;
    s = setCounter(s, 'seizedBy', SEIZED.record);
    s = setFlag(s, 'keptRecord');
    return end(s, 'endSeized', r, null);
  }
  return resolveWhole(s, r);
}
