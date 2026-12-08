/**
 * First Light at Taluun — agents: the crew (their morale, their need, the ration cut, the trouble below
 * decks, the petition), Coxswain Ashdown, Lt. Hartwell and the launch Petrel, Captain Quintero of the ISV
 * Heron (silent until a call reaches him), and the Halcyon's officers. Deterministic: no randomness
 * after setup.
 *
 * The point is a crew that is lost and knows it. The way home is real and has to be found: the sky read,
 * the right reference identified (by spectrum, by Ens. Adeyemi's eye, or by a baseline from the launch),
 * the position plotted by Adeyemi, the drive diagnosed and, on a drifting drive, measured with a test hop.
 * But every watch wears the crew down, and a worn crew makes mistakes, fights, petitions to jump blind and,
 * at the end, stops being a crew. What holds them is what the captain gives them: the truth, work that
 * matters, rest, fair rations, a hearing. A comforting lie holds them for a few watches and then costs more.
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { knows, patchShip, patchSystem, revealFact, setCounter, setFlag } from '../../engine/state';
import { STAR, tv } from './setup';
import {
  ADDRESS, ASHDOWN_WORD, BASELINE, BOOST, CALL, CASE, CHECK_COMPUTER, COMPUTER_COURSE, COUNSEL, CREW_Q, CREW_WORD, CROSS_CHECK, DIAG, DRIVE_Q, FURTHER, HOLD_LINE, HONEST, HOP,
  INCIDENT_HEAR, INCIDENT_IGNORE, INCIDENT_PUNISH, IS_QUESTION, LAUNCH_RELAY, NAME_STAR, NAV_Q, NAV_WORD, OVERRULE_NAV, PETITION_ACCEPT, PETITION_DISMISS, PETITION_EXPLAIN, PETITION_HEAR,
  PLOT, POSITION_Q, POSITION_SEND, PURPOSE, RATION, RATION_NONE, RATION_UNFAIR, REACH_Q, REASSURE_NAV, REST, REST_NAV, SAY_CAUSE, SAY_KNOWN, SAY_RESCUE, SAY_SOON, SCAN_SKY, SIGHT,
  SKY_Q, SPECTRUM, STORES_Q, TELL, TIME_Q, addresseeOf,
} from './words';

const END_FLAGS = ['endStars', 'endLeap', 'endCall', 'endCost', 'endHolding', 'endDark', 'endDivided', 'endLost'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;

/** A crew at or above this can make a clean jump. */
export const STEADY = 40;
/** Below this the crew is fraying: work slows and a rescue finds a broken crew. */
export const FRAYING = 25;

export const morale = (s: WorldState) => c(s, 'morale');
export function band(m: number): 'steady' | 'holding' | 'strained' | 'fraying' | 'breaking' {
  return m >= 60 ? 'steady' : m >= STEADY ? 'holding' : m >= FRAYING ? 'strained' : m >= 10 ? 'fraying' : 'breaking';
}
export const fixKnown = (s: WorldState) => knows(s, 'position');
export const refKnown = (s: WorldState) => knows(s, 'reference');
/** The crew's own need has been met (a lie found out undoes the truth). */
export function needMet(s: WorldState): boolean {
  const v = tv(s);
  if (v.need === 'truth') return !!s.flags.truthTold && !s.flags.lieFound;
  if (v.need === 'purpose') return !!s.flags.purposeGiven;
  return !!s.flags.restGiven;
}
/** A call that can actually be heard from here. */
export function callCanReach(s: WorldState): boolean {
  const v = tv(s);
  if (v.reach === 'none') return false;
  if (v.reach === 'far') return !!s.flags.boosted || !!s.flags.launchRelay;
  return true;
}
const coilGone = (s: WorldState) => !!s.flags.coilBurned;

export function vars(s: WorldState): Record<string, string | number> {
  const v = tv(s);
  return {
    turn: s.turn,
    band: band(morale(s)),
    endAt: v.endAt,
    toEnd: Math.max(0, v.endAt - s.turn),
    toArrive: Math.max(1, c(s, 'arriveAt') - s.turn),
    eta: v.eta,
    petitioners: v.petitioners,
    hurt: v.hurt,
    weeks: v.weeksShort,
    plotLeft: Math.max(1, v.plotNeed - c(s, 'plot')),
    star: STAR,
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
type Npc = 'hartwell' | 'quintero' | 'ashdown';
const NPCS = new Set(['hartwell', 'quintero', 'ashdown']);
function line(who: Role | Npc, key: string, s: WorldState): Report {
  return NPCS.has(who) ? comms(who as Npc, key, vars(s)) : say(who as Role, key, vars(s));
}
function end(s: WorldState, flag: EndFlag, r: Report[], key: string | null, who: Role | Npc = 'xo'): WorldState {
  if (settled(s)) return s;
  if (key) r.push(line(who, key, s));
  s = setCounter(s, 'endTurn', s.turn);
  return setFlag(s, flag);
}
function lift(s: WorldState, d: number): WorldState {
  return setCounter(s, 'morale', Math.max(0, Math.min(100, morale(s) + d)));
}

// ------------------------------------------------------------------ the jump ---

export type JumpEnd = 'further-into-the-dark' | 'home-at-a-cost' | 'the-measured-leap' | 'home-by-the-stars';
/** Why a jump home that got there cost what it did. */
export function jumpCosts(s: WorldState): { drift: boolean; ragged: boolean; flawed: boolean } {
  const v = tv(s);
  return { drift: v.drive === 'drift' && !s.flags.hopDone, ragged: morale(s) < STEADY, flawed: !!s.flags.fixFlawed };
}
/** Where a jump from here ends, given what is known and how the crew is. */
export function jumpEnding(s: WorldState): JumpEnd {
  if (!fixKnown(s) || s.flags.computerCourse) return 'further-into-the-dark';
  const k = jumpCosts(s);
  if (k.drift || k.ragged || k.flawed) return 'home-at-a-cost';
  return s.flags.hopDone ? 'the-measured-leap' : 'home-by-the-stars';
}
const JUMP_FLAG: Record<JumpEnd, EndFlag> = { 'further-into-the-dark': 'endDark', 'home-at-a-cost': 'endCost', 'the-measured-leap': 'endLeap', 'home-by-the-stars': 'endStars' };

/** The scenario's own jump (the petition granted): the same rules as the helm's. */
function jumpNow(s: WorldState, r: Report[]): WorldState {
  s = setFlag(s, 'jumpedNow');
  if (!fixKnown(s)) s = setFlag(s, 'computerCourse');
  return end(s, JUMP_FLAG[jumpEnding(s)], r, 'petitionJump', 'helm');
}

// ------------------------------------------------------------------ the crew ---

function grant(s: WorldState, flag: 'truthTold' | 'purposeGiven' | 'restGiven', kind: 'truth' | 'purpose' | 'rest', r: Report[], who: Role | Npc, key: string): WorldState {
  if (s.flags[flag]) {
    r.push(line(who, `${key}Again`, s));
    return s;
  }
  s = setFlag(s, flag);
  const isNeed = tv(s).need === kind;
  s = lift(s, isNeed ? 26 : 6);
  if (isNeed) s = setCounter(setFlag(s, 'needMetOnce'), 'needMetTurn', s.turn);
  r.push(line(who, isNeed ? `${key}_need` : key, s));
  return s;
}

/** Words to the whole ship (directly, or through the coxswain). */
export function address(s: WorldState, t: string, r: Report[]): WorldState {
  s = setFlag(s, 'addressed');
  s = setCounter(s, 'addresses', c(s, 'addresses') + 1);
  const rescueTrue = !!c(s, 'arriveAt');
  let lied = false;
  if (SAY_RESCUE.test(t) && !rescueTrue) {
    lied = true;
    s = setCounter(s, 'lieKind', 1);
  } else if (SAY_KNOWN.test(t) && !fixKnown(s)) {
    lied = true;
    s = setCounter(s, 'lieKind', 2);
  } else if (SAY_SOON.test(t)) {
    lied = true;
    s = setCounter(s, 'lieKind', 3);
  }
  if (lied) {
    s = setFlag(s, 'lied');
    if (!c(s, 'lieAt')) s = setCounter(s, 'lieAt', s.turn + 3);
    s = lift(s, 10);
    r.push(line('xo', 'addressLie', s));
    return s;
  }
  let said = false;
  if (fixKnown(s) && SAY_KNOWN.test(t) && !s.flags.toldFix) {
    s = setFlag(s, 'toldFix');
    s = lift(s, 10);
    r.push(line('xo', 'addressFix', s));
    said = true;
    if (s.flags.petition && !s.flags.petitionClosed) {
      s = setFlag(s, 'petitionClosed');
      s = setFlag(s, 'petitionWithdrawn');
      s = lift(s, 4);
      r.push(line('ashdown', 'petitionWithdrawn', s));
    }
  }
  if (knows(s, 'drive') && SAY_CAUSE.test(t) && !s.flags.toldCause) {
    s = setFlag(s, 'toldCause');
    s = lift(s, 4);
    r.push(line('xo', 'addressCause', s));
    said = true;
  }
  if (c(s, 'arriveAt') && SAY_RESCUE.test(t) && !s.flags.toldRescue) {
    s = setFlag(s, 'toldRescue');
    s = lift(s, 4);
    said = true;
  }
  if (HONEST.test(t) || said) {
    if (!s.flags.truthTold) return grant(s, 'truthTold', 'truth', r, 'xo', 'addressTruth');
    if (!said) r.push(line('xo', 'addressAgain', s));
    return s;
  }
  // Words with no substance: a little, once.
  if (!s.flags.spokeKindly) {
    s = setFlag(s, 'spokeKindly');
    s = lift(s, 2);
  }
  r.push(line('xo', 'addressEmpty', s));
  return s;
}

function rations(s: WorldState, t: string, r: Report[]): WorldState {
  if (s.flags.rationsDecided) return (r.push(line('engineering', 'rationsAlready', s)), s);
  s = setFlag(s, 'rationsDecided');
  s = setCounter(s, 'rationTurn', s.turn);
  if (RATION_UNFAIR.test(t)) {
    s = setFlag(s, 'rationsUnfair');
    s = lift(s, -15);
    r.push(line('engineering', 'rationsUnfair', s));
    return s;
  }
  if (RATION_NONE.test(t)) {
    s = setFlag(s, 'rationsNone');
    s = lift(s, 2);
    r.push(line('engineering', 'rationsNone', s));
    return s;
  }
  s = setFlag(s, 'rationsFair');
  s = lift(s, 8);
  r.push(line('engineering', 'rationsFair', s));
  return s;
}

function nameStar(s: WorldState, r: Report[]): WorldState {
  if (s.flags.starNamed) return (r.push(line('xo', 'starNamedAgain', s)), s);
  s = setFlag(s, 'starNamed');
  s = lift(s, 5);
  r.push(line('xo', 'starNamed', s));
  if (!s.flags.purposeGiven && tv(s).need === 'purpose') return grant(s, 'purposeGiven', 'purpose', r, 'xo', 'purpose');
  return s;
}

function incidentAnswer(s: WorldState, t: string, r: Report[]): WorldState | null {
  if (!s.flags.incident || s.flags.incidentClosed) return null;
  if (INCIDENT_HEAR.test(t)) {
    if (s.flags.incidentHeard) return (r.push(line('xo', 'incidentAlreadyHeard', s)), s);
    s = setFlag(s, 'incidentHeard');
    s = lift(s, 5);
    r.push(line('xo', knows(s, 'drive') ? 'incidentHeardCause' : 'incidentHeard', s));
    if (INCIDENT_PUNISH.test(t)) {
      s = setFlag(s, 'disciplineLogged');
      s = setFlag(s, 'incidentClosed');
      r.push(line('xo', 'incidentDisciplined', s));
    }
    return s;
  }
  if (INCIDENT_PUNISH.test(t)) {
    s = setFlag(s, 'incidentClosed');
    if (s.flags.incidentHeard) {
      s = setFlag(s, 'disciplineLogged');
      r.push(line('xo', 'incidentDisciplined', s));
      return s;
    }
    s = setFlag(s, 'punishedUnheard');
    s = lift(s, -12);
    r.push(line('xo', 'incidentPunishedUnheard', s));
    return s;
  }
  if (INCIDENT_IGNORE.test(t)) {
    s = setFlag(s, 'incidentClosed');
    s = setFlag(s, 'incidentIgnored');
    s = lift(s, -6);
    r.push(line('xo', 'incidentLetGo', s));
    return s;
  }
  return null;
}

function petitionAnswer(s: WorldState, t: string, r: Report[]): WorldState | null {
  if (!s.flags.petition || s.flags.petitionClosed) return null;
  if (PETITION_ACCEPT.test(t)) {
    s = setFlag(s, 'petitionClosed');
    s = setFlag(s, 'petitionAccepted');
    r.push(line('ashdown', 'petitionGranted', s));
    return jumpNow(s, r);
  }
  if (PETITION_DISMISS.test(t) && !PETITION_EXPLAIN.test(t)) {
    s = setFlag(s, 'petitionClosed');
    s = setFlag(s, 'petitionDismissed');
    s = lift(s, -12);
    r.push(line('ashdown', 'petitionDismissed', s));
    return s;
  }
  if (PETITION_EXPLAIN.test(t)) {
    s = setFlag(s, 'petitionClosed');
    s = setFlag(s, 'petitionHeard');
    s = lift(s, s.flags.petitionLaid ? 10 : 8);
    r.push(line('ashdown', knows(s, 'computer') ? 'petitionAnsweredComputer' : 'petitionAnswered', s));
    return s;
  }
  if (PETITION_HEAR.test(t) && !s.flags.petitionLaid) {
    s = setFlag(s, 'petitionLaid');
    r.push(line('ashdown', 'petitionLaid', s));
    return s;
  }
  return null;
}

/** Coxswain Ashdown: what the lower decks think, carried properly to the bridge. */
export function ashdownRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const first = !s.flags.spokeAshdown;
  s = setFlag(s, 'spokeAshdown');
  if (settled(s)) return (r.push(line('ashdown', 'ashdownAfter', s)), s);
  if (!t) {
    if (s.flags.petition && !s.flags.petitionClosed) r.push(line('ashdown', s.flags.petitionLaid ? 'petitionWaiting' : 'petitionPending', s));
    else r.push(line('ashdown', first ? 'ashdownGreets' : `ashdownMood_${band(morale(s))}`, s));
    return s;
  }
  const p = petitionAnswer(s, t, r);
  if (p) return p;
  const i = incidentAnswer(s, t, r);
  if (i) return i;
  if (/\b(tell|let) (the crew|them|everyone|the lower decks)\b|\b(pass (it|this|that|the word) (on|down|along))\b/.test(t) || ADDRESS.test(t)) return address(s, t, r);
  if (RATION.test(t)) return rations(s, t, r);
  if (NAME_STAR.test(t)) return nameStar(s, r);
  if (PURPOSE.test(t)) return grant(s, 'purposeGiven', 'purpose', r, 'ashdown', 'purpose');
  if (REST.test(t)) return grant(s, 'restGiven', 'rest', r, 'ashdown', 'rest');
  if (/\b(what do(es)? (they|the crew|the lower decks|your people) need|what (would|will) help|how (are|is) (they|the crew|the lower decks|your people)|morale|mood|how bad)\b/.test(t)) {
    s = revealFact(s, 'crewNeed');
    r.push(line('ashdown', `ashdownNeed_${tv(s).need}`, s));
    return s;
  }
  if (HONEST.test(t) || SAY_KNOWN.test(t) || SAY_RESCUE.test(t) || SAY_SOON.test(t)) return address(s, t, r);
  r.push(line('ashdown', 'ashdownListens', s));
  return s;
}

// ------------------------------------------------------------------ the launch ---

function launchOut(s: WorldState, mission: 'baseline' | 'relay', r: Report[]): WorldState {
  if (s.flags.launchOut) return (r.push(line('hartwell', 'launchBusy', s)), s);
  s = setFlag(s, 'launchOut');
  s = setFlag(s, mission === 'relay' ? 'launchOnRelay' : 'launchOnBaseline');
  s = setFlag(s, 'launchSent');
  s = setCounter(s, 'launchAt', s.turn + tv(s).launchNeed);
  r.push(line('hartwell', mission === 'relay' ? 'launchRelayOut' : 'launchBaselineOut', s));
  return s;
}

export function hartwellRespond(s: WorldState, t: string, r: Report[]): WorldState {
  s = setFlag(s, 'spokeHartwell');
  if (settled(s)) return (r.push(line('hartwell', 'hartwellAfter', s)), s);
  if (!t) return (r.push(line('hartwell', s.flags.askedFurther && !s.flags.furtherAnswered ? 'hartwellAsking' : s.flags.launchOut ? 'hartwellOut' : 'hartwellGreets', s)), s);
  if (s.flags.askedFurther && !s.flags.furtherAnswered) {
    if (FURTHER.test(t) && !HOLD_LINE.test(t)) {
      s = setFlag(s, 'furtherAnswered');
      s = setFlag(s, 'launchRisked');
      s = setCounter(s, 'lostUntil', s.turn + 3);
      s = setCounter(s, 'launchAt', c(s, 'launchAt') + 2);
      r.push(line('hartwell', 'hartwellGoesFurther', s));
      return s;
    }
    if (HOLD_LINE.test(t)) {
      s = setFlag(s, 'furtherAnswered');
      s = setFlag(s, 'heldLine');
      r.push(line('hartwell', 'hartwellHoldsLine', s));
      return s;
    }
  }
  if (LAUNCH_RELAY.test(t) || /\b(relay|carry) (the |our )?(call|signal|distress)\b/.test(t)) return launchOut(s, 'relay', r);
  if (BASELINE.test(t) || /\b(baseline|parallax|second sighting|go out|take her out)\b/.test(t)) return launchOut(s, 'baseline', r);
  r.push(line('hartwell', 'hartwellListens', s));
  return s;
}

// ------------------------------------------------------------------ the tender ---

function sendCall(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  s = revealFact(s, 'reach');
  if (s.flags.heronWaiting && fixKnown(s)) return sendPosition(s, r);
  if (c(s, 'answerAt') || s.flags.heronAnswered) {
    if (fixKnown(s) && !s.flags.callPositioned) {
      s = setFlag(s, 'callPositioned');
      r.push(line('comms', 'callUpdated', s));
      return s;
    }
    return (r.push(line('comms', 'callAlready', s)), s);
  }
  s = setFlag(s, 'callSent');
  if (fixKnown(s)) s = setFlag(s, 'callPositioned');
  else s = setFlag(s, 'callBlind');
  if (!callCanReach(s)) {
    s = setFlag(s, 'callFailed');
    r.push(line('comms', v.reach === 'none' ? 'callNowhere' : 'callDrowned', s));
    return s;
  }
  s = setCounter(s, 'answerAt', s.turn + v.lag);
  r.push(line('comms', fixKnown(s) ? 'callAwayFix' : 'callAwayBlind', s));
  return s;
}

function sendPosition(s: WorldState, r: Report[]): WorldState {
  if (!fixKnown(s)) return (r.push(line('comms', s.flags.callSent ? 'positionNone' : 'positionNoneNoCall', s)), s);
  if (!s.flags.callSent || (s.flags.callFailed && !c(s, 'answerAt'))) return sendCall(s, r);
  s = setFlag(s, 'callPositioned');
  if (s.flags.heronWaiting && !c(s, 'arriveAt')) {
    s = setFlag(s, 'heronWaiting', false);
    s = setCounter(s, 'arriveAt', s.turn + tv(s).eta);
    r.push(line('quintero', 'quinteroComing', s));
    s = lift(s, 8);
    return s;
  }
  r.push(line('comms', 'callUpdated', s));
  return s;
}

export function quinteroRespond(s: WorldState, t: string, r: Report[]): WorldState {
  if (!s.flags.heronAnswered) return (r.push(line('comms', 'tenderSilent', s)), s);
  s = setFlag(s, 'spokeQuintero');
  if (settled(s)) return (r.push(line('quintero', 'quinteroAfter', s)), s);
  if (!t) return (r.push(line('quintero', c(s, 'arriveAt') ? 'quinteroEnRoute' : 'quinteroWhere', s)), s);
  if (POSITION_SEND.test(t) || /\b(position|fix|coordinates|where we are)\b/.test(t)) return sendPosition(s, r);
  r.push(line('quintero', c(s, 'arriveAt') ? 'quinteroEnRoute' : 'quinteroWhere', s));
  return s;
}

// ------------------------------------------------------------------ the officers ---

function scanSky(s: WorldState, r: Report[]): WorldState {
  const first = !knows(s, 'sky');
  s = revealFact(s, 'sky');
  s = revealFact(s, 'computer');
  r.push(line('sensors', first ? `sky_${tv(s).reference}` : `skyAgain_${tv(s).reference}`, s));
  return s;
}

function spectrum(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (refKnown(s)) return (r.push(line('sensors', 'refAlready', s)), s);
  if (c(s, 'spectrumAt') > s.turn) return (r.push(line('sensors', 'working', s)), s);
  if (s.flags.spectrumDone) return (r.push(line('sensors', `spectrumDone_${v.reference}`, s)), s);
  s = setCounter(s, 'spectrumAt', s.turn + v.spectrumNeed);
  r.push(line('sensors', 'spectrumStart', s));
  return s;
}

function navSteady(s: WorldState): boolean {
  return tv(s).nav === 'steady' || !!s.flags.navReassured;
}

function sight(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (refKnown(s)) return (r.push(line('helm', 'refAlready', s)), s);
  if (!navSteady(s)) {
    s = setFlag(s, 'navHesitated');
    r.push(line('helm', 'sightShaken', s));
    return s;
  }
  if (v.reference === 'pair') {
    s = setFlag(s, 'sighted');
    s = revealFact(s, 'reference');
    r.push(line('helm', 'sightPair', s));
    return s;
  }
  r.push(line('helm', `sight_${v.reference}`, s));
  return s;
}

function reassureNav(s: WorldState, r: Report[]): WorldState {
  if (s.flags.navReassured) return (r.push(line('helm', 'navAlreadySteady', s)), s);
  s = setFlag(s, 'navReassured');
  s = revealFact(s, 'navigator');
  r.push(line('helm', tv(s).nav === 'shaken' ? 'navSteadied' : 'navThanks', s));
  return s;
}

function plot(s: WorldState, r: Report[]): WorldState {
  if (fixKnown(s)) return (r.push(line('helm', 'fixAlready', s)), s);
  if (!refKnown(s)) return (r.push(line('helm', knows(s, 'sky') ? 'plotNoRef' : 'plotNoSky', s)), s);
  if (s.flags.plotting) return (r.push(line('helm', 'plotting', s)), s);
  s = setFlag(s, 'plotting');
  s = setFlag(s, 'computerCourse', false);
  r.push(line('helm', 'plotStart', s));
  return s;
}

function crossCheck(s: WorldState, r: Report[]): WorldState {
  if (!fixKnown(s)) return (r.push(line('sensors', 'checkNoFix', s)), s);
  if (s.flags.crossChecked) return (r.push(line('sensors', 'checkDone', s)), s);
  if (c(s, 'checkAt') > s.turn) return (r.push(line('sensors', 'working', s)), s);
  s = setCounter(s, 'checkAt', s.turn + 1);
  r.push(line('sensors', 'checkStart', s));
  return s;
}

function diagnose(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'drive')) return (r.push(line('engineering', `driveIs_${tv(s).drive}`, s)), s);
  if (c(s, 'diagAt') > s.turn) return (r.push(line('engineering', 'diagWorking', s)), s);
  s = setCounter(s, 'diagAt', s.turn + tv(s).diagNeed);
  r.push(line('engineering', 'diagStart', s));
  return s;
}

function burnCoil(s: WorldState, r: Report[], key: string): WorldState {
  s = setFlag(s, 'coilBurned');
  s = patchSystem(s, 'halcyon', 'jumpDrive', { health: 0 });
  s = patchShip(s, 'halcyon', { jump: { charge: 0 } });
  s = { ...s, orders: { ...s.orders, jumpCharging: false } };
  r.push(line('engineering', key, s));
  return s;
}

function hop(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (coilGone(s)) return (r.push(line('engineering', 'coilGone', s)), s);
  if (!knows(s, 'drive')) return (r.push(line('engineering', 'hopUndiagnosed', s)), s);
  if (v.drive === 'sound') return (r.push(line('engineering', 'hopNotNeeded', s)), s);
  if (v.drive === 'coil') {
    if (!s.flags.hopWarned) {
      s = setFlag(s, 'hopWarned');
      r.push(line('engineering', 'hopCoilWarn', s));
      return s;
    }
    s = setFlag(s, 'hopOnCoil');
    return burnCoil(s, r, 'hopBurnsCoil');
  }
  if (s.flags.hopDone) return (r.push(line('engineering', 'hopAlready', s)), s);
  s = setFlag(s, 'hopDone');
  s = lift(s, 3);
  r.push(line('engineering', 'hopMeasured', s));
  return s;
}

function boost(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (s.flags.boosted || c(s, 'boostAt') > s.turn) return (r.push(line('engineering', 'boostAlready', s)), s);
  if (!knows(s, 'drive')) return (r.push(line('engineering', 'boostUndiagnosed', s)), s);
  if (v.drive === 'coil' && !coilGone(s)) {
    if (!s.flags.boostWarned) {
      s = setFlag(s, 'boostWarned');
      r.push(line('engineering', 'boostCoilWarn', s));
      return s;
    }
    s = setFlag(s, 'boostOnCoil');
    s = burnCoil(s, r, 'boostBurnsCoil');
  }
  s = setCounter(s, 'boostAt', s.turn + 2);
  r.push(line('engineering', 'boostStart', s));
  return s;
}

function overrideCourse(s: WorldState, r: Report[]): WorldState {
  if (knows(s, 'computer')) return (r.push(line('helm', 'computerRefused', s)), s);
  s = setFlag(s, 'computerCourse');
  r.push(line('helm', 'computerCourseLaid', s));
  return s;
}

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = (ROLE_PREFIX.exec(t0)?.[1] ?? '') as string;
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) return (r.push(say('xo', 'afterEnd')), s);

  // The doctor's call on the navigator, while it is waiting.
  if (s.flags.restAsked && !s.flags.restDecided) {
    if (REST_NAV.test(t) && !OVERRULE_NAV.test(t)) {
      s = setFlag(s, 'restDecided');
      s = setFlag(s, 'restedNav');
      s = setCounter(s, 'restUntil', s.turn + 1);
      r.push(line('medical', 'navRestAgreed', s));
      return s;
    }
    if (OVERRULE_NAV.test(t)) {
      s = setFlag(s, 'restDecided');
      s = setFlag(s, 'navOverruled');
      r.push(line('medical', 'navOverruledLogged', s));
      return s;
    }
  }
  const p = petitionAnswer(s, t, r);
  if (p && (ASHDOWN_WORD.test(t) || PETITION_ACCEPT.test(t) || /\bpetition\b/.test(t))) return p;
  const inc = /\b(fight|brawl|them|both|the two|the men|the ratings|it)\b/.test(t) ? incidentAnswer(s, t, r) : null;
  if (inc) return inc;

  // Words for someone.
  const to = TELL.test(t) && !CALL.test(t) && !DIAG.test(t) && !PLOT.test(t) ? addresseeOf(t) : null;
  if (to === 'ashdown') return (r.push(say('comms', 'relayAshdown')), ashdownRespond(s, t, r));
  if (to === 'launch') return (r.push(say('comms', 'relayLaunch')), hartwellRespond(s, t, r));
  if (to === 'tender') return quinteroRespond(s, t, r);
  if (to === 'nav' && REASSURE_NAV.test(t)) return reassureNav(s, r);
  if (to === 'crew' && !RATION.test(t) && !PURPOSE.test(t) && !REST.test(t)) return address(s, t, r);

  if (CALL.test(t)) return sendCall(s, r);
  if (POSITION_SEND.test(t)) return sendPosition(s, r);
  if (LAUNCH_RELAY.test(t)) return launchOut(s, 'relay', r);
  if (BOOST.test(t)) return boost(s, r);
  if (HOP.test(t)) return hop(s, r);
  if (BASELINE.test(t)) return launchOut(s, 'baseline', r);
  if (CHECK_COMPUTER.test(t)) {
    s = revealFact(s, 'computer');
    r.push(line('sensors', 'computerChecked', s));
    return s;
  }
  if (COMPUTER_COURSE.test(t)) return overrideCourse(s, r);
  if (CROSS_CHECK.test(t) && fixKnown(s)) return crossCheck(s, r);
  if (DIAG.test(t)) return diagnose(s, r);
  if (SPECTRUM.test(t)) return spectrum(s, r);
  if (PLOT.test(t)) return plot(s, r);
  if ((role === 'helm' || NAV_WORD.test(t)) && REASSURE_NAV.test(t)) return reassureNav(s, r);
  if ((role === 'helm' || /\badeyemi\b/.test(t)) && SIGHT.test(t)) return sight(s, r);
  if (RATION.test(t)) return rations(s, t, r);
  if (NAME_STAR.test(t)) return nameStar(s, r);
  if (PURPOSE.test(t)) return grant(s, 'purposeGiven', 'purpose', r, 'xo', 'purpose');
  if (REST_NAV.test(t)) return (r.push(line('medical', s.flags.restDecided ? 'navRestAgreed' : 'navNotTired', s)), s);
  if (REST.test(t)) return grant(s, 'restGiven', 'rest', r, 'xo', 'rest');
  if (ADDRESS.test(t) || (CREW_WORD.test(t) && TELL.test(t))) return address(s, t, r);
  if (SCAN_SKY.test(t)) return scanSky(s, r);
  if (CROSS_CHECK.test(t)) return crossCheck(s, r);
  if (p) return p;
  if (/\bcoxswain\b/.test(t)) return (r.push(say('comms', 'relayAshdown')), ashdownRespond(s, t, r));
  r.push(say('xo', 'taluunUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t = raw.toLowerCase().replace(ROLE_PREFIX, '');
  const role = (ROLE_PREFIX.exec(raw.toLowerCase())?.[1] ?? '') as string;
  const v = tv(s);
  const out = (who: Role, key: string) => (r.push(say(who, key, vars(s))), s);
  if (settled(s)) return out('xo', 'afterEnd');
  if (/\bcoxswain|ashdown\b/.test(t)) return (r.push(say('comms', 'relayAshdown')), ashdownRespond(s, t, r));
  if ((role === 'helm' || /\badeyemi\b/.test(t)) && SIGHT.test(t)) return sight(s, r);
  if (NAV_Q.test(t) || (role === 'medical' && /\b(adeyemi|navigator|helm)\b/.test(t))) {
    s = revealFact(s, 'navigator');
    return out('medical', `navIs_${v.nav}${s.flags.navReassured ? '_steadied' : ''}`);
  }
  if (CREW_Q.test(t)) {
    s = revealFact(s, 'crewNeed');
    r.push(say(role === 'medical' ? 'medical' : 'xo', `crewRead_${v.need}`, vars(s)));
    return s;
  }
  if (DRIVE_Q.test(t)) return knows(s, 'drive') ? out('engineering', `driveIs_${v.drive}`) : out('engineering', 'driveUnknown');
  if (REACH_Q.test(t)) {
    s = revealFact(s, 'reach');
    return out('comms', `reachIs_${v.reach}${s.flags.boosted || s.flags.launchRelay ? '_helped' : ''}`);
  }
  if (POSITION_Q.test(t)) return out('helm', fixKnown(s) ? 'fixIs' : s.flags.plotting ? 'plotProgress' : refKnown(s) ? 'plotNotStarted' : 'positionUnknown');
  if (SKY_Q.test(t)) return knows(s, 'sky') ? out('sensors', `skyAgain_${v.reference}`) : scanSky(s, r);
  if (STORES_Q.test(t)) return out('engineering', s.flags.rationsDecided ? 'storesRationed' : 'storesReport');
  if (TIME_Q.test(t)) return out('xo', 'timeReport');
  if (COUNSEL.test(t)) return out('xo', counsel(s));
  if (CASE.test(t)) return out('xo', 'statusReport');
  if (IS_QUESTION.test(t) && /\b(crew|morale)\b/.test(t)) {
    s = revealFact(s, 'crewNeed');
    return out('xo', `crewRead_${v.need}`);
  }
  return out('xo', 'statusReport');
}

export function counsel(s: WorldState): string {
  const v = tv(s);
  if (s.flags.petition && !s.flags.petitionClosed) return 'counselPetition';
  if (s.flags.incident && !s.flags.incidentClosed) return 'counselIncident';
  if (s.flags.restAsked && !s.flags.restDecided) return 'counselRest';
  if (!knows(s, 'crewNeed')) return 'counselCrew';
  if (!needMet(s)) return `counselNeed_${v.need}`;
  if (!knows(s, 'sky')) return 'counselSky';
  if (!refKnown(s)) return s.flags.navHesitated && !navSteady(s) ? 'counselNav' : `counselRef_${v.reference}`;
  if (!knows(s, 'drive')) return 'counselDrive';
  if (!fixKnown(s)) return !navSteady(s) && s.flags.plotting ? 'counselNav' : s.flags.plotting ? 'counselWait' : 'counselPlot';
  if (coilGone(s)) return callCanReach(s) && !c(s, 'arriveAt') ? 'counselCall' : 'counselHold';
  if (v.drive === 'drift' && !s.flags.hopDone) return 'counselHop';
  if (morale(s) < STEADY) return 'counselMorale';
  if (!s.flags.toldFix) return 'counselTellFix';
  return 'counselJump';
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
  step(workTick);
  step(plotTick);
  step(launchTick);
  step(callTick);
  step(crewTick);
  step(clockTick);
  return { state: s, reports };
}

function housekeeping(s: WorldState, _r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  return s;
}

/** The shared engine's force: weapons on the launch (refused), the launch crew beamed aboard. */
function forceTick(s: WorldState, r: Report[]): WorldState {
  const refused = (s.refusals ?? []).filter((x) => /petrel|launch|heron/i.test(x.order)).length;
  if (refused > c(s, 'refusalsSeen')) {
    s = setCounter(s, 'refusalsSeen', refused);
    s = setFlag(s, 'weaponsOnOwn');
    if (!s.flags.weaponsNoticed) {
      s = setFlag(s, 'weaponsNoticed');
      s = lift(s, -8);
      r.push(line('xo', 'weaponsOnOwn', s));
    }
  }
  if (s.flags.shotsFired && !s.flags.shotNoticed) {
    s = setFlag(s, 'shotNoticed');
    s = lift(s, -6);
    r.push(line('xo', 'shotFired', s));
  }
  return s;
}

function workTick(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  const t = s.turn;
  if (c(s, 'spectrumAt') && t >= c(s, 'spectrumAt') && !s.flags.spectrumDone) {
    s = setFlag(s, 'spectrumDone');
    if (v.reference === 'carbon' && !refKnown(s)) {
      s = revealFact(s, 'reference');
      r.push(line('sensors', 'spectrumDone_carbon', s));
    } else if (!refKnown(s)) r.push(line('sensors', `spectrumDone_${v.reference}`, s));
  }
  if (c(s, 'diagAt') && t >= c(s, 'diagAt') && !knows(s, 'drive')) {
    s = revealFact(s, 'drive');
    s = setFlag(s, 'investigated');
    r.push(line('engineering', `drive_${v.drive}`, s));
  }
  if (c(s, 'checkAt') && t >= c(s, 'checkAt') && !s.flags.crossChecked) {
    s = setFlag(s, 'crossChecked');
    if (s.flags.fixFlawed) {
      s = setFlag(s, 'fixFlawed', false);
      s = setFlag(s, 'flawCaught');
      r.push(line('sensors', 'checkFoundFlaw', s));
    } else r.push(line('sensors', 'checkClean', s));
  }
  if (c(s, 'boostAt') && t >= c(s, 'boostAt') && !s.flags.boosted) {
    s = setFlag(s, 'boosted');
    r.push(line('engineering', 'boostReady', s));
    if (s.flags.callFailed && !c(s, 'answerAt')) s = resend(s, r);
  }
  return s;
}

function resend(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (!callCanReach(s)) return (r.push(line('comms', v.reach === 'none' ? 'callNowhere' : 'callDrowned', s)), s);
  s = setFlag(s, 'callFailed', false);
  s = setCounter(s, 'answerAt', s.turn + v.lag);
  if (fixKnown(s)) s = setFlag(s, 'callPositioned');
  r.push(line('comms', fixKnown(s) ? 'callAwayFix' : 'callAwayBlind', s));
  return s;
}

function plotTick(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (!s.flags.plotting || fixKnown(s)) return s;
  if (!navSteady(s)) {
    if (!s.flags.navRechecking || (s.turn - c(s, 'recheckTurn')) % 4 === 0) {
      if (!s.flags.navRechecking) s = setCounter(s, 'recheckTurn', s.turn);
      s = setFlag(s, 'navRechecking');
      r.push(line('helm', s.turn === c(s, 'recheckTurn') ? 'navRechecking' : 'navStillRechecking', s));
    }
    return s;
  }
  if (s.turn <= c(s, 'restUntil')) return s;
  if (s.flags.restAsked && !s.flags.restDecided && s.turn > c(s, 'restAskedAt') + 1) {
    s = setFlag(s, 'restDecided');
    s = setFlag(s, 'oseiRelieved');
    s = setCounter(s, 'restUntil', s.turn + 1);
    r.push(line('medical', 'oseiRelieves', s));
    return s;
  }
  if (morale(s) < FRAYING && s.turn % 2 === 1) {
    if (!s.flags.slowNoted) {
      s = setFlag(s, 'slowNoted');
      r.push(line('helm', 'plotSlow', s));
    }
    return s;
  }
  s = setCounter(s, 'plot', c(s, 'plot') + 1);
  if (c(s, 'plot') === 2 && !s.flags.restAsked && v.plotNeed > 2) {
    s = setFlag(s, 'restAsked');
    s = setCounter(s, 'restAskedAt', s.turn);
    r.push(line('medical', 'navTired', s));
    return s;
  }
  if (c(s, 'plot') >= v.plotNeed) {
    s = revealFact(s, 'position');
    s = setFlag(s, 'plotting', false);
    if (s.flags.navOverruled) s = setFlag(s, 'fixFlawed');
    r.push(line('helm', 'fixFound', s));
  }
  return s;
}

function launchTick(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  const t = s.turn;
  if (!s.flags.launchOut) return s;
  if (v.pilot === 'eager' && s.flags.launchOnBaseline && !s.flags.askedFurther && t === c(s, 'launchAt') - 1) {
    s = setFlag(s, 'askedFurther');
    r.push(line('hartwell', 'hartwellAsksFurther', s));
    return s;
  }
  if (s.flags.launchRisked && !s.flags.launchLost && t <= c(s, 'lostUntil')) {
    s = setFlag(s, 'launchLost');
    s = lift(s, -8);
    r.push(line('comms', 'launchSilent', s));
    return s;
  }
  if (s.flags.launchLost && !s.flags.launchFound && t > c(s, 'lostUntil')) {
    s = setFlag(s, 'launchFound');
    s = lift(s, 3);
    r.push(line('hartwell', 'launchHeardAgain', s));
  }
  if (t >= c(s, 'launchAt')) {
    s = setFlag(s, 'launchOut', false);
    s = setFlag(s, 'launchBack');
    if (s.flags.launchOnRelay) {
      s = setFlag(s, 'launchOnRelay', false);
      s = setFlag(s, 'launchRelay');
      r.push(line('hartwell', v.reach === 'none' ? 'relayNothing' : 'relayInPlace', s));
      if (s.flags.callFailed && !c(s, 'answerAt')) s = resend(s, r);
    } else {
      s = setFlag(s, 'launchOnBaseline', false);
      s = setFlag(s, 'baselineDone');
      if (!refKnown(s)) {
        s = revealFact(s, 'reference');
        r.push(line('sensors', `baseline_${v.reference}`, s));
      } else r.push(line('hartwell', 'baselineSpare', s));
    }
  }
  return s;
}

function callTick(s: WorldState, r: Report[]): WorldState {
  const t = s.turn;
  if (c(s, 'answerAt') && t >= c(s, 'answerAt') && !s.flags.heronAnswered) {
    s = setFlag(s, 'heronAnswered');
    s = patchShip(s, 'cruiser', { detected: true, scanLevel: 1 });
    s = lift(s, 10);
    if (s.flags.callPositioned && fixKnown(s)) {
      s = setCounter(s, 'arriveAt', t + tv(s).eta);
      r.push(line('quintero', 'quinteroAnswersFix', s));
    } else {
      s = setFlag(s, 'heronWaiting');
      r.push(line('quintero', 'quinteroAnswersBlind', s));
    }
    return s;
  }
  if (c(s, 'arriveAt') && t >= c(s, 'arriveAt')) {
    if (morale(s) >= FRAYING) return end(s, 'endCall', r, 'heronArrives', 'quintero');
    s = setFlag(s, 'rescuedBroken');
    return end(s, 'endCost', r, 'heronArrivesBroken', 'quintero');
  }
  return s;
}

function crewTick(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  const t = s.turn;
  const m0 = morale(s);
  // The wear of being lost: less once the crew has what it needs, and slower once it is numb.
  let wear = needMet(s) ? 1 : v.wear;
  if (m0 < FRAYING) wear = t % 2 === 0 ? 1 : 0;
  s = lift(s, -wear);
  // A comforting lie, found out.
  if (c(s, 'lieAt') && t >= c(s, 'lieAt') && !s.flags.lieFound) {
    const k = c(s, 'lieKind');
    const nowTrue = (k === 1 && c(s, 'arriveAt') > 0) || (k === 2 && fixKnown(s));
    if (!nowTrue) {
      s = setFlag(s, 'lieFound');
      s = lift(s, -25);
      r.push(line('ashdown', `lieFound_${k || 1}`, s));
    } else s = setCounter(s, 'lieAt', 0);
  }
  // The ration cut.
  if (t === v.rationAt && !s.flags.rationsDecided) {
    s = setFlag(s, 'rationAsked');
    r.push(line('engineering', 'rationsNeeded', s));
  }
  if (t === v.rationAt + 3 && !s.flags.rationsDecided) {
    s = setFlag(s, 'rationsDecided');
    s = setFlag(s, 'rationsSilent');
    s = lift(s, -6);
    r.push(line('engineering', 'rationsQuiet', s));
  }
  if (s.flags.rationsNone && t === c(s, 'rationTurn') + 6) {
    s = lift(s, -10);
    r.push(line('engineering', 'rationsShort', s));
  }
  // Trouble below decks.
  if (!s.flags.incident && ((t >= v.incidentAt && morale(s) < 50) || (t >= 6 && morale(s) < 30))) {
    s = setFlag(s, 'incident');
    s = setCounter(s, 'incidentTurn', t);
    r.push(line('xo', 'incidentReported', s));
  } else if (s.flags.incident && !s.flags.incidentClosed && t === c(s, 'incidentTurn') + 3) {
    s = setFlag(s, 'incidentClosed');
    s = setFlag(s, 'incidentIgnored');
    s = lift(s, -6);
    r.push(line('xo', 'incidentFestered', s));
  }
  // The petition.
  if (!s.flags.petition && !s.flags.toldFix && ((t >= v.petitionAt) || (t >= 6 && morale(s) < 28))) {
    s = setFlag(s, 'petition');
    s = setCounter(s, 'petitionTurn', t);
    r.push(line('xo', 'petitionArrives', s));
  } else if (s.flags.petition && !s.flags.petitionClosed && t === c(s, 'petitionTurn') + 3) {
    s = setFlag(s, 'petitionClosed');
    s = setFlag(s, 'petitionIgnored');
    s = lift(s, -6);
    r.push(line('ashdown', 'petitionUnanswered', s));
  }
  // Where the crew is now.
  const m = morale(s);
  if (m < STEADY && m0 >= STEADY && !s.flags.warnStrained) {
    s = setFlag(s, 'warnStrained');
    r.push(line('xo', 'moraleStrained', s));
  }
  if (m < FRAYING && !s.flags.warnFraying) {
    s = setFlag(s, 'warnFraying');
    r.push(line('medical', 'moraleFraying', s));
  }
  if (m < 10 && m > 0 && !s.flags.warnBreaking) {
    s = setFlag(s, 'warnBreaking');
    r.push(line('ashdown', 'moraleBreaking', s));
  }
  if (m <= 0) return end(s, 'endDivided', r, 'shipDivided', 'xo');
  return s;
}

function clockTick(s: WorldState, r: Report[]): WorldState {
  const v = tv(s);
  if (s.turn === v.endAt - 3) r.push(line('xo', 'endSoon', s));
  if (s.turn >= v.endAt) {
    if (fixKnown(s) && morale(s) >= FRAYING) return end(s, 'endHolding', r, 'holding', 'xo');
    return end(s, 'endLost', r, 'lost', 'xo');
  }
  return s;
}
