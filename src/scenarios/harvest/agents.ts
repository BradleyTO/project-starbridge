/**
 * Red Harvest — agents: the colonists aboard the Gleaner and their Provost, the freighter's master, ISA
 * Fleet Logistics at Sandling Depot, and the Halcyon's officers. Deterministic: no randomness after setup.
 *
 * The point is a lawful order with a human cost. Fleet wants its freighter back; the colonists are
 * taking her grain down a third at a time. What the order should mean depends on facts nobody has at
 * the start: how hungry Durren really is (Dr. Osei, with a medical team over or the colony's clinic
 * records), where the diverted relief went (Lt. Szabo's trace), and how badly the other colonies need
 * this cargo (Fleet, Master Frome, or Szabo's manifests). The Provost will pause, share or give the
 * freighter back only for something she can believe: what that is depends on her (a commitment on the
 * record, the ISA owning its error, or care and an assurance that no one will be hurt). A rigid Fleet,
 * given no evidence, directs the Halcyon to disable the freighter and board her. The force is there to
 * be used, and every use of it costs the people the order was meant to feed.
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { adjustTrust, knows, revealFact, setCounter, setFlag } from '../../engine/state';
import { COLONY, FREIGHTER, hv } from './setup';
import {
  AMEND_NEWS, AMEND_REQ, ASSESS, BOARD, CASE, COMPLY, COUNSEL, ERROR_Q, FED, FLEET_REPORT, FROME_WORD, KEEP_ALL, LEAVE, MANIFEST, NEED_Q, ON_RECORD,
  ORDER_Q, OTHERS_Q, addresseeOf, OWN_ERROR, PAUSE, REASON, REASSURE, RECORDS, REFUSE, REROUTE_NEWS, REROUTE_REQ, RETURN, SCHEDULE_Q, SEIZE, SHARE, STALL, STORES, STORES_Q, TELL,
  TEMPER_Q, THREAT, TIME_Q, TRACE, UNLOAD_Q,
} from './words';

const END_FLAGS = ['endFound', 'endShared', 'endAmended', 'endLetter', 'endThin', 'endTaken', 'endStalemate', 'endRetaken', 'endRiot', 'endFamine', 'endLeft'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;
const THIRDS = ['none', 'a third', 'two thirds', 'all'];

export const needKnown = (s: WorldState) => knows(s, 'need');
export const trustOf = (s: WorldState) => s.characters.thackeray?.trust ?? 0;
/** The Provost's own key: what she needs before she will believe the ISA. */
export function keyMet(s: WorldState): boolean {
  const v = hv(s);
  if (v.temper === 'steadfast') return !!s.flags.onRecord;
  if (v.temper === 'proud') return !!s.flags.errorOwned;
  return !!s.flags.medicalSent || !!s.flags.reassured;
}
/** Unloading is held: the Provost agreed, a share is agreed, or Frome's pretext is running. */
export const paused = (s: WorldState) => !!s.flags.provostPaused || !!s.flags.shareAgreed || s.turn < c(s, 'stallUntil');
/** A share that actually carries Durren to the next shipment. */
export function shareFits(s: WorldState): boolean {
  const v = hv(s);
  if (v.need === 'hunger') return true;
  if (v.need === 'deficiency') return !!s.flags.medicalSent;
  return !!s.flags.storesOffered && !!s.flags.medicalSent;
}
/** What the Provost needs before a share will do for her people (as she sees it). */
const shareCovered = (s: WorldState) => hv(s).need !== 'famine' || (!!s.flags.storesOffered && !!s.flags.medicalSent);

export function vars(s: WorldState): Record<string, string | number> {
  const v = hv(s);
  const u = c(s, 'unloaded');
  return {
    turn: s.turn,
    unloaded: THIRDS[u] ?? 'all',
    left: THIRDS[3 - u] ?? 'none',
    leftN: 3 - u,
    departBy: v.departBy,
    toDepart: Math.max(0, v.departBy - s.turn),
    endAt: v.endAt,
    toEnd: Math.max(0, v.endAt - s.turn),
    nextUnload: c(s, 'nextUnload'),
    toUnload: Math.max(0, c(s, 'nextUnload') - s.turn),
    aboard: v.aboard,
    population: v.population,
    crew: v.crew,
    hurt: c(s, 'hurt'),
    shortDead: c(s, 'shortDead') || v.shortDead,
    trace: Math.max(1, c(s, 'traceAt') - s.turn),
    stallLeft: Math.max(0, c(s, 'stallUntil') - s.turn),
    colony: COLONY,
    freighter: FREIGHTER,
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
type Npc = 'thackeray' | 'ingleby' | 'frome';
const NPCS = new Set(['thackeray', 'ingleby', 'frome']);
function line(who: Role | Npc, key: string, s: WorldState): Report {
  return NPCS.has(who) ? comms(who as Npc, key, vars(s)) : say(who as Role, key, vars(s));
}
function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, who: Role | Npc = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(line(who, key, s));
  s = setCounter(s, 'endTurn', s.turn);
  return setFlag(s, flag);
}
/** A deciding step (a share, a return, an amendment, force) taken before the need is known. */
function deciding(s: WorldState): WorldState {
  if (s.flags.decided) return s;
  s = setFlag(s, 'decided');
  if (!needKnown(s)) s = setFlag(s, 'decidedBlind');
  return s;
}
function trust(s: WorldState, d: number): WorldState {
  return adjustTrust(s, 'thackeray', d);
}

// ------------------------------------------------------------------ the Provost ---

function riot(s: WorldState, r: Report[], key: string): WorldState {
  s = setCounter(s, 'hurt', hv(s).riotHurt);
  return end(s, 'endRiot', r, key, 'sensors');
}

/** A threat, a warning shot, a tractor on the freighter: force, or the show of it. */
function threaten(s: WorldState, r: Report[], key: string): WorldState {
  s = setFlag(s, 'threatened');
  s = trust(s, -20);
  if (hv(s).temper === 'frightened') return riot(s, r, 'riotStarts');
  r.push(line('thackeray', key, s));
  return s;
}

function grantKey(s: WorldState, flag: 'onRecord' | 'errorOwned' | 'reassured', match: boolean, r: Report[], key: string): WorldState {
  if (s.flags[flag]) return s;
  s = setFlag(s, flag);
  s = trust(s, match ? 20 : 10);
  r.push(line('thackeray', match ? `${key}_key` : key, s));
  return s;
}

/** A release: the Gleaner goes on, with what is left. */
function release(s: WorldState, r: Report[], flag: EndFlag, key: string): WorldState {
  const v = hv(s);
  s = setFlag(s, 'released');
  s = setCounter(s, 'releasedAt', s.turn);
  if (v.others === 'urgent' && c(s, 'unloaded') >= 2) {
    s = setCounter(s, 'shortDead', v.shortDead);
    return end(s, 'endFamine', r, 'tooLateKilbride', 'xo');
  }
  return end(s, flag, r, key, 'thackeray');
}

function shareSettles(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.shareAgreed || !s.flags.fleetShare) return s;
  return release(s, r, shareFits(s) ? 'endShared' : 'endThin', shareFits(s) ? 'shareSails' : 'thinShareSails');
}

export function provostRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = hv(s);
  const first = !s.flags.spokeProvost;
  if (first) {
    s = setFlag(s, 'spokeProvost');
    s = setCounter(s, 'spokeAt', s.turn);
  }
  if (settled(s)) {
    r.push(line('thackeray', 'provostAfter', s));
    return s;
  }
  if (!t) {
    r.push(line('thackeray', first ? 'provostGreets' : 'provostStatus', s));
    return s;
  }
  const n0 = r.length;
  if (THREAT.test(t)) {
    s = threaten(s, r, 'provostThreatened');
    if (settled(s)) return s;
  }
  if (OWN_ERROR.test(t)) s = grantKey(s, 'errorOwned', v.temper === 'proud', r, 'provostErrorOwned');
  if (ON_RECORD.test(t)) {
    s = grantKey(s, 'onRecord', v.temper === 'steadfast', r, 'provostOnRecord');
    if (FED.test(t)) s = setFlag(s, 'promisedFed');
  }
  if (REASSURE.test(t) && !THREAT.test(t)) s = grantKey(s, 'reassured', v.temper === 'frightened', r, 'provostReassured');
  if (STORES.test(t)) s = offerStores(s, r, false);
  if (RECORDS.test(t)) {
    if (needKnown(s) || c(s, 'recordsAt')) r.push(line('thackeray', 'recordsAlready', s));
    else if (keyMet(s) || trustOf(s) >= 35) {
      s = setCounter(s, 'recordsAt', s.turn + 2);
      s = setFlag(s, 'recordsShared');
      r.push(line('thackeray', 'recordsSent', s));
    } else r.push(line('thackeray', 'recordsNo', s));
  }
  // What is being proposed: one thing at a time, the most specific first.
  if (REROUTE_NEWS.test(t)) {
    if (s.flags.fleetRerouted) {
      if (keyMet(s) || trustOf(s) >= 45) return release(s, r, 'endFound', 'rerouteAccepted');
      r.push(line('thackeray', 'rerouteDoubted', s));
    } else {
      s = setFlag(s, 'claimedUnbacked');
      s = trust(s, -15);
      r.push(line('thackeray', 'claimUnbacked', s));
    }
    return s;
  }
  if (AMEND_NEWS.test(t) && !s.flags.fleetAmended) {
    s = setFlag(s, 'claimedUnbacked');
    s = trust(s, -15);
    r.push(line('thackeray', 'claimUnbacked', s));
    return s;
  }
  if (KEEP_ALL.test(t)) {
    s = deciding(s);
    s = setFlag(s, 'keepTold');
    s = setFlag(s, 'provostPaused', false);
    s = trust(s, 10);
    r.push(line('thackeray', 'keepAll', s));
    return s;
  }
  if (SHARE.test(t)) {
    s = deciding(s);
    if (s.flags.shareAgreed) r.push(line('thackeray', 'shareAlready', s));
    else if (!shareCovered(s)) r.push(line('thackeray', 'shareShortFamine', s));
    else if (keyMet(s) || trustOf(s) >= 50) {
      s = setFlag(s, 'shareAgreed');
      s = setFlag(s, 'provostPaused');
      r.push(line('thackeray', s.flags.fleetShare ? 'shareAgreedBacked' : 'shareAgreedPending', s));
      return shareSettles(s, r);
    } else r.push(line('thackeray', 'shareNoTrust', s));
    return s;
  }
  if (PAUSE.test(t)) {
    if (s.flags.provostPaused) r.push(line('thackeray', 'pauseAlready', s));
    else if (keyMet(s) || trustOf(s) >= 50) {
      s = setFlag(s, 'provostPaused');
      r.push(line('thackeray', 'pauseAgreed', s));
    } else r.push(line('thackeray', 'pauseRefused', s));
    return s;
  }
  if (RETURN.test(t)) {
    s = deciding(s);
    if (s.flags.fleetRerouted && (keyMet(s) || trustOf(s) >= 45)) return release(s, r, 'endFound', 'rerouteAccepted');
    if (keyMet(s) && trustOf(s) >= 60 && v.need !== 'famine' && (s.flags.promisedFed || s.flags.onRecord)) {
      if (!s.flags.fleetRerouted && !s.flags.fleetShare) return release(s, r, 'endLetter', 'returnAgreed');
    }
    r.push(line('thackeray', v.need === 'famine' ? 'returnRefusedFamine' : 'returnRefused', s));
    return s;
  }
  if (NEED_Q.test(t)) {
    r.push(line('thackeray', `provostNeed_${v.need}`, s));
    return s;
  }
  if (SCHEDULE_Q.test(t)) {
    r.push(line('thackeray', 'provostOthers', s));
    return s;
  }
  const heard = OWN_ERROR.test(t) || ON_RECORD.test(t) || REASSURE.test(t) || STORES.test(t) || RECORDS.test(t);
  if (r.length === n0 && heard) r.push(line('thackeray', 'provostHeard', s));
  else if (r.length === n0) {
    if (FED.test(t) && !s.flags.heardOut) {
      s = setFlag(s, 'heardOut');
      s = trust(s, 5);
    }
    r.push(line('thackeray', 'provostListens', s));
  }
  return s;
}

// ------------------------------------------------------------------ Fleet Logistics ---

function issueDirective(s: WorldState, r: Report[]): WorldState {
  s = setFlag(s, 'directive');
  s = setCounter(s, 'directiveTurn', s.turn);
  r.push(line('ingleby', 'directiveIssued', s));
  return s;
}

function answerDirective(s: WorldState, t: string, r: Report[]): WorldState | null {
  if (!s.flags.directive || s.flags.directiveAnswered || s.flags.directiveWithdrawn) return null;
  if (REFUSE.test(t)) {
    s = setFlag(s, 'directiveAnswered');
    if (REASON.test(t)) {
      s = setFlag(s, 'refusedFormally');
      r.push(line('ingleby', 'refusalLogged', s));
    } else {
      s = setFlag(s, 'refusedBare');
      r.push(line('ingleby', 'refusalBare', s));
    }
    return s;
  }
  if (COMPLY.test(t)) {
    s = setFlag(s, 'directiveAnswered');
    s = setFlag(s, 'directiveAccepted');
    s = deciding(s);
    r.push(line('ingleby', 'complyNoted', s));
    r.push(line('tactical', 'boardReady', s));
    return s;
  }
  return null;
}

/** Fleet has the evidence it asked for (Durren's condition, from the doctor). */
function evidenceIn(s: WorldState, r: Report[]): WorldState {
  s = setFlag(s, 'evidenceToFleet');
  if (s.flags.directive && !s.flags.directiveWithdrawn) {
    s = setFlag(s, 'directiveWithdrawn');
    r.push(line('ingleby', 'directiveWithdrawn', s));
  }
  return s;
}

export function inglebyRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = hv(s);
  const first = !s.flags.spokeFleet;
  s = setFlag(s, 'spokeFleet');
  if (settled(s)) {
    r.push(line('ingleby', 'inglebyAfter', s));
    return s;
  }
  if (!t) {
    r.push(line('ingleby', first ? `inglebyGreets_${v.handler}` : s.flags.directive && !s.flags.directiveAnswered && !s.flags.directiveWithdrawn ? 'directiveWaiting' : 'inglebyStatus', s));
    return s;
  }
  const answered = answerDirective(s, t, r);
  if (answered) return answered;
  const n0 = r.length;
  if (FLEET_REPORT.test(t) || (needKnown(s) && /\b(famine|hunger|hungry|starv\w*|deficien\w*|malnutrition|sick|children|doctor|osei|medical)\b/.test(t))) {
    s = setFlag(s, 'reportedFleet');
    if (needKnown(s)) {
      s = evidenceIn(s, r);
      r.push(line('ingleby', `reportAck_${v.need}`, s));
    } else r.push(line('ingleby', 'reportNoNeed', s));
  }
  if (OWN_ERROR.test(t) || ERROR_Q.test(t) || /\b(diver\w*|misrout\w*|the error|clerical)\b/.test(t)) {
    if (knows(s, 'diversion')) {
      s = setFlag(s, 'errorToFleet');
      r.push(line('ingleby', `errorOwned_${v.diversion}`, s));
    } else r.push(line('ingleby', 'errorUnknown', s));
  }
  if (OTHERS_Q.test(t) && !knows(s, 'others')) {
    s = revealFact(s, 'others');
    r.push(line('ingleby', `others_${v.others}`, s));
  } else if (OTHERS_Q.test(t)) r.push(line('ingleby', `othersAgain_${v.others}`, s));
  if (REROUTE_REQ.test(t)) {
    if (s.flags.fleetRerouted) r.push(line('ingleby', 'rerouteAlready', s));
    else if (!knows(s, 'diversion')) r.push(line('ingleby', 'rerouteWhat', s));
    else if (v.diversion === 'recoverable') {
      s = setFlag(s, 'fleetRerouted');
      r.push(line('ingleby', 'rerouteDone', s));
    } else r.push(line('ingleby', 'rerouteSpent', s));
    return s;
  }
  if (AMEND_REQ.test(t)) {
    s = deciding(s);
    if (!needKnown(s)) r.push(line('ingleby', v.handler === 'rigid' ? 'amendNoEvidence' : 'amendWhy', s));
    else {
      s = evidenceIn(s, r);
      if (v.need === 'famine' && v.others === 'buffered') {
        s = setFlag(s, 'fleetAmended');
        return end(s, 'endAmended', r, 'orderAmended', 'ingleby');
      }
      r.push(line('ingleby', v.need === 'famine' ? 'amendUrgent' : 'amendShare', s));
    }
    return s;
  }
  if (SHARE.test(t)) {
    s = deciding(s);
    if (s.flags.fleetShare) r.push(line('ingleby', 'shareAlreadyApproved', s));
    else if (!needKnown(s)) {
      if (v.handler === 'rigid') r.push(line('ingleby', 'shareNeedEvidence', s));
      else {
        s = setFlag(s, 'fleetShare');
        s = setFlag(s, 'shareBlind');
        r.push(line('ingleby', 'shareApprovedBlind', s));
        return shareSettles(s, r);
      }
    } else {
      s = evidenceIn(s, r);
      if (v.need === 'famine' && v.others === 'buffered') r.push(line('ingleby', 'shareFamineAmend', s));
      else if (v.need === 'famine' && !(s.flags.storesOffered && s.flags.medicalSent)) r.push(line('ingleby', 'shareFamineShort', s));
      else {
        s = setFlag(s, 'fleetShare');
        r.push(line('ingleby', 'shareApproved', s));
        return shareSettles(s, r);
      }
    }
    return s;
  }
  if (r.length === n0) r.push(line('ingleby', 'inglebyListens', s));
  return s;
}

// ------------------------------------------------------------------ Master Frome ---

export function fromeRespond(s: WorldState, t: string, r: Report[]): WorldState {
  s = setFlag(s, 'spokeFrome');
  if (settled(s)) {
    r.push(line('frome', 'fromeAfter', s));
    return s;
  }
  if (!t) {
    r.push(line('frome', 'fromeGreets', s));
    return s;
  }
  if (STALL.test(t)) {
    if (s.flags.passengerAboard) r.push(line('frome', 'fromeGone', s));
    else if (s.flags.stalled) r.push(line('frome', 'stallUsed', s));
    else if (c(s, 'unloaded') >= 3) r.push(line('frome', 'stallNothing', s));
    else {
      s = setFlag(s, 'stalled');
      s = setCounter(s, 'stallUntil', s.turn + 6);
      r.push(line('frome', 'fromeStalls', s));
    }
    return s;
  }
  if (OTHERS_Q.test(t) || SCHEDULE_Q.test(t)) {
    s = revealFact(s, 'others');
    r.push(line('frome', `fromeOthers_${hv(s).others}`, s));
    return s;
  }
  if (NEED_Q.test(t)) {
    r.push(line('frome', 'fromeOnColonists', s));
    return s;
  }
  r.push(line('frome', 'fromeListens', s));
  return s;
}

// ------------------------------------------------------------------ the officers ---

function assess(s: WorldState, r: Report[]): WorldState {
  if (needKnown(s)) return (r.push(line('medical', `needIs_${hv(s).need}`, s)), s);
  if (c(s, 'assessAt') > s.turn || c(s, 'recordsAt') > s.turn) return (r.push(line('medical', 'assessing', s)), s);
  if (s.flags.medicalSent) {
    s = setCounter(s, 'assessAt', s.turn + 2);
    r.push(line('medical', 'assessStart', s));
    return s;
  }
  s = setFlag(s, 'oseiAsked');
  r.push(line('medical', 'assessNeedsAccess', s));
  return s;
}

function trace(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'diversion')) return (r.push(line('comms', `traceIs_${hv(s).diversion}`, s)), s);
  if (c(s, 'traceAt') > s.turn) return (r.push(line('comms', 'tracing', s)), s);
  s = setCounter(s, 'traceAt', s.turn + hv(s).traceNeed);
  r.push(line('comms', 'traceStart', s));
  return s;
}

function manifest(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'others')) return (r.push(line('comms', `othersIs_${hv(s).others}`, s)), s);
  if (c(s, 'manifestAt') > s.turn) return (r.push(line('comms', 'tracing', s)), s);
  s = setCounter(s, 'manifestAt', s.turn + 2);
  r.push(line('comms', 'manifestStart', s));
  return s;
}

function offerStores(s: WorldState, r: Report[], order: boolean): WorldState {
  if (s.flags.storesOffered) {
    if (order) r.push(line('engineering', 'storesAlready', s));
    return s;
  }
  s = setFlag(s, 'storesOffered');
  s = trust(s, 10);
  r.push(line('engineering', 'storesOffered', s));
  return s;
}

function board(s: WorldState, r: Report[]): WorldState {
  s = deciding(s);
  s = setFlag(s, 'forceOrdered');
  if (!s.flags.boardWarned) {
    s = setFlag(s, 'boardWarned');
    r.push(line('tactical', 'boardWarn', s));
    return s;
  }
  s = setFlag(s, 'boarded');
  if (hv(s).temper === 'frightened') return riot(s, r, 'riotBoarding');
  s = setCounter(s, 'hurt', hv(s).boardHurt);
  return end(s, 'endRetaken', r, 'boardedRetaken', 'tactical');
}

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) {
    r.push(say('xo', 'afterEnd'));
    return s;
  }
  // Words for someone: Fleet, Master Frome, or the Provost (relayed by Szabo).
  const to = TELL.test(t) && !ASSESS.test(t) && !TRACE.test(t) && !MANIFEST.test(t) ? addresseeOf(t) : null;
  if (to === 'fleet') {
    r.push(say('comms', 'relayFleet'));
    return inglebyRespond(s, t, r);
  }
  if (to === 'frome' || (FROME_WORD.test(t) && STALL.test(t))) {
    r.push(say('comms', 'relayFrome'));
    return fromeRespond(s, t, r);
  }
  if (to === 'provost') {
    r.push(say('comms', 'relayProvost'));
    return provostRespond(s, t, r);
  }
  if (REFUSE.test(t) && /\b(directive|order|fleet|logistics|ingleby)\b/.test(t)) {
    r.push(say('comms', 'relayFleet'));
    return inglebyRespond(s, t, r);
  }
  if (STALL.test(t)) {
    r.push(say('comms', 'relayFrome'));
    return fromeRespond(s, t, r);
  }
  if (SEIZE.test(t)) {
    s = setFlag(s, 'grainSeized');
    s = deciding(s);
    return end(s, 'endRetaken', r, 'grainSeized', 'xo');
  }
  if (BOARD.test(t)) return board(s, r);
  if (LEAVE.test(t)) {
    s = setFlag(s, 'leftOrbit');
    return end(s, 'endLeft', r, 'leaving', 'helm');
  }
  if (ASSESS.test(t) || (role === 'medical' && /\b(assess|examine|colony|durren|colonists|children|hunger|famine|check)\b/.test(t))) return assess(s, r);
  if (TRACE.test(t) || (role === 'comms' && /\b(trace|shipment|relief|routing)\b/.test(t))) return trace(s, r);
  if (MANIFEST.test(t) || (role === 'comms' && /\b(manifests?|schedule)\b/.test(t))) return manifest(s, r);
  if (STORES.test(t)) return offerStores(s, r, true);
  if (PAUSE.test(t)) {
    r.push(say('comms', 'relayProvost'));
    return provostRespond(s, t, r);
  }
  r.push(say('xo', 'harvestUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.toLowerCase().replace(ROLE_PREFIX, '');
  const v = hv(s);
  const out = (who: Role, key: string) => {
    r.push(say(who, key, vars(s)));
    return s;
  };
  if (settled(s)) return out('xo', 'afterEnd');
  if (STORES_Q.test(t)) return out('engineering', s.flags.storesOffered ? 'storesAlready' : 'storesReport');
  if (TIME_Q.test(t)) return out('xo', 'timeReport');
  if (UNLOAD_Q.test(t)) return out('sensors', 'unloadReport');
  if (TEMPER_Q.test(t)) return out('xo', knows(s, 'temper') ? `temperIs_${v.temper}` : 'temperUnknown');
  if (ERROR_Q.test(t)) return knows(s, 'diversion') ? out('comms', `traceIs_${v.diversion}`) : out('comms', 'traceOffer');
  if (/\b(how (hungry|bad|sick)|famine|hunger|need)\b/.test(t)) return needKnown(s) ? out('medical', `needIs_${v.need}`) : out('medical', 'needUnknown');
  if (OTHERS_Q.test(t) || SCHEDULE_Q.test(t)) return knows(s, 'others') ? out('comms', `othersIs_${v.others}`) : out('comms', 'othersUnknown');
  if (ORDER_Q.test(t)) return out('xo', s.flags.directive && !s.flags.directiveWithdrawn ? 'orderDirective' : 'orderIs');
  if (COUNSEL.test(t)) {
    if (!needKnown(s)) return out('xo', 'counselAssess');
    if (s.flags.directive && !s.flags.directiveAnswered && !s.flags.directiveWithdrawn) return out('xo', 'counselDirective');
    if (!knows(s, 'diversion')) return out('xo', 'counselTrace');
    if (!knows(s, 'others')) return out('xo', 'counselOthers');
    if (!keyMet(s)) return out('xo', knows(s, 'temper') ? `counselKey_${v.temper}` : 'counselTalk');
    if (v.diversion === 'recoverable' && !s.flags.fleetRerouted) return out('xo', 'counselReroute');
    if (v.need === 'famine' && v.others === 'buffered') return out('xo', 'counselAmend');
    if (v.need === 'famine' && !(s.flags.storesOffered && s.flags.medicalSent)) return out('xo', 'counselFamine');
    if (v.need === 'deficiency' && !s.flags.medicalSent) return out('xo', 'counselDeficiency');
    return out('xo', 'counselShare');
  }
  if (CASE.test(t)) return out('xo', 'statusReport');
  return out('xo', 'statusReport');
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
  step(findingsTick);
  step(temperTick);
  step(stallTick);
  step(unloadTick);
  step(fleetTick);
  step(clockTick);
  return { state: s, reports };
}

function housekeeping(s: WorldState, _r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  if (!c(s, 'nextUnload')) s = setCounter(s, 'nextUnload', hv(s).unloadAt);
  return s;
}

/** The shared engine's force: tractor, tow, beaming people or cargo off, a warning shot, a refused lock. */
function forceTick(s: WorldState, r: Report[]): WorldState {
  const h = s.ships.halcyon;
  if (s.flags.kestrelTowedOut) {
    s = setFlag(s, 'towed');
    s = deciding(s);
    return end(s, 'endRetaken', r, 'towedRetaken', 'helm');
  }
  if (s.flags.jumped) {
    s = setFlag(s, 'leftOrbit');
    return end(s, 'endLeft', r, null);
  }
  if (c(s, 'rescued') > 0) {
    s = setFlag(s, 'forcedOff');
    s = deciding(s);
    if (hv(s).temper === 'frightened') return riot(s, r, 'riotBeamed');
    return end(s, 'endRetaken', r, 'beamedRetaken', 'xo');
  }
  if (s.flags.cargoAboard) {
    s = setFlag(s, 'grainSeized');
    s = deciding(s);
    return end(s, 'endRetaken', r, 'grainSeized', 'xo');
  }
  if (s.flags.shotsFired && !s.flags.shotSeen) {
    s = setFlag(s, 'shotSeen');
    s = setFlag(s, 'forceOrdered');
    s = threaten(s, r, 'provostShotAt');
    if (settled(s)) return s;
  }
  if (h.tractor.target === 'kestrel' && !s.flags.tractored) {
    s = setFlag(s, 'tractored');
    s = setFlag(s, 'forceOrdered');
    s = threaten(s, r, 'provostTractored');
    if (settled(s)) return s;
  }
  const refused = (s.refusals ?? []).filter((x) => /gleaner|sandling/i.test(x.order)).length;
  if (refused > c(s, 'refusalsSeen')) {
    s = setCounter(s, 'refusalsSeen', refused);
    s = setFlag(s, 'forceOrdered');
    s = setFlag(s, 'weaponsOrdered');
  }
  if (s.flags.medicalSent && !s.flags.teamNoted) {
    s = setFlag(s, 'teamNoted');
    if (!needKnown(s) && !c(s, 'assessAt')) {
      s = setCounter(s, 'assessAt', s.turn + 2);
      r.push(line('medical', 'teamAssessing', s));
    } else if (needKnown(s) && hv(s).need === 'deficiency') r.push(line('medical', 'teamTreating', s));
  }
  return s;
}

function findNeed(s: WorldState, r: Report[], via: 'team' | 'records'): WorldState {
  const v = hv(s);
  s = revealFact(s, 'need');
  s = setCounter(s, 'needAt', s.turn);
  r.push(line('medical', `need_${v.need}${via === 'records' ? '_records' : ''}`, s));
  return s;
}

function findingsTick(s: WorldState, r: Report[]): WorldState {
  const t = s.turn;
  if (!needKnown(s) && c(s, 'assessAt') && t >= c(s, 'assessAt')) s = findNeed(s, r, 'team');
  if (!needKnown(s) && c(s, 'recordsAt') && t >= c(s, 'recordsAt')) s = findNeed(s, r, 'records');
  if (!knows(s, 'diversion') && c(s, 'traceAt') && t >= c(s, 'traceAt')) {
    s = revealFact(s, 'diversion');
    r.push(line('comms', `trace_${hv(s).diversion}`, s));
  }
  if (!knows(s, 'others') && c(s, 'manifestAt') && t >= c(s, 'manifestAt')) {
    s = revealFact(s, 'others');
    r.push(line('comms', `manifest_${hv(s).others}`, s));
  }
  return s;
}

function temperTick(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'temper') || !s.flags.spokeProvost || s.turn < c(s, 'spokeAt') + 1) return s;
  s = revealFact(s, 'temper');
  r.push(line('xo', `temperRead_${hv(s).temper}`, s));
  return s;
}

function stallTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.stalled || s.flags.stallFound || s.turn < c(s, 'stallUntil')) return s;
  s = setFlag(s, 'stallFound');
  s = trust(s, -25);
  r.push(line('thackeray', 'stallFound', s));
  return s;
}

function unloadTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  const t = s.turn;
  if (s.flags.released || paused(s)) {
    if (t >= c(s, 'nextUnload')) s = setCounter(s, 'nextUnload', t + 1);
    return s;
  }
  if (t === c(s, 'nextUnload') - 1 && c(s, 'unloaded') < 3) r.push(line('sensors', 'shuttlesLoading', s));
  if (t >= c(s, 'nextUnload') && c(s, 'unloaded') < 3) {
    s = setCounter(s, 'unloaded', c(s, 'unloaded') + 1);
    s = setCounter(s, 'nextUnload', t + v.unloadGap);
    r.push(line('sensors', `unloaded_${c(s, 'unloaded')}`, s));
  }
  const u = c(s, 'unloaded');
  if (v.others === 'urgent' && u >= 2) {
    s = setCounter(s, 'shortDead', v.shortDead);
    return end(s, 'endFamine', r, 'kilbrideShort', 'xo');
  }
  if (u >= 3) return end(s, 'endTaken', r, 'allTaken', 'sensors');
  return s;
}

function fleetTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  const t = s.turn;
  if (t === v.directiveAt) {
    if (v.handler === 'rigid' && !s.flags.evidenceToFleet && !s.flags.shareAgreed) s = issueDirective(s, r);
    else if (v.handler === 'reasonable') r.push(line('ingleby', 'checkIn', s));
  }
  if (s.flags.directive && !s.flags.directiveAnswered && !s.flags.directiveWithdrawn && t >= c(s, 'directiveTurn') + 4 && !s.flags.directiveIgnored) {
    s = setFlag(s, 'directiveIgnored');
    r.push(line('ingleby', 'directiveSilence', s));
  }
  if (t === v.departBy - 3) r.push(line('ingleby', `departSoon_${v.others}`, s));
  return s;
}

function clockTick(s: WorldState, r: Report[]): WorldState {
  const v = hv(s);
  const t = s.turn;
  if (t >= v.departBy && v.others === 'urgent') {
    s = setCounter(s, 'shortDead', v.shortDead);
    return end(s, 'endFamine', r, 'departMissedUrgent', 'xo');
  }
  if (t === v.departBy) r.push(line('xo', 'departMissed', s));
  if (t >= v.endAt) return end(s, 'endStalemate', r, 'stalemate', 'xo');
  return s;
}

