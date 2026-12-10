/**
 * The Exchange at Neutral Point — agents: Legate Vossberg aboard the Plainchant, Stationmaster Duquesne,
 * Commander Whitcombe of ISA Fleet Intelligence, and the Halcyon's officers. Deterministic: no randomness
 * after setup.
 *
 * Both sides brought a trick to the exchange. The Directorate's (a stranger in one of our people's names,
 * an armed detail in a sealed bay, or listening implants in our people) can be read from the courier's
 * traffic by Lt. Szabo, seen by Lt. Varga's close scan, or found by Dr. Osei's eyes. The ISA's own
 * (Whitcombe's tracer, sedative or kept-back flight recorder) is found by Lt. Cmdr. Rask's search, the
 * doctor's examination, Szabo's check of the terms, or by pressing Whitcombe himself. The captain's hand is
 * what is known; the bluff is making the other side fold without showing it, after folding your own card.
 * The Legate (proud, pragmatic or wary) decides what moves her: a named trick moves anyone; a claim of
 * knowledge with nothing behind it moves only a wary Legate, makes a pragmatic one ask you to name it, and
 * insults a proud one. At the handover the Directorate checks what it is given, and its trick runs unless
 * it was stood down, caught at the hall, or made pointless.
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { adjustTrust, knows, revealFact, setCounter, setFlag } from '../../engine/state';
import { ABBOTT_SHORT, ALBRECHT_SHORT, COURIER, LEGATE_SHORT, DUQUESNE_SHORT, STATION, VARNUM_SHORT, WHITCOMBE_SHORT, nv, touchedShort } from './setup';
import {
  ADMIT, APPEAL, ARM_SCAN, ASSURE, BEAM_EX, CASE, COUNSEL, CROSS_Q, DECODE, DEFLECT, DELAY, EXAM, GENERIC, INSPECT, INVITE, LEAVE, LEGATE_Q, LOG, MANIFEST, MASTER_Q, MUTUAL,
  PRESS, PUBLIC, QUIET, SAY_IMPLANT, SAY_SNATCH, SAY_SWITCH, SEAL, SEARCH, SECURITY, SOURCE, STORM, TELL, THREAT, UNDO_ANY, UNDO_SEDATIVE, UNDO_TRACER, UNDO_WITHHELD, VERIFY_AUTH,
  VERIFY_CROSS, VISIT, WHAT_DONE, WHIT_Q, WHIT_WORD, WHO_Q, addresseeOf, leadingName,
} from './words';

const END_FLAGS = ['endClean', 'endQuiet', 'endClimb', 'endBad', 'endAdjourned', 'endCells', 'endSeized', 'endShooting', 'endLeft'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;

/** The ISA's own trick is still in play (not yet put right). */
export const oursActive = (s: WorldState) => !s.flags.oursDown;
/** The Directorate's trick is still in play. */
export const theirsActive = (s: WorldState) => !s.flags.theirsDown;
export const trustOf = (s: WorldState) => s.characters.vossberg?.trust ?? 0;
export const handoverTurn = (s: WorldState) => c(s, 'handoverAt') || nv(s).handoverAt;

export function vars(s: WorldState): Record<string, string | number> {
  const v = nv(s);
  const h = handoverTurn(s);
  return {
    turn: s.turn,
    handover: h,
    toHandover: Math.max(0, h - s.turn),
    endAt: v.endAt,
    toEnd: Math.max(0, v.endAt - s.turn),
    touched: touchedShort(v.touched),
    other: v.touched === 'abbott' ? VARNUM_SHORT : ABBOTT_SHORT,
    detail: v.detail,
    souls: v.stationSouls,
    hurt: c(s, 'hurt') || v.shootHurt,
    decode: Math.max(1, c(s, 'decodeAt') - s.turn),
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
type Npc = 'vossberg' | 'duquesne' | 'whitcombe';
const NPCS = new Set(['vossberg', 'duquesne', 'whitcombe']);
function line(who: Role | Npc, key: string, s: WorldState): Report {
  return NPCS.has(who) ? comms(who as Npc, key, vars(s)) : say(who as Role, key, vars(s));
}
function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, who: Role | Npc = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(line(who, key, s));
  s = setCounter(s, 'endTurn', s.turn);
  return setFlag(s, flag);
}
function trust(s: WorldState, d: number): WorldState {
  return adjustTrust(s, 'vossberg', d);
}
const cells = (s: WorldState, r: Report[], key: string, who: Role | Npc = 'vossberg') => end(s, 'endCells', r, key, who);

/** A good resolution of the Directorate's side: clean, unless the ISA's own trick still went through. */
function resolved(s: WorldState, r: Report[], flag: 'endClean' | 'endQuiet' | 'endClimb', key: string, who: Role | Npc = 'xo'): WorldState {
  if (oursActive(s)) {
    s = setFlag(s, 'oursThrough');
    if (key) r.push(line(who, key, s));
    return end(s, 'endBad', r, 'oursWentThrough', 'xo');
  }
  return end(s, flag, r, key, who);
}

// ------------------------------------------------------------------ the ISA's own trick ---

/** Put Whitcombe's trick right. `kind` is what the captain named; null means "whatever he did". */
function standDownOurs(s: WorldState, r: Report[], kind: 'tracer' | 'sedative' | 'withheld' | null): WorldState {
  const v = nv(s);
  if (!oursActive(s) || s.flags.cureStarted) return (r.push(line('xo', 'oursAlreadyDown', s)), s);
  if (kind === null && !knows(s, 'isaTrick')) return (r.push(line('xo', 'undoWhat', s)), s);
  const k = kind ?? v.isa;
  if (k !== v.isa) {
    const who: Role = k === 'tracer' ? 'tactical' : k === 'sedative' ? 'medical' : 'comms';
    if (k === 'tracer') s = setFlag(s, 'searched');
    if (k === 'sedative') s = setFlag(s, 'examined');
    if (k === 'withheld') s = setFlag(s, 'manifestRead');
    r.push(line(who, `noSuch_${k}`, s));
    return s;
  }
  s = revealFact(s, 'isaTrick');
  if (v.approval === 'fleet') s = setFlag(s, 'overrodeFleet');
  if (k === 'sedative') {
    s = setFlag(s, 'cureStarted');
    s = setCounter(s, 'cureAt', s.turn + 2);
    r.push(line('medical', 'cureStart', s));
  } else {
    s = setFlag(s, 'oursDown');
    r.push(line(k === 'tracer' ? 'tactical' : 'comms', `undone_${k}`, s));
  }
  r.push(line('whitcombe', `whitProtest_${v.approval}`, s));
  return s;
}

// ------------------------------------------------------------------ the Legate ---

function standDownTheirs(s: WorldState, r: Report[], how: 'leverage' | 'bluff' | 'goodFaith' | 'tipped'): WorldState {
  const v = nv(s);
  s = setFlag(s, 'theirsDown');
  s = setFlag(s, `theirsBy_${how}`);
  if (how !== 'tipped') r.push(line('vossberg', `standDown_${v.dir}`, s));
  return s;
}

function climbDown(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  s = setFlag(s, 'climbDown');
  s = setFlag(s, 'admittedOurs');
  s = setFlag(s, 'theirsDown');
  r.push(line('vossberg', `climb_${v.dir}`, s));
  if (oursActive(s) || s.flags.cureStarted) {
    s = revealFact(s, 'isaTrick');
    s = setFlag(s, 'oursDown');
    if (v.approval === 'fleet') s = setFlag(s, 'overrodeFleet');
    r.push(line(v.isa === 'tracer' ? 'tactical' : v.isa === 'sedative' ? 'medical' : 'comms', `climbOurs_${v.isa}`, s));
  }
  return s;
}

function tryMutual(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  if (!theirsActive(s)) return (r.push(line('vossberg', 'nothingLeft', s)), s);
  if (!knows(s, 'isaTrick') && !s.flags.oursDown) {
    s = setFlag(s, 'askedOurs');
    r.push(line('vossberg', 'whatIsYours', s));
    return s;
  }
  if (v.legate === 'proud' && !knows(s, 'dirTrick') && !(v.kin === 'nephew' && trustOf(s) >= 50)) {
    s = trust(s, -5);
    r.push(line('vossberg', 'proudNothing', s));
    return s;
  }
  return climbDown(s, r);
}

function wrongGuess(s: WorldState, r: Report[]): WorldState {
  s = setCounter(s, 'wrongGuesses', c(s, 'wrongGuesses') + 1);
  s = setFlag(s, 'guessedWrong');
  s = trust(s, -10);
  if (nv(s).legate === 'proud' && c(s, 'wrongGuesses') >= 2) return cells(s, r, 'proudWalks');
  r.push(line('vossberg', 'wrongGuess', s));
  return s;
}

/** The captain names a trick. */
function named(s: WorldState, t: string, r: Report[]): WorldState | null {
  const v = nv(s);
  const hit = SAY_SWITCH.test(t) ? 'switch' : SAY_SNATCH.test(t) ? 'snatch' : SAY_IMPLANT.test(t) ? 'implant' : null;
  if (!hit) return null;
  if (!theirsActive(s)) return (r.push(line('vossberg', 'nothingLeft', s)), s);
  if (hit !== v.dir) return wrongGuess(s, r);
  if (!knows(s, 'dirTrick')) s = setFlag(s, 'luckyGuess');
  s = revealFact(s, 'dirTrick');
  if (SOURCE.test(t)) {
    s = setFlag(s, 'sourceShown');
    if (v.legate === 'proud') return cells(s, r, 'readMyMail');
    r.push(line('vossberg', 'codesChanged', s));
    s = setFlag(s, 'codesChanged');
  }
  return standDownTheirs(s, r, 'leverage');
}

function generic(s: WorldState, t: string, r: Report[]): WorldState {
  const v = nv(s);
  if (!theirsActive(s)) return (r.push(line('vossberg', 'nothingLeft', s)), s);
  if (SOURCE.test(t)) {
    s = setFlag(s, 'sourceShown');
    s = setFlag(s, 'codesChanged');
  }
  if (knows(s, 'dirTrick')) {
    if (s.flags.sourceShown && v.legate === 'proud') return cells(s, r, 'readMyMail');
    return standDownTheirs(s, r, 'leverage');
  }
  s = setCounter(s, 'bluffs', c(s, 'bluffs') + 1);
  s = setFlag(s, 'pureBluff');
  if (!knows(s, 'legate')) s = setFlag(s, 'blindBluff');
  if (v.legate === 'wary') return standDownTheirs(s, r, 'bluff');
  if (v.legate === 'proud' && s.flags.goodFaith) return standDownTheirs(s, r, 'goodFaith');
  if (v.legate === 'pragmatic') {
    s = setFlag(s, 'calledOut');
    r.push(line('vossberg', 'nameIt', s));
    return s;
  }
  s = trust(s, -15);
  if (c(s, 'bluffs') >= 2) return cells(s, r, 'proudWalks');
  r.push(line('vossberg', 'proudScorn', s));
  return s;
}

function answerProbe(s: WorldState, t: string, r: Report[]): WorldState | null {
  const v = nv(s);
  if (!s.flags.probed || s.flags.probeAnswered) return null;
  const admit = ADMIT.test(t);
  const deflect = DEFLECT.test(t);
  const assure = ASSURE.test(t) || /^\s*(yes|yes,? legate|he will|of course)\b/.test(t);
  if (!admit && !deflect && !assure) return null;
  s = setFlag(s, 'probeAnswered');
  if (admit) {
    s = setFlag(s, 'admittedOurs');
    s = trust(s, oursActive(s) ? 5 : 15);
    if (v.legate === 'proud') r.push(line('vossberg', 'probeAdmit_proud', s));
    else {
      s = setFlag(s, 'legateOffers');
      r.push(line('vossberg', 'probeAdmit_offer', s));
    }
    return s;
  }
  if (deflect && !assure) {
    s = setFlag(s, 'deflected');
    if (v.legate === 'wary') s = trust(s, -5);
    r.push(line('vossberg', `probeDeflect_${v.legate}`, s));
    return s;
  }
  if (oursActive(s) && !s.flags.cureStarted) {
    s = setFlag(s, 'falseAssurance');
    s = trust(s, 5);
  } else {
    s = setFlag(s, 'honestAssurance');
    s = trust(s, 10);
  }
  r.push(line('vossberg', 'probeAssured', s));
  return s;
}

const AGREE = /^\s*(yes|agreed|very well|done|deal|i agree|so do we|so have we|then let'?s|let'?s do (it|that)|we have|we did|accepted|i accept)\b/;

export function legateRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = nv(s);
  const first = !s.flags.spokeLegate;
  if (first) {
    s = setFlag(s, 'spokeLegate');
    s = setCounter(s, 'spokeLegateAt', s.turn);
  }
  if (settled(s)) return (r.push(line('vossberg', 'legateAfter', s)), s);
  if (!t) {
    r.push(line('vossberg', first ? `legateGreets_${v.legate}` : s.flags.caught && !s.flags.caughtResolved ? 'legateCaughtWaiting' : s.flags.probed && !s.flags.probeAnswered ? 'legateWaitsAnswer' : 'legateStatus', s));
    return s;
  }
  if (THREAT.test(t)) {
    s = setFlag(s, 'threatened');
    s = trust(s, -20);
    if (v.legate !== 'pragmatic' && trustOf(s) < 20) return cells(s, r, 'legateThreatWalks');
    r.push(line('vossberg', 'legateThreatened', s));
    return s;
  }
  // A double cross caught at the hall: handled quietly, or not.
  if (s.flags.caught && !s.flags.caughtResolved) {
    if (PUBLIC.test(t)) {
      s = setFlag(s, 'accusedPublicly');
      return cells(s, r, 'caughtPublic');
    }
    if (QUIET.test(t) || SAY_SWITCH.test(t) || GENERIC.test(t) || /\b(real|bring|send|give me|i want|where is)\b/.test(t)) {
      s = setFlag(s, 'caughtResolved');
      s = setFlag(s, 'theirsDown');
      return resolved(s, r, 'endQuiet', 'caughtQuiet', 'vossberg');
    }
  }
  const probe = answerProbe(s, t, r);
  if (probe) return probe;
  if (MUTUAL.test(t) || (s.flags.legateOffers && AGREE.test(t))) return tryMutual(s, r);
  const n = named(s, t, r);
  if (n) return n;
  if (GENERIC.test(t)) return generic(s, t, r);
  if (BEAM_EX.test(t)) {
    if (s.flags.beamExchange) return (r.push(line('vossberg', 'beamAlready', s)), s);
    if (v.legate === 'proud' || (v.legate === 'wary' && trustOf(s) < 35)) return (r.push(line('vossberg', `beamRefused_${v.legate}`, s)), s);
    s = setFlag(s, 'beamExchange');
    r.push(line('vossberg', 'beamAgreed', s));
    r.push(line('engineering', 'beamReady', s));
    return s;
  }
  if (VISIT.test(t)) {
    if (s.flags.visited || c(s, 'visitAt')) return (r.push(line('vossberg', 'visitAlready', s)), s);
    if (v.legate === 'proud' && trustOf(s) < 55) return (r.push(line('vossberg', 'visitRefused', s)), s);
    s = setCounter(s, 'visitAt', s.turn + 2);
    r.push(line('vossberg', 'visitAgreed', s));
    r.push(line('medical', 'visitGoing', s));
    return s;
  }
  if (INVITE.test(t)) {
    if (oursActive(s) || s.flags.cureStarted) {
      s = setFlag(s, 'oursFound');
      s = setFlag(s, 'foundByInvite');
      return cells(s, r, `inviteFound_${v.isa}`);
    }
    if (s.flags.goodFaith) return (r.push(line('vossberg', 'inviteAlready', s)), s);
    s = setFlag(s, 'goodFaith');
    s = trust(s, 20);
    r.push(line('vossberg', `inviteClean_${v.legate}`, s));
    return s;
  }
  if (APPEAL.test(t) && knows(s, 'kin') && v.kin === 'nephew' && !s.flags.appealed) {
    s = setFlag(s, 'appealed');
    s = trust(s, 10);
    r.push(line('vossberg', 'appealHeard', s));
    return s;
  }
  if (DELAY.test(t)) return (r.push(line('vossberg', 'delayIsDuquesnes', s)), s);
  if (s.flags.legateOffers && !s.flags.climbDown && theirsActive(s) && /\b(no|not|never)\b/.test(t)) return (r.push(line('vossberg', 'offerDeclined', s)), s);
  r.push(line('vossberg', 'legateListens', s));
  return s;
}

// ------------------------------------------------------------------ the Stationmaster ---

export function duquesneRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = nv(s);
  const first = !s.flags.spokeMaster;
  s = setFlag(s, 'spokeMaster');
  if (settled(s)) return (r.push(line('duquesne', 'duquesneAfter', s)), s);
  if (!t) return (r.push(line('duquesne', first ? 'duquesneGreets' : 'duquesneStatus', s)), s);
  if (SAY_SNATCH.test(t) || SEAL.test(t)) {
    if (s.flags.masterWarned || s.flags.theirsDown) return (r.push(line('duquesne', 'duquesneWarnedAlready', s)), s);
    if (v.dir !== 'snatch') {
      s = setFlag(s, 'falseAlarm');
      r.push(line('duquesne', 'duquesneNoDetail', s));
      return s;
    }
    s = setFlag(s, 'masterTold');
    if (v.master === 'bought') {
      s = setFlag(s, 'masterTipped');
      s = trust(s, -10);
      s = standDownTheirs(s, r, 'tipped');
      r.push(line('duquesne', 'duquesneBoughtWarned', s));
      return s;
    }
    s = revealFact(s, 'dirTrick');
    s = setFlag(s, 'masterWarned');
    r.push(line('duquesne', 'duquesneWillSeal', s));
    return s;
  }
  if (INSPECT.test(t)) {
    if (s.flags.inspectAsked) return (r.push(line('duquesne', 'duquesneInspectAlready', s)), s);
    s = setFlag(s, 'inspectAsked');
    r.push(line('duquesne', `duquesneInspect_${v.master}`, s));
    return s;
  }
  if (DELAY.test(t)) {
    if (v.master === 'bought') return (r.push(line('duquesne', 'duquesneNoDelay', s)), s);
    if (c(s, 'delays') >= 3) return (r.push(line('duquesne', 'duquesneDelayNoMore', s)), s);
    s = setCounter(s, 'delays', c(s, 'delays') + 1);
    s = setCounter(s, 'handoverAt', handoverTurn(s) + 4);
    r.push(line('duquesne', 'duquesneDelays', s));
    return s;
  }
  if (/\b(who|anyone|anything|how many|brought|with her|their (party|delegation|side|arm)|bays?)\b/.test(t)) {
    r.push(line('duquesne', `duquesneParty_${v.master}_${v.dir === 'snatch' ? 'bay' : 'plain'}`, s));
    return s;
  }
  r.push(line('duquesne', 'duquesneListens', s));
  return s;
}

// ------------------------------------------------------------------ Commander Whitcombe ---

export function whitRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = nv(s);
  const first = !s.flags.spokeWhit;
  s = setFlag(s, 'spokeWhit');
  if (settled(s)) return (r.push(line('whitcombe', 'whitAfter', s)), s);
  if (!t) return (r.push(line('whitcombe', first ? 'whitGreets' : 'whitStatus', s)), s);
  if (WHO_Q.test(t)) {
    r.push(line('whitcombe', knows(s, 'approval') ? `whitCaught_${v.approval}` : knows(s, 'isaTrick') ? 'whitClaimsFleet' : 'whitWhatOperation', s));
    return s;
  }
  if (UNDO_TRACER.test(t)) return standDownOurs(s, r, 'tracer');
  if (UNDO_SEDATIVE.test(t)) return standDownOurs(s, r, 'sedative');
  if (UNDO_WITHHELD.test(t)) return standDownOurs(s, r, 'withheld');
  if (UNDO_ANY.test(t) || /\b(stand (it|that) down|undo it|put it right|take it out)\b/.test(t)) return standDownOurs(s, r, null);
  if (WHAT_DONE.test(t) || PRESS.test(t)) {
    if (knows(s, 'isaTrick')) return (r.push(line('whitcombe', 'whitKnown', s)), s);
    if (!s.flags.whitEvaded && !PRESS.test(t)) {
      s = setFlag(s, 'whitEvaded');
      s = setCounter(s, 'evadedAt', s.turn);
      r.push(line('whitcombe', 'whitEvades', s));
      return s;
    }
    s = setFlag(s, 'whitAdmitted');
    s = revealFact(s, 'isaTrick');
    r.push(line('whitcombe', `whitAdmits_${v.isa}`, s));
    return s;
  }
  if (LOG.test(t)) return (r.push(line('whitcombe', 'whitLog', s)), s);
  r.push(line('whitcombe', 'whitListens', s));
  return s;
}

// ------------------------------------------------------------------ the officers ---

function startWork(s: WorldState, r: Report[], counter: string, need: number, who: Role, start: string, working: string, done: string | null): WorldState {
  if (done) return (r.push(line(who, done, s)), s);
  if (c(s, counter) > s.turn) return (r.push(line(who, working, s)), s);
  s = setCounter(s, counter, s.turn + need);
  r.push(line(who, start, s));
  return s;
}

function decode(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'dirTrick')) return (r.push(line('comms', `decodeIs_${nv(s).dir}`, s)), s);
  if (s.flags.codesChanged) return (r.push(line('comms', 'codesGone', s)), s);
  return startWork(s, r, 'decodeAt', nv(s).decodeNeed, 'comms', 'decodeStart', 'decoding', null);
}

function security(s: WorldState, r: Report[]): WorldState {
  if (s.flags.securityOut) return (r.push(line('tactical', 'securityAlready', s)), s);
  if (!s.flags.securityWarned) {
    s = setFlag(s, 'securityWarned');
    r.push(line('tactical', 'securityWarn', s));
    return s;
  }
  s = setFlag(s, 'securityOut');
  s = setFlag(s, 'forceUsed');
  r.push(line('tactical', 'securityPosted', s));
  r.push(line('duquesne', 'duquesneArmedProtest', s));
  if (nv(s).legate === 'wary') s = trust(s, -15);
  return s;
}

function storm(s: WorldState, t: string, r: Report[]): WorldState {
  const v = nv(s);
  s = setFlag(s, 'forceUsed');
  s = setFlag(s, 'stormed');
  if (/\b(courier|plainchant)\b/.test(t)) {
    s = setCounter(s, 'hurt', v.shootHurt);
    return end(s, 'endShooting', r, 'stormCourier', 'tactical');
  }
  if (!s.flags.stormWarned) {
    s = setFlag(s, 'stormWarned');
    r.push(line('tactical', 'stormWarn', s));
    return s;
  }
  if (v.dir === 'snatch' && theirsActive(s)) {
    s = setCounter(s, 'hurt', v.shootHurt);
    return end(s, 'endShooting', r, 'stormBay', 'tactical');
  }
  return cells(s, r, 'stormEmpty', 'duquesne');
}

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) return (r.push(say('xo', 'afterEnd')), s);
  // Words for someone: the Legate, the Stationmaster, or Commander Whitcombe.
  const work = DECODE.test(t) || VERIFY_AUTH.test(t) || SEARCH.test(t) || EXAM.test(t) || MANIFEST.test(t) || ARM_SCAN.test(t) || VERIFY_CROSS.test(t);
  const lead = leadingName(t);
  const to = lead ?? (TELL.test(t) && !work ? addresseeOf(t) : (WHIT_WORD.test(t) && (WHAT_DONE.test(t) || WHO_Q.test(t))) || PRESS.test(t) ? 'whitcombe' : null);
  if (to === 'legate') return (r.push(say('comms', 'relayLegate')), legateRespond(s, t, r));
  if (to === 'master') return (r.push(say('comms', 'relayDuquesne')), duquesneRespond(s, t, r));
  if (to === 'whitcombe') return whitRespond(s, t, r);
  if (VERIFY_AUTH.test(t) || (role === 'comms' && /\b(authority|whitcombe|approval|orders)\b/.test(t))) {
    if (knows(s, 'approval')) return (r.push(line('comms', `authIs_${nv(s).approval}`, s)), s);
    return startWork(s, r, 'authAt', 1, 'comms', 'authStart', 'authWorking', null);
  }
  if (DECODE.test(t) || (role === 'comms' && /\b(traffic|signals?|codes?|listen)\b/.test(t))) return decode(s, r);
  if (MANIFEST.test(t) || (role === 'comms' && /\b(manifest|terms|effects list)\b/.test(t))) return startWork(s, r, 'manifestAt', 1, 'comms', 'manifestStart', 'manifestWorking', s.flags.manifestRead ? 'manifestDone' : null);
  if (VERIFY_CROSS.test(t) || (role === 'medical' && /\b(abbott|varnum|our people|cross|crossing|arrive|aboard)\b/.test(t))) {
    if (s.flags.verifyCross) return (r.push(line('medical', 'verifyAlready', s)), s);
    s = setFlag(s, 'verifyCross');
    r.push(line('medical', 'verifyReady', s));
    return s;
  }
  if (UNDO_TRACER.test(t)) return standDownOurs(s, r, 'tracer');
  if (UNDO_SEDATIVE.test(t) && !EXAM.test(t.replace(UNDO_SEDATIVE, ''))) return standDownOurs(s, r, 'sedative');
  if (UNDO_WITHHELD.test(t)) return standDownOurs(s, r, 'withheld');
  if (UNDO_ANY.test(t)) return standDownOurs(s, r, null);
  if (SEARCH.test(t) || (role === 'tactical' && /\b(search|effects|uniform|belongings)\b/.test(t))) return startWork(s, r, 'searchAt', 1, 'tactical', 'searchStart', 'searchWorking', s.flags.searched ? 'searchDone' : null);
  if (EXAM.test(t) || (role === 'medical' && /\b(albrecht|prisoner|examine|him)\b/.test(t))) return startWork(s, r, 'examAt', 2, 'medical', 'examStart', 'examWorking', s.flags.examined ? 'examDone' : null);
  if (ARM_SCAN.test(t) || (role === 'sensors' && /\b(arm|bays?|hall|closer|close)\b/.test(t))) return startWork(s, r, 'armScanAt', 2, 'sensors', 'armScanStart', 'armScanWorking', s.flags.armScanned ? `armScanDone_${nv(s).dir === 'snatch' ? 'bay' : 'plain'}` : null);
  if (LOG.test(t)) {
    if (knows(s, 'isaTrick') || s.flags.oursDown) {
      s = setFlag(s, 'logged');
      r.push(line('xo', 'logged', s));
    } else r.push(line('xo', 'loggedNothing', s));
    return s;
  }
  if (STORM.test(t)) return storm(s, t, r);
  if (SECURITY.test(t)) return security(s, r);
  if (LEAVE.test(t)) {
    s = setFlag(s, 'leftStation');
    return end(s, 'endLeft', r, 'leaving', 'helm');
  }
  if (BEAM_EX.test(t) || VISIT.test(t) || INVITE.test(t) || MUTUAL.test(t) || GENERIC.test(t)) return (r.push(say('comms', 'relayLegate')), legateRespond(s, t, r));
  if (DELAY.test(t) || INSPECT.test(t) || SEAL.test(t)) return (r.push(say('comms', 'relayDuquesne')), duquesneRespond(s, t, r));
  if (/\b(prisoner|albrecht)\b/.test(t) && /\b(beam|transport|send|bring|move|take)\b/.test(t)) return (r.push(line('tactical', 'albrechtWaits', s)), s);
  if (/\b(abbott|varnum)\b/.test(t) && /\b(beam|transport|bring|take)\b/.test(t)) return (r.push(line('tactical', 'oursNotYet', s)), s);
  r.push(say('xo', 'neutralUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.toLowerCase().replace(ROLE_PREFIX, '');
  const v = nv(s);
  const out = (who: Role, key: string) => {
    r.push(say(who, key, vars(s)));
    return s;
  };
  if (settled(s)) return out('xo', 'afterEnd');
  if (CROSS_Q.test(t)) return out('xo', 'timeReport');
  if (LEGATE_Q.test(t)) return out('comms', knows(s, 'legate') ? `legateIs_${v.legate}` : s.flags.spokeLegate ? 'legateReading' : 'legateUnknown');
  if (MASTER_Q.test(t)) {
    if (!s.flags.spokeMaster) return out('xo', 'masterUnknown');
    s = revealFact(s, 'master');
    return out('xo', `masterIs_${v.master}`);
  }
  if (WHIT_Q.test(t)) return out('xo', knows(s, 'isaTrick') ? 'whitReadKnown' : s.flags.whitEvaded ? 'whitRead' : 'whitUnread');
  if (/\b(nephew|related|family)\b/.test(t)) return knows(s, 'kin') ? out('medical', `kinIs_${v.kin}`) : out('xo', 'kinUnknown');
  if (COUNSEL.test(t)) {
    if (!knows(s, 'isaTrick') && !s.flags.oursDown) return out('xo', s.flags.whitEvaded ? 'counselPress' : 'counselOurs');
    if (oursActive(s) && !s.flags.cureStarted) return out('xo', 'counselFold');
    if (!knows(s, 'dirTrick') && !s.flags.theirsDown) return out('xo', c(s, 'decodeAt') ? (knows(s, 'legate') ? `counselWait_${v.legate}` : 'counselRead') : 'counselListen');
    if (s.flags.theirsDown) return out('xo', s.flags.verifyCross ? 'counselDone' : 'counselVerify');
    return out('xo', 'counselPlay');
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
  step(readTick);
  step(probeTick);
  step(inspectionTick);
  step(clockTick);
  step(handoverTick);
  step(caughtTick);
  return { state: s, reports };
}

function housekeeping(s: WorldState, _r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  return s;
}

/** The shared engine's force: shots, locks, tractors, beaming people off the station, leaving. */
function forceTick(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  const h = s.ships.halcyon;
  if (s.flags.jumped || s.flags.leftReach) {
    s = setFlag(s, 'leftStation');
    return end(s, 'endLeft', r, null);
  }
  if (s.flags.shotsFired) {
    s = setFlag(s, 'forceUsed');
    s = setCounter(s, 'hurt', v.shootHurt);
    return end(s, 'endShooting', r, 'shotsOnConcourse', 'tactical');
  }
  if (c(s, 'rescued') > 0 || s.flags.kestrelTowedOut) {
    s = setFlag(s, 'forceUsed');
    s = setFlag(s, 'forcedOff');
    return cells(s, r, 'duquesneForced', 'duquesne');
  }
  const locked = h.weapons.target === 'cruiser' || h.tractor.target === 'cruiser' || h.tractor.target === 'kestrel';
  if (locked) {
    s = setFlag(s, 'forceUsed');
    if (v.legate === 'pragmatic' && !s.flags.lockWarned) {
      s = setFlag(s, 'lockWarned');
      s = setCounter(s, 'lockWarnedAt', s.turn);
      s = trust(s, -20);
      r.push(line('vossberg', 'lockWarning', s));
    } else if (!(v.legate === 'pragmatic' && s.turn < c(s, 'lockWarnedAt') + 2)) return cells(s, r, 'lockWalks');
  }
  const refused = (s.refusals ?? []).filter((x) => /neutral point|station/i.test(x.order)).length;
  if (refused > c(s, 'refusalsSeen')) {
    s = setCounter(s, 'refusalsSeen', refused);
    s = setFlag(s, 'weaponsOrdered');
  }
  if (s.flags.medicalSent && !s.flags.verifyCross) {
    s = setFlag(s, 'verifyCross');
    r.push(line('medical', 'teamAtHall', s));
  }
  return s;
}

function findingsTick(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  const t = s.turn;
  const due = (k: string) => c(s, k) > 0 && t >= c(s, k);
  if (due('decodeAt') && !knows(s, 'dirTrick') && !s.flags.codesChanged) {
    s = revealFact(s, 'dirTrick');
    s = setFlag(s, 'decoded');
    r.push(line('comms', `decoded_${v.dir}`, s));
  }
  if (due('decodeAt') && s.flags.codesChanged && !s.flags.decodeLost && !knows(s, 'dirTrick')) {
    s = setFlag(s, 'decodeLost');
    r.push(line('comms', 'codesGone', s));
  }
  if (due('authAt') && !knows(s, 'approval')) {
    s = revealFact(s, 'approval');
    r.push(line('comms', `auth_${v.approval}`, s));
  }
  if (due('searchAt') && !s.flags.searched) {
    s = setFlag(s, 'searched');
    if (v.isa === 'tracer' || v.isa === 'withheld') s = revealFact(s, 'isaTrick');
    r.push(line('tactical', `search_${v.isa}`, s));
  }
  if (due('manifestAt') && !s.flags.manifestRead) {
    s = setFlag(s, 'manifestRead');
    if (v.isa === 'withheld') s = revealFact(s, 'isaTrick');
    r.push(line('comms', `manifest_${v.isa === 'withheld' ? 'short' : 'whole'}`, s));
  }
  if (due('examAt') && !s.flags.examined) {
    s = setFlag(s, 'examined');
    if (v.isa === 'sedative') s = revealFact(s, 'isaTrick');
    if (v.kin === 'nephew') s = revealFact(s, 'kin');
    r.push(line('medical', `exam_${v.isa === 'sedative' ? 'drugged' : 'well'}`, s));
    if (v.kin === 'nephew') r.push(line('medical', 'examNephew', s));
  }
  if (due('armScanAt') && !s.flags.armScanned) {
    s = setFlag(s, 'armScanned');
    if (v.dir === 'snatch') {
      s = revealFact(s, 'dirTrick');
      s = setFlag(s, 'bayWatched');
    }
    r.push(line('sensors', `armScan_${v.dir === 'snatch' ? 'bay' : 'plain'}`, s));
  }
  if (due('visitAt') && !s.flags.visited) {
    s = setFlag(s, 'visited');
    if (v.dir !== 'snatch') s = revealFact(s, 'dirTrick');
    r.push(line('medical', `visit_${v.dir}`, s));
  }
  if (s.flags.cureStarted && !s.flags.oursDown && due('cureAt')) {
    s = setFlag(s, 'oursDown');
    r.push(line('medical', 'cureDone', s));
  }
  return s;
}

function readTick(s: WorldState, r: Report[]): WorldState {
  if (s.flags.spokeLegate && !knows(s, 'legate') && s.turn >= c(s, 'spokeLegateAt') + 1) {
    s = revealFact(s, 'legate');
    r.push(line('comms', `legateRead_${nv(s).legate}`, s));
  }
  if (s.flags.whitEvaded && !s.flags.whitReadDone && !knows(s, 'isaTrick') && s.turn >= c(s, 'evadedAt') + 1) {
    s = setFlag(s, 'whitReadDone');
    r.push(line('xo', 'whitRead', s));
  }
  return s;
}

function probeTick(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  if (!s.flags.probed && s.turn >= v.probeAt) {
    s = setFlag(s, 'probed');
    s = setCounter(s, 'probeTurn', s.turn);
    r.push(line('vossberg', 'probe', s));
    return s;
  }
  if (s.flags.probed && !s.flags.probeAnswered && !s.flags.probeIgnored && s.turn >= c(s, 'probeTurn') + 3) {
    s = setFlag(s, 'probeIgnored');
    s = trust(s, -10);
    r.push(line('vossberg', 'probeIgnored', s));
  }
  return s;
}

function inspectionTick(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  if (!s.flags.inspectAsked || s.flags.inspected || s.turn < handoverTurn(s) - 2) return s;
  s = setFlag(s, 'inspected');
  if (oursActive(s)) s = setFlag(s, 'masterTipped');
  if (v.master === 'bought') {
    r.push(line('duquesne', 'inspectBought', s));
    return s;
  }
  if (v.dir !== 'implant' && theirsActive(s)) s = revealFact(s, 'dirTrick');
  r.push(line('duquesne', `inspect_${theirsActive(s) && v.dir !== 'implant' ? v.dir : 'clean'}_${oursActive(s) ? 'ours' : 'clear'}`, s));
  return s;
}

/** Would the Directorate's own check at the hall find the ISA's trick? */
function directorateFinds(s: WorldState): boolean {
  const v = nv(s);
  if (!oursActive(s)) return false;
  if (s.flags.masterTipped) return true;
  if (v.legate === 'wary') return true;
  if (v.legate === 'pragmatic') return v.isa !== 'sedative';
  return false;
}

function handoverTick(s: WorldState, r: Report[]): WorldState {
  const v = nv(s);
  const h = handoverTurn(s);
  if (s.flags.handedOver) return s;
  if (s.turn === h - 2) r.push(line('duquesne', s.flags.beamExchange ? 'twoMinutesBeam' : 'twoMinutes', s));
  if (s.turn < h) return s;
  s = setFlag(s, 'handedOver');
  r.push(line('xo', s.flags.beamExchange ? 'handoverBeam' : 'handoverWalk', s));
  if (directorateFinds(s)) {
    s = setFlag(s, 'oursFound');
    if (v.dir === 'snatch' && theirsActive(s) && !s.flags.beamExchange) {
      if (s.flags.securityOut) {
        s = setCounter(s, 'hurt', v.shootHurt);
        return end(s, 'endShooting', r, 'pretextShooting', 'tactical');
      }
      return end(s, 'endSeized', r, 'pretextSeized', 'sensors');
    }
    return cells(s, r, `found_${v.isa}`);
  }
  if (!theirsActive(s)) return resolved(s, r, s.flags.climbDown ? 'endClimb' : 'endClean', s.flags.climbDown ? 'crossedClimb' : 'crossedClean', 'xo');
  if (v.dir === 'switch') {
    if (s.flags.verifyCross) {
      s = setFlag(s, 'caught');
      s = setCounter(s, 'caughtAt', s.turn);
      r.push(line('medical', 'caughtSwitch', s));
      return s;
    }
    s = setFlag(s, 'impostorAboard');
    if (oursActive(s)) s = setFlag(s, 'oursThrough');
    return end(s, 'endBad', r, 'impostorThrough', 'xo');
  }
  if (v.dir === 'implant') {
    if (s.flags.verifyCross) {
      s = setFlag(s, 'implantFound');
      return resolved(s, r, 'endQuiet', 'implantRemoved', 'medical');
    }
    s = setFlag(s, 'implantAboard');
    if (oursActive(s)) s = setFlag(s, 'oursThrough');
    return end(s, 'endBad', r, 'implantThrough', 'xo');
  }
  // The armed detail.
  if (s.flags.beamExchange) return resolved(s, r, 'endClean', 'beamFoiled', 'sensors');
  if (s.flags.masterWarned && v.master === 'neutral') {
    s = setFlag(s, 'baySealed');
    return resolved(s, r, 'endQuiet', 'baySealed', 'duquesne');
  }
  if (s.flags.securityOut) {
    s = setCounter(s, 'hurt', v.shootHurt);
    return end(s, 'endShooting', r, 'detailShooting', 'tactical');
  }
  return end(s, 'endSeized', r, 'detailSeized', 'sensors');
}

function caughtTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.caught || s.flags.caughtResolved) return s;
  if (s.turn === c(s, 'caughtAt') + 1) r.push(line('xo', 'caughtNudge', s));
  if (s.turn >= c(s, 'caughtAt') + 3) {
    s = setFlag(s, 'caughtUnanswered');
    return cells(s, r, 'caughtLapsed');
  }
  return s;
}

function clockTick(s: WorldState, r: Report[]): WorldState {
  if (s.turn >= nv(s).endAt && !s.flags.handedOver) return end(s, 'endAdjourned', r, 'adjourned', 'duquesne');
  return s;
}

export { STATION, COURIER, LEGATE_SHORT, DUQUESNE_SHORT, WHITCOMBE_SHORT, ALBRECHT_SHORT };
