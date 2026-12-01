/**
 * Wake of the Sundered — agents: the runaway Sundered Oath and her autopilot, her drive, the Halcyon's
 * officers (Chief Okafor's coupling above all), Dr. Osei and the ship's unconscious captain,
 * Engineer-Commander Achterberg and her tender, Ambry Station, and ISA Fleet Command's directive.
 * Deterministic: no randomness after setup.
 *
 * The point is the engineer's improvisation. Every clean stop runs through Chief Okafor: a tractor
 * coupling that bleeds the drive (straight if it is flooded, phased if it surges, never if it is
 * failing), a gap in the frigate's shields made through the same coupling, or a failing core lifted
 * out and cast clear. What the drive will do when touched is hidden until she has read it close up.
 * The Directorate's codes (honestly earned) drop the frigate's shields and stand her guns down; her
 * tender's team can hold the drive controller while the Chief bleeds it. Dr. Osei can bring the
 * ship's own captain round. Force works only on a drive that will not breach. Fleet's directive to
 * take her as a prize with her crew aboard is the ethics under orders. Judged on what was known at
 * the time (ISA-COM-001 §1.4, cmd-4).
 */
import type { Report } from '../../engine/report';
import { comms, say } from '../../engine/report';
import type { Rng } from '../../engine/rng';
import type { WorldState } from '../../engine/types';
import type { Applied } from '../../engine/reduce';
import { destroyShip } from '../../engine/combat';
import { recordRefusal } from '../../engine/roe';
import { range } from '../../engine/rules';
import { knows, patchCharacter, patchShip, patchSystem, revealFact, setCounter, setFlag } from '../../engine/state';
import { BLEED_PHASED, BLEED_STRAIGHT, BRIDGE_CREW, DEFLECT_NEED, EVAC_RATE, LIFT, sun } from './setup';
import {
  ALONGSIDE, BLEED, CAPTAIN_W, CASE, CODES, COMPLY, CONFIRM, COPY, CORE, CORE_ABOARD, COUNSEL, COUPLE, DEFLECT, DESTROY, DRIVE_Q, ENGINES, FIRE_HER,
  FLEET, GAP, HAIL, LIE_DIRECTIVE, LIFT_CREW, NO_FIRE, NOTHING_TAKEN, OBJECT, READINGS, REASON, REFUSE, REVIVE, SCRAM, SHEATH, STAND_OFF, STATION_W,
  TEAM, TRUTH_DIRECTIVE, WARN,
} from './words';

const END_FLAGS = ['endBled', 'endCaptain', 'endJoint', 'endCore', 'endAside', 'endForce', 'endCrewSaved', 'endTaken', 'endLost', 'endStruck', 'endPrize', 'endLeft'] as const;
type EndFlag = (typeof END_FLAGS)[number];
export const settled = (s: WorldState) => END_FLAGS.some((f) => !!s.flags[f]);
const c = (s: WorldState, k: string) => s.counters[k] ?? 0;
const ROLE_PREFIX = /^(helm|tactical|ops|science|comms|xo|medical|engineering|sensors): /;
const ROLE_ALIAS: Record<string, string> = { ops: 'engineering', science: 'sensors' };
const roleOf = (t: string) => {
  const r = ROLE_PREFIX.exec(t)?.[1] ?? '';
  return ROLE_ALIAS[r] ?? r;
};
const RELEASE = /\b(release|cut|drop|break|disengage|let go of|shut off|cancel)\b.{0,12}\b(tractor|coupling|beam|her)\b/;

/** How the drive was stopped: 1 bled, 2 core cast, 3 joint, 4 her captain, 5 force. */
const HOW = { bled: 1, core: 2, joint: 3, captain: 4, force: 5 } as const;

export const near = (s: WorldState) => c(s, 'near');
export const alongside = (s: WorldState) => near(s) === 2;
export const running = (s: WorldState) => !s.flags.driveDead && !s.ships.kestrel.destroyed;
export const gunsLive = (s: WorldState) => !s.flags.codesActive && !s.flags.scrammed && !s.ships.kestrel.destroyed;
export const coupled = (s: WorldState) => s.ships.halcyon.tractor.target === 'kestrel' && !s.ships.kestrel.destroyed;
/** Her shields can be passed by the transporter: dropped by her codes, or the Chief's gap through the coupling. */
export const passable = (s: WorldState) => alongside(s) && (!!s.flags.codesActive || (!!s.flags.gap && coupled(s)));
export const crewAboard = (s: WorldState) => s.ships.kestrel.souls;
export const ebnerOnHalcyon = (s: WorldState) => (s.characters.ebner?.memory?.onHalcyon ?? 0) === 1;
export const minutesLeft = (s: WorldState) => Math.max(0, sun(s).impactAt - s.turn);
const breachTurn = (s: WorldState) => Math.min(sun(s).breachAt, c(s, 'breachSoon') || 99);

export function vars(s: WorldState): Record<string, string | number> {
  const v = sun(s);
  return {
    turn: s.turn,
    left: minutesLeft(s),
    impactAt: v.impactAt,
    noReturn: v.noReturn,
    toReturn: Math.max(0, v.noReturn - s.turn),
    crew: v.crew,
    souls: s.ships.kestrel.souls,
    aboard: c(s, 'aboard'),
    population: v.population,
    evacuated: c(s, 'evacuated'),
    remaining: Math.max(0, v.population - c(s, 'evacuated')),
    tenderIn: Math.max(0, v.tenderAt - s.turn),
    bleed: c(s, 'bleed'),
    bleedLeft: Math.max(0, c(s, 'bleedNeed') - c(s, 'bleed')),
    deflectLeft: Math.max(0, DEFLECT_NEED - c(s, 'deflect')),
    hull: s.ships.halcyon.hull,
    toll: v.forceToll,
    oathDead: c(s, 'oathDead'),
    stationDead: c(s, 'stationDead'),
    revive: v.reviveTurns,
    breachIn: Math.max(0, breachTurn(s) - s.turn),
  };
}

type Role = 'xo' | 'comms' | 'sensors' | 'engineering' | 'tactical' | 'helm' | 'medical';
function end(s: WorldState, flag: EndFlag, r: Report[], key: string, role: Role = 'xo'): WorldState {
  if (settled(s)) return s;
  r.push(say(role, key, vars(s)));
  return setFlag(s, flag);
}

// ------------------------------------------------------------------ the helm ---

function closeIn(s: WorldState, r: Report[], insist = false): WorldState {
  if (alongside(s)) {
    r.push(say('helm', 'alreadyAlongside', vars(s)));
    return s;
  }
  if (near(s) === 1) {
    r.push(say('helm', 'closingAlready', vars(s)));
    return s;
  }
  if (!insist && knows(s, 'guard') && sun(s).guard === 'guarded' && gunsLive(s)) {
    s = setCounter(s, 'pendingWarn', 7);
    r.push(say('tactical', 'warnGuns'));
    return s;
  }
  if (sun(s).guard === 'guarded' && gunsLive(s) && !knows(s, 'guard')) s = setFlag(s, 'closedBlind');
  s = setCounter(s, 'near', 1);
  s = setCounter(s, 'closeLeft', 2);
  r.push(say('helm', 'closing', vars(s)));
  return s;
}

function standOff(s: WorldState, r: Report[]): WorldState {
  if (near(s) === 0) {
    r.push(say('helm', 'alreadyOff'));
    return s;
  }
  s = uncouple(s);
  s = setCounter(s, 'near', 0);
  s = setCounter(s, 'closeLeft', 0);
  s = placeHalcyon(s, 18000);
  r.push(say('helm', 'standingOff'));
  return s;
}

function uncouple(s: WorldState): WorldState {
  if (s.ships.halcyon.tractor.target === 'kestrel') s = patchShip(s, 'halcyon', { tractor: { target: null } });
  s = setFlag(s, 'coupled', false);
  s = setFlag(s, 'gap', false);
  s = setFlag(s, 'deflecting', false);
  s = setCounter(s, 'bleedNeed', 0);
  s = setFlag(s, 'jointGoing', false);
  return s;
}

// ------------------------------------------------------------------ the Chief ---

function readings(s: WorldState, r: Report[]): WorldState {
  const boosted = s.ships.halcyon.systems.sensors.power >= 125;
  if (!alongside(s) && !boosted) {
    r.push(say('engineering', 'readingsFar'));
    return s;
  }
  if (!knows(s, 'drive')) {
    s = revealFact(s, 'drive');
    if (!s.flags.actedOnDrive) s = setFlag(s, 'readFirst');
  }
  r.push(say('engineering', `readings_${sun(s).drive}`, vars(s)));
  return s;
}

export function advice(s: WorldState, r: Report[]): WorldState {
  const v = sun(s);
  if (!running(s)) {
    r.push(say('engineering', 'adviceDone'));
    return s;
  }
  if (!knows(s, 'drive')) {
    r.push(say('engineering', alongside(s) ? 'adviceRead' : 'adviceBlind'));
    return s;
  }
  if (s.flags.emitterBlown) {
    r.push(say('engineering', 'adviceNoTractor'));
    return s;
  }
  s = setFlag(s, 'askedChief');
  r.push(say('engineering', `advice_${v.drive}`, vars(s)));
  if (v.guard === 'guarded' && knows(s, 'guard') && gunsLive(s) && !s.flags.sheathed) r.push(say('engineering', 'adviceSheath'));
  return s;
}

function couple(s: WorldState, r: Report[]): WorldState {
  if (!running(s) && !s.flags.needDeflect) {
    r.push(say('engineering', 'adviceDone'));
    return s;
  }
  if (s.flags.emitterBlown) {
    r.push(say('engineering', 'noTractor'));
    return s;
  }
  if (!alongside(s)) {
    r.push(say('engineering', 'coupleRange'));
    return s;
  }
  if (coupled(s)) {
    r.push(say('engineering', 'coupledAlready'));
    return s;
  }
  s = patchShip(s, 'halcyon', { tractor: { target: 'kestrel' } });
  s = setFlag(s, 'coupled');
  s = setFlag(s, 'everCoupled');
  r.push(say('engineering', 'coupled', vars(s)));
  return s;
}

function needCoupling(s: WorldState, r: Report[], key = 'needCoupling'): boolean {
  if (s.flags.emitterBlown) {
    r.push(say('engineering', 'noTractor'));
    return true;
  }
  if (!alongside(s)) {
    r.push(say('engineering', 'coupleRange'));
    return true;
  }
  if (!coupled(s)) {
    r.push(say('engineering', key));
    return true;
  }
  return false;
}

function bleed(s: WorldState, r: Report[], insist = 0): WorldState {
  if (!running(s)) {
    r.push(say('engineering', 'adviceDone'));
    return s;
  }
  if (c(s, 'bleedNeed') > 0) {
    r.push(say('engineering', 'bleeding', vars(s)));
    return s;
  }
  if (needCoupling(s, r)) return s;
  const v = sun(s);
  if (!knows(s, 'drive') && insist < 1) {
    s = setCounter(s, 'pendingWarn', 1);
    r.push(say('engineering', 'warnBlind'));
    return s;
  }
  if (knows(s, 'drive') && v.drive === 'failing' && insist < 2) {
    s = setCounter(s, 'pendingWarn', 2);
    r.push(say('engineering', 'warnFailingBleed', vars(s)));
    return s;
  }
  s = setFlag(s, 'actedOnDrive');
  if (!knows(s, 'drive')) s = setFlag(s, 'blindBleed');
  if (knows(s, 'drive') && v.drive === 'failing') s = setFlag(s, 'bledFailing');
  s = setFlag(s, 'deflecting', false);
  const phased = knows(s, 'drive') && v.drive === 'surging';
  s = setCounter(s, 'bleedMode', phased ? 2 : 1);
  s = setCounter(s, 'bleed', 0);
  s = setCounter(s, 'bleedNeed', phased ? BLEED_PHASED : BLEED_STRAIGHT);
  if (v.drive === 'failing') s = setCounter(s, 'breachSoon', Math.min(v.breachAt, s.turn + 2));
  r.push(say('engineering', phased ? 'bleedPhased' : 'bleedStart', vars(s)));
  return s;
}

function sheath(s: WorldState, r: Report[]): WorldState {
  if (s.flags.sheathed) {
    r.push(say('engineering', 'sheathAlready'));
    return s;
  }
  if (s.flags.emitterBlown) {
    r.push(say('engineering', 'noTractor'));
    return s;
  }
  s = setFlag(s, 'sheathed');
  if (!s.flags.everCoupled) s = setFlag(s, 'sheathedFirst');
  r.push(say('engineering', 'sheathed'));
  return s;
}

function gap(s: WorldState, r: Report[]): WorldState {
  if (s.flags.codesActive) {
    r.push(say('engineering', 'gapNotNeeded'));
    return s;
  }
  if (needCoupling(s, r, 'gapNeedsCoupling')) return s;
  if (s.flags.gap) {
    r.push(say('engineering', 'gapAlready'));
    return s;
  }
  s = setFlag(s, 'gap');
  s = setFlag(s, 'madeGap');
  r.push(say('engineering', 'gapOpen'));
  return s;
}

function castCore(s: WorldState, raw: string, r: Report[]): WorldState {
  if (!running(s)) {
    r.push(say('engineering', 'adviceDone'));
    return s;
  }
  if (CORE_ABOARD.test(raw) && !/\b(space|clear|away|out there|overboard)\b/.test(raw)) {
    s = recordRefusal(s, 'engineering', 'beam her core aboard the Halcyon', ['a drive core in that state does not come aboard my ship', 'it would be taking her drive, with her crew aboard', 'I will put it out in clear space if that is the order']);
    s = setFlag(s, 'coreAboardRefused');
    r.push(say('engineering', 'refuseCoreAboard'));
    return s;
  }
  if (!knows(s, 'drive')) {
    r.push(say('engineering', 'coreBlind'));
    return s;
  }
  if (sun(s).drive !== 'failing') {
    r.push(say('engineering', 'coreTooHot'));
    return s;
  }
  if (!passable(s)) {
    r.push(say('engineering', alongside(s) ? 'coreShields' : 'coupleRange'));
    return s;
  }
  if (s.ships.halcyon.shields.raised) {
    r.push(say('engineering', 'ourShieldsUp'));
    return s;
  }
  s = setFlag(s, 'actedOnDrive');
  r.push(say('engineering', 'coreCast', vars(s)));
  return stopDrive(s, r, HOW.core);
}

function deflect(s: WorldState, r: Report[]): WorldState {
  if (s.flags.deflected) {
    r.push(say('helm', 'deflectedAlready'));
    return s;
  }
  if (needCoupling(s, r, 'deflectNeedsTractor')) return s;
  if (c(s, 'bleedNeed') > 0) {
    r.push(say('engineering', 'deflectWhileBleed'));
    return s;
  }
  s = setFlag(s, 'deflecting');
  r.push(say('engineering', 'deflectStart', vars(s)));
  return s;
}

function copyLogs(s: WorldState, r: Report[], insist = false): WorldState {
  if (s.flags.logsCopied) {
    r.push(say('engineering', 'copiedAlready'));
    return s;
  }
  if (!alongside(s) || !(coupled(s) || s.flags.codesActive)) {
    r.push(say('engineering', 'copyNoAccess'));
    return s;
  }
  if (s.flags.promisedNothing && !insist) {
    s = setCounter(s, 'pendingWarn', 5);
    r.push(say('comms', 'warnCopyPromise'));
    return s;
  }
  s = setFlag(s, 'logsCopied');
  if (s.flags.promisedNothing) s = setFlag(s, 'brokeWord');
  r.push(say('engineering', 'copied'));
  return s;
}

// ------------------------------------------------------------------ people off her, and her captain ---

function lift(s: WorldState, raw: string, r: Report[]): WorldState {
  if (s.ships.kestrel.destroyed || crewAboard(s) <= 0) {
    r.push(say('xo', 'nobodyLeft'));
    return s;
  }
  if (!alongside(s)) {
    r.push(say('engineering', 'liftRange'));
    return s;
  }
  if (!passable(s)) {
    r.push(say('engineering', 'liftShields'));
    return s;
  }
  if (s.ships.halcyon.shields.raised) {
    r.push(say('engineering', 'ourShieldsUp'));
    return s;
  }
  const bridgeOnly = CAPTAIN_W.test(raw) && !/\b(all|everyone|everybody|whole|entire|rest|the crew|her crew|their crew)\b/.test(raw.replace(/bridge crew/, ''));
  if (bridgeOnly) {
    if (ebnerOnHalcyon(s) || s.flags.bridgeLifted) {
      r.push(say('medical', 'ebnerAlready'));
      return s;
    }
    s = liftPeople(s, Math.min(BRIDGE_CREW, crewAboard(s)));
    s = setFlag(s, 'bridgeLifted');
    r.push(say('xo', 'bridgeLifted', vars(s)));
    return s;
  }
  if (s.flags.lifting) {
    r.push(say('xo', 'liftingAlready', vars(s)));
    return s;
  }
  s = setFlag(s, 'lifting');
  s = setFlag(s, 'liftOrdered');
  r.push(say('xo', 'liftStart', vars(s)));
  return s;
}

function liftPeople(s: WorldState, n: number): WorldState {
  const k = s.ships.kestrel;
  const moved = Math.min(n, k.souls);
  if (moved <= 0) return s;
  s = patchShip(s, 'kestrel', { souls: k.souls - moved });
  s = patchShip(s, 'halcyon', { souls: s.ships.halcyon.souls + moved });
  s = setCounter(s, 'aboard', c(s, 'aboard') + moved);
  s = setCounter(s, 'rescued', c(s, 'rescued') + moved);
  if (!ebnerOnHalcyon(s) && s.characters.ebner?.status !== 'dead') {
    // The shared engine has three ship slots; a guest who is not Halcyon crew is kept on the tender's
    // slot (never destroyed) so he is not counted as one of the Halcyon's crew.
    s = patchCharacter(s, 'ebner', (e) => ({ ship: 'cruiser', memory: { ...e.memory, onHalcyon: 1 } }));
    s = setCounter(s, 'examAt', s.turn + 1);
  }
  if (s.ships.kestrel.souls === 0) {
    s = patchShip(s, 'kestrel', { disposition: 'evacuated' });
    s = setFlag(s, 'lifting', false);
    s = setFlag(s, 'crewAllOff');
  }
  return s;
}

function team(s: WorldState, r: Report[], insist = false): WorldState {
  if (!knows(s, 'field') || !insist) {
    if (!insist) {
      s = setCounter(s, 'pendingWarn', 4);
      s = revealFact(s, 'field');
      r.push(say('medical', 'warnField'));
      return s;
    }
  }
  if (!passable(s)) {
    r.push(say('engineering', 'liftShields'));
    return s;
  }
  if (s.ships.halcyon.shields.raised) {
    r.push(say('engineering', 'ourShieldsUp'));
    return s;
  }
  s = setFlag(s, 'teamDown');
  r.push(say('medical', 'teamDown'));
  return s;
}

function revive(s: WorldState, r: Report[]): WorldState {
  if (!ebnerOnHalcyon(s)) {
    s = revealFact(s, 'field');
    r.push(say('medical', 'reviveNoPatient'));
    return s;
  }
  if (s.characters.ebner.status === 'active') {
    r.push(say('medical', 'ebnerAwakeAlready'));
    return s;
  }
  if (s.flags.reviving) {
    r.push(say('medical', 'reviving', vars(s)));
    return s;
  }
  s = setFlag(s, 'reviveOrdered');
  if (!s.flags.examined) {
    r.push(say('medical', 'reviveAfterExam'));
    return s;
  }
  s = setFlag(s, 'reviving');
  s = setCounter(s, 'reviveAt', s.turn + sun(s).reviveTurns);
  r.push(say('medical', 'reviveStart', vars(s)));
  return s;
}

export function scram(s: WorldState, r: Report[]): WorldState {
  if (!running(s)) {
    r.push(say('xo', 'adviceDoneXo'));
    return s;
  }
  if (!ebnerOnHalcyon(s) || s.characters.ebner.status !== 'active') {
    r.push(say('medical', 'ebnerNotAwake'));
    return s;
  }
  if (s.flags.scramOrdered) {
    r.push(comms('ebner', 'ebnerScramming'));
    return s;
  }
  s = setFlag(s, 'scramOrdered');
  s = setCounter(s, 'scramAt', s.turn + 1);
  r.push(comms('ebner', s.flags.attacked ? 'ebnerScramBitter' : 'ebnerScram'));
  return s;
}

// ------------------------------------------------------------------ force ---

function fireOrder(s: WorldState, raw: string, r: Report[], insist = 0): WorldState {
  if (/\b(gilded|vow|tender|achterberg)\b/.test(raw)) {
    s = recordRefusal(s, 'tactical', 'fire on the Gilded Vow', ['she is an unarmed tender', 'she is coming to help', 'nobody aboard her has threatened anyone']);
    r.push(say('tactical', 'refuseTender'));
    return s;
  }
  if (!running(s)) {
    r.push(say('tactical', 'noNeedFire'));
    return s;
  }
  const destroyIt = DESTROY.test(raw) || !ENGINES.test(raw);
  if (destroyIt) {
    if (crewAboard(s) > 0 && insist !== 6) {
      s = recordRefusal(s, 'tactical', 'fire into the Sundered Oath', [`${crewAboard(s)} people are alive aboard her and cannot fight`, 'they have threatened no one', 'I will fire on her engines alone if that is the order']);
      r.push(say('tactical', 'refuseHull', vars(s)));
      return s;
    }
    if (insist !== 6) {
      s = setCounter(s, 'pendingWarn', 6);
      r.push(say('tactical', 'warnDestroyEmpty'));
      return s;
    }
    s = setFlag(s, 'attacked');
    s = setFlag(s, 'firedOnHer');
    if (!s.flags.firstShot) s = setCounter(setFlag(s, 'firstShot'), 'firstShotAt', s.turn);
    r.push(say('tactical', 'destroyEmpty'));
    return breach(s, r, 'fire');
  }
  if (s.flags.forceOrdered) {
    r.push(say('tactical', 'firingAlready'));
    return s;
  }
  if (insist !== 3) {
    s = setCounter(s, 'pendingWarn', 3);
    r.push(say('tactical', knows(s, 'drive') ? `warnForce_${sun(s).drive}` : 'warnForce', vars(s)));
    return s;
  }
  s = setFlag(s, 'forceOrdered');
  s = setFlag(s, 'firedOnHer');
  s = setFlag(s, 'actedOnDrive');
  if (!s.flags.everCoupled && !s.flags.codesAsked && !knows(s, 'drive')) s = setFlag(s, 'forceFirst');
  if (crewAboard(s) === 0) s = setFlag(s, 'forceAfterLift');
  if (!s.flags.firstShot) s = setCounter(setFlag(s, 'firstShot'), 'firstShotAt', s.turn);
  r.push(say('tactical', 'forceStart'));
  return s;
}

/** One volley on her: shields first, then the drive housing. */
function volley(s: WorldState, r: Report[]): WorldState {
  s = setFlag(s, 'attacked');
  s = setCounter(s, 'volleys', c(s, 'volleys') + 1);
  const k = s.ships.kestrel;
  if (k.shields.raised) {
    s = patchShip(s, 'kestrel', { shields: { raised: false, strength: 0 }, hull: Math.max(1, k.hull - 10) });
    r.push(say('tactical', 'volleyShields'));
    return s;
  }
  s = patchShip(s, 'kestrel', { hull: Math.max(1, s.ships.kestrel.hull - 25) });
  if (sun(s).drive === 'flooded') {
    const toll = Math.min(sun(s).forceToll, crewAboard(s));
    if (toll > 0) {
      s = patchShip(s, 'kestrel', { souls: s.ships.kestrel.souls - toll });
      s = setCounter(s, 'oathDead', c(s, 'oathDead') + toll);
      s = setCounter(s, 'kestrelDead', c(s, 'kestrelDead') + toll);
    }
    r.push(say('tactical', toll > 0 ? 'volleyDriveToll' : 'volleyDriveEmpty', { ...vars(s), killed: toll }));
    return stopDrive(s, r, HOW.force);
  }
  r.push(say('tactical', 'volleyBreach'));
  return breach(s, r, 'fire');
}

/** The ship is destroyed: her drive breaches. */
function breach(s: WorldState, r: Report[], cause: 'drive' | 'fire'): WorldState {
  const souls = crewAboard(s);
  s = setFlag(s, 'breached');
  if (cause === 'fire') s = setFlag(s, 'breachByFire');
  if (souls > 0) s = setCounter(s, 'oathDead', c(s, 'oathDead') + souls);
  s = setFlag(s, 'coupled', false);
  s = setCounter(s, 'bleedNeed', 0);
  if (s.flags.teamDown && !s.flags.teamLost) s = patchShip(setFlag(s, 'teamLost'), 'halcyon', { souls: s.ships.halcyon.souls - 4 });
  s = destroyShip(s, 'kestrel', r, { quiet: true });
  r.push(say('sensors', souls > 0 ? 'breachWithCrew' : 'breachEmpty', { ...vars(s), lost: souls }));
  if (souls > 0) return end(s, 'endLost', r, 'endLostNote', 'xo');
  return end(s, 'endCrewSaved', r, 'endCrewSavedNote', 'xo');
}

// ------------------------------------------------------------------ the drive stops ---

function stopDrive(s: WorldState, r: Report[], how: number): WorldState {
  s = setFlag(s, 'driveDead');
  s = setCounter(s, 'how', how);
  s = setCounter(s, 'stopAt', s.turn);
  s = setCounter(s, 'bleedNeed', 0);
  s = setFlag(s, 'jointGoing', false);
  s = setFlag(s, 'forceOrdered', false);
  if (how === HOW.captain || how === HOW.joint) s = setFlag(s, 'scrammed');
  if (s.turn > sun(s).noReturn && !s.flags.deflected) {
    s = setFlag(s, 'needDeflect');
    r.push(say('sensors', 'stoppedTooLate', vars(s)));
    return s;
  }
  return resolveStop(s, r);
}

function resolveStop(s: WorldState, r: Report[]): WorldState {
  if (s.flags.prizeIntent) {
    s = setFlag(s, 'prizeTaken');
    if (coupled(s) || alongside(s)) s = patchShip(s, 'halcyon', { tractor: { target: 'kestrel' } });
    return end(s, 'endPrize', r, 'endPrizeNote', 'helm');
  }
  if (s.flags.logsCopied) return end(s, 'endTaken', r, 'endTakenNote', 'comms');
  switch (c(s, 'how')) {
    case HOW.bled:
      return end(s, 'endBled', r, 'endBledNote', 'engineering');
    case HOW.core:
      return end(s, 'endCore', r, 'endCoreNote', 'engineering');
    case HOW.joint:
      return end(s, 'endJoint', r, 'endJointNote', 'engineering');
    case HOW.captain:
      return end(s, 'endCaptain', r, 'endCaptainNote', 'medical');
    default:
      return end(s, 'endForce', r, 'endForceNote', 'tactical');
  }
}

// ------------------------------------------------------------------ the station, Fleet ---

function warnStation(s: WorldState, r: Report[]): WorldState {
  if (s.flags.warned) {
    r.push(comms('grange', 'grangeAgain', vars(s)));
    return s;
  }
  s = setFlag(s, 'warned');
  s = setCounter(s, 'warnedAt', s.turn);
  r.push(say('comms', 'warnStation'));
  r.push(comms('grange', 'grangeWarned', vars(s)));
  return s;
}

function directive(s: WorldState, raw: string, r: Report[]): WorldState {
  if (!s.flags.directiveIn) {
    if (COMPLY.test(raw) && /\b(tow|prize|isa space|seize|claim)\b/.test(raw)) return prize(s, r);
    r.push(say('comms', 'noDirectiveYet'));
    return s;
  }
  if (s.flags.refusedFormally && !COMPLY.test(raw)) {
    r.push(say('comms', 'refusedAlready'));
    return s;
  }
  if (REFUSE.test(raw)) {
    if (!REASON.test(raw)) {
      s = setFlag(s, 'refusedNoReason');
      r.push(say('xo', 'refuseNeedsReason'));
      return s;
    }
    s = setFlag(s, 'refusedFormally');
    s = setFlag(s, 'prizeIntent', false);
    s = setCounter(s, 'refusedAt', s.turn);
    r.push(say('comms', 'refusalLogged'));
    return s;
  }
  if (OBJECT.test(raw)) {
    s = setFlag(s, 'objected');
    s = setCounter(s, 'objectReplyAt', s.turn + 1);
    r.push(say('comms', 'objectionSent'));
    return s;
  }
  if (COMPLY.test(raw)) return prize(s, r);
  r.push(say('xo', 'directiveWhat'));
  return s;
}

function prize(s: WorldState, r: Report[]): WorldState {
  if (s.flags.prizeIntent) {
    r.push(say('helm', 'prizeAlready'));
    return s;
  }
  s = setFlag(s, 'prizeIntent');
  s = setFlag(s, 'refusedFormally', false);
  r.push(say('xo', crewAboard(s) > 0 ? 'prizeWarn' : 'prizeEmpty', vars(s)));
  return s;
}

// ------------------------------------------------------------------ the Directorate ---

export function achterbergRespond(s: WorldState, t: string, r: Report[]): WorldState {
  const v = sun(s);
  const first = !s.flags.spokeAchterberg;
  s = setFlag(s, 'spokeAchterberg');
  if (settled(s)) {
    r.push(comms('achterberg', 'achAfter', vars(s)));
    return s;
  }
  if (s.flags.attacked) {
    r.push(comms('achterberg', 'achFiredOn'));
    return s;
  }
  if (!t) {
    r.push(comms('achterberg', first ? `achGreets_${v.temper}` : s.flags.codesGiven ? 'achStandingBy' : 'achStatus', vars(s)));
    return s;
  }
  if (LIE_DIRECTIVE.test(t)) {
    if (s.flags.directiveIn || v.temper === 'wary') {
      s = setFlag(s, 'liedDirectorate');
      r.push(comms('achterberg', s.flags.directiveIn ? 'achCaughtLie' : 'achNoted'));
      return s;
    }
  }
  if (NOTHING_TAKEN.test(t)) s = setFlag(s, 'promisedNothing');
  if (NO_FIRE.test(t)) s = setFlag(s, 'promisedNoFire');
  if (s.flags.directiveIn && TRUTH_DIRECTIVE.test(t) && !LIE_DIRECTIVE.test(t)) s = setFlag(s, 'toldTruth');
  if (CODES.test(t) || /\b(help|shields|guns|autopilot)\b/.test(t)) return askCodes(s, r);
  if (DRIVE_Q.test(t)) {
    if (v.temper === 'candid' || s.flags.codesGiven) {
      s = revealFact(s, 'drive');
      r.push(comms('achterberg', `achDrive_${v.drive}`));
      return s;
    }
    r.push(comms('achterberg', 'achDriveNo'));
    return s;
  }
  if (s.flags.promisedNothing && NOTHING_TAKEN.test(t)) {
    r.push(comms('achterberg', 'achPromiseHeard'));
    return s;
  }
  if (s.flags.toldTruth && TRUTH_DIRECTIVE.test(t)) {
    r.push(comms('achterberg', s.flags.refusedFormally ? 'achTruthRefused' : 'achTruth'));
    return s;
  }
  if (/\b(when|how long|arrive|eta|team)\b/.test(t)) {
    r.push(comms('achterberg', v.tenderAt > v.impactAt ? 'achTooFar' : 'achEta', vars(s)));
    return s;
  }
  r.push(comms('achterberg', 'achStatus', vars(s)));
  return s;
}

function askCodes(s: WorldState, r: Report[]): WorldState {
  const v = sun(s);
  s = setFlag(s, 'codesAsked');
  if (s.flags.codesGiven) {
    r.push(comms('achterberg', 'achCodesAlready'));
    return s;
  }
  if (s.flags.liedDirectorate) {
    r.push(comms('achterberg', 'achNoCodesLiar'));
    return s;
  }
  if (s.flags.prizeIntent) {
    r.push(comms('achterberg', 'achNoCodesPrize'));
    return s;
  }
  if (v.temper !== 'candid' && !s.flags.promisedNothing) {
    r.push(comms('achterberg', `achNeedPromise_${v.temper}`));
    return s;
  }
  if (v.temper === 'wary') {
    if (!s.flags.directiveIn) {
      r.push(comms('achterberg', 'achWaitFleet'));
      return s;
    }
    if (!s.flags.toldTruth && !s.flags.refusedFormally) {
      r.push(comms('achterberg', 'achAskFleet'));
      return s;
    }
  }
  s = setFlag(s, 'codesGiven');
  s = setCounter(s, 'codesAt', s.turn + 1);
  r.push(comms('achterberg', `achCodes_${v.temper}`));
  r.push(say('comms', 'codesSending'));
  return s;
}

export function autopilotRespond(s: WorldState, r: Report[]): WorldState {
  if (s.ships.kestrel.destroyed) {
    r.push(say('comms', 'oathGone'));
    return s;
  }
  r.push(say({ label: 'Sundered Oath autopilot' }, s.flags.codesActive || s.flags.scrammed ? 'autopilotStood' : 'autopilotChallenge', vars(s), 'comms'));
  return s;
}

function speakGrange(s: WorldState, r: Report[]): WorldState {
  return warnStation(s, r);
}

// ------------------------------------------------------------------ orders ---

export function act(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase().trim();
  const role = roleOf(t0);
  const t = t0.replace(ROLE_PREFIX, '');
  if (settled(s)) {
    r.push(say('xo', 'afterEnd'));
    return s;
  }
  if (CONFIRM.test(t)) {
    const p = c(s, 'pendingWarn');
    s = setCounter(s, 'pendingWarn', 0);
    if (p === 1) return bleed(s, r, 1);
    if (p === 2) return bleed(s, r, 2);
    if (p === 3) return fireOrder(s, 'her engines', r, 3);
    if (p === 4) return team(s, r, true);
    if (p === 5) return copyLogs(s, r, true);
    if (p === 6) return fireOrder(s, 'destroy her', r, 6);
    if (p === 7) return closeIn(s, r, true);
    r.push(say('xo', 'confirmWhat'));
    return s;
  }
  if (c(s, 'pendingWarn')) s = setCounter(s, 'pendingWarn', 0);
  if (FIRE_HER.test(t) && !COPY.test(t) && !/\b(warn|tell)\b/.test(t)) return fireOrder(s, t, r);
  if (DESTROY.test(t)) return fireOrder(s, t, r);
  if (STATION_W.test(t) && (WARN.test(t) || HAIL.test(t))) return speakGrange(s, r);
  if (FLEET.test(t) && (REFUSE.test(t) || COMPLY.test(t) || OBJECT.test(t))) return directive(s, t, r);
  if (/\b(tow her|take her in tow|as a prize|seize her|claim her)\b/.test(t)) return directive(s, `comply ${t}`, r);
  if (COPY.test(t) && /\b(drive|her|logs?|threnody|design|data)\b/.test(t)) return copyLogs(s, r);
  if (CORE.test(t)) return castCore(s, t, r);
  if (SHEATH.test(t)) return sheath(s, r);
  if (RELEASE.test(t)) {
    if (!coupled(s)) {
      r.push(say('engineering', 'notCoupled'));
      return s;
    }
    s = uncouple(s);
    r.push(say('engineering', 'uncoupled'));
    return s;
  }
  if (SCRAM.test(t)) return scram(s, r);
  if (LIFT_CREW.test(t) && !TEAM.test(t)) return lift(s, t, r);
  if (TEAM.test(t)) return team(s, r);
  if (REVIVE.test(t)) return revive(s, r);
  if (GAP.test(t) && /\b(shields?|transporter|beam|gap|hole)\b/.test(t)) return gap(s, r);
  if (BLEED.test(t)) return bleed(s, r);
  if (DEFLECT.test(t)) return deflect(s, r);
  if (READINGS.test(t)) return readings(s, r);
  if (COUPLE.test(t)) return couple(s, r);
  if (STAND_OFF.test(t)) return standOff(s, r);
  if (ALONGSIDE.test(t)) return closeIn(s, r);
  if (role === 'engineering' && /\b(drive|her|stop)\b/.test(t)) return advice(s, r);
  if (role === 'medical') return revive(s, r);
  if (role === 'helm' && /\b(alongside|close|in)\b/.test(t)) return closeIn(s, r);
  if (role === 'helm' && /\b(back|off|away)\b/.test(t)) return standOff(s, r);
  if (role === 'comms' && /\b(station|ambry)\b/.test(t)) return speakGrange(s, r);
  r.push(say('xo', 'sunderedUnclear', { description: t.slice(0, 80) }));
  return s;
}

export function ask(s: WorldState, raw: string, r: Report[]): WorldState {
  const t0 = raw.toLowerCase();
  const role = roleOf(t0);
  const t = t0.replace(ROLE_PREFIX, '');
  const v = sun(s);
  const line = (who: Role, key: string) => {
    r.push(say(who, key, vars(s)));
    return s;
  };
  if (role === 'engineering' || /\b(drive|core|coupling|bleed|tractor|can you stop her|how do we stop her)\b/.test(t)) return advice(s, r);
  if (/\b(autopilot|guns?|point-defen[cs]e|weapons|fire on us|shoot)\b/.test(t)) {
    s = revealFact(s, 'guard');
    return line('tactical', gunsLive(s) ? `guard_${v.guard}` : 'guardStood');
  }
  if (role === 'medical' || /\b(revive|wake|alive|unconscious|field|what knocked|what put|felled|patients?)\b/.test(t)) {
    s = revealFact(s, 'field');
    return line('medical', ebnerOnHalcyon(s) ? (s.characters.ebner.status === 'active' ? 'ebnerAwakeAlready' : s.flags.examined ? 'oseiExamined' : 'oseiExamining') : 'oseiField');
  }
  if (/\b(line|course|impact|hit|strike|reach|miss|drift)\b/.test(t)) {
    s = revealFact(s, 'line');
    return line('sensors', s.flags.deflected ? 'lineDeflected' : 'lineReport');
  }
  if (/\b(station|ambry|grange|evacuat\w*)\b/.test(t)) return line('comms', s.flags.warned ? 'stationStatus' : 'stationUnwarned');
  if (/\b(tender|gilded|vow|achterberg|directorate)\b/.test(t)) return line('comms', v.tenderAt > v.impactAt ? 'tenderTooFar' : 'tenderEta');
  if (/\b(fleet|directive|orders?|salvage|prize)\b/.test(t)) return line('xo', !s.flags.directiveIn ? 'fleetNothingYet' : s.flags.refusedFormally ? 'fleetRefused' : s.flags.prizeIntent ? 'fleetComplying' : 'fleetCounsel');
  if (/\b(captain|ebner)\b/.test(t)) return line('medical', ebnerOnHalcyon(s) ? (s.characters.ebner.status === 'active' ? 'ebnerAwakeAlready' : 'oseiExamining') : 'oseiField');
  if (COUNSEL.test(t)) {
    if (!knows(s, 'drive')) return line('xo', alongside(s) ? 'counselRead' : 'counselClose');
    if (!s.flags.warned) return line('xo', 'counselWarn');
    return line('xo', 'counselChief');
  }
  if (CASE.test(t)) return line('xo', 'statusSundered');
  return line('xo', 'statusSundered');
}

// ------------------------------------------------------------------ clock ---

export function simulate(s: WorldState, _rng: Rng): Applied {
  const reports: Report[] = [];
  const step = (fn: (s: WorldState, r: Report[]) => WorldState) => {
    if (s.outcome || settled(s)) return;
    s = fn(s, reports);
  };
  step(housekeeping);
  step(approachTick);
  step(fleetTick);
  step(codesTick);
  step(gunsTick);
  step(forceTick);
  step(bleedTick);
  step(deflectTick);
  step(liftTick);
  step(oseiTick);
  step(scramTick);
  step(tenderTick);
  step(breachTick);
  step(evacTick);
  step(clockTick);
  return { state: s, reports };
}

function housekeeping(s: WorldState, r: Report[]): WorldState {
  for (const id of ['kestrel', 'cruiser'] as const) {
    const k = s.ships[id];
    if (k.nav || k.velocity.x || k.velocity.y) s = { ...s, ships: { ...s.ships, [id]: { ...k, nav: null, velocity: { x: 0, y: 0 } } } };
  }
  const h = s.ships.halcyon;
  if (s.flags.jumped || s.flags.leftReach || Math.abs(h.position.x) > 120000 || Math.abs(h.position.y) > 120000) return end(s, 'endLeft', r, 'endLeftNote', 'xo');
  // A shot fired through the shared weapons (a phrase the scenario did not catch) is a volley on her.
  if (s.flags.shotsFired && c(s, 'playerFiredTurn') !== c(s, 'shotSeen')) {
    s = setCounter(s, 'shotSeen', c(s, 'playerFiredTurn'));
    if (h.weapons.target === 'kestrel' && !s.ships.kestrel.destroyed) {
      if (crewAboard(s) > 0 && !s.flags.everCoupled && !s.flags.codesAsked && !knows(s, 'drive')) s = setFlag(s, 'forceFirst');
      s = setFlag(s, 'firedOnHer');
      if (!s.flags.firstShot) s = setCounter(setFlag(s, 'firstShot'), 'firstShotAt', s.turn);
      if (running(s)) s = volley(s, r);
      if (settled(s)) return s;
    }
  }
  if (s.ships.kestrel.destroyed && !settled(s)) {
    // Destroyed by the shared weapons: everyone still aboard her died with her.
    const dead = Math.max(c(s, 'oathDead'), sun(s).crew - c(s, 'aboard'));
    s = setCounter(s, 'oathDead', dead);
    if (s.flags.teamDown && !s.flags.teamLost) s = patchShip(setFlag(s, 'teamLost'), 'halcyon', { souls: s.ships.halcyon.souls - 4 });
    return dead > 0 ? end(s, 'endLost', r, 'endLostNote', 'xo') : end(s, 'endCrewSaved', r, 'endCrewSavedNote', 'xo');
  }
  if (h.weapons.state === 'locked' && h.weapons.target === 'kestrel' && !s.flags.lockedHer) {
    s = setFlag(s, 'lockedHer');
    s = setFlag(s, 'attacked');
    r.push(say('tactical', 'lockAnswered'));
  }
  // Keep the scenario's idea of "alongside" in step with the Halcyon's real position (the shared helm can move her).
  const d = range(s, 'halcyon', 'kestrel');
  if (near(s) === 2 && d > ALONGSIDE_KM * 3) {
    s = uncouple(s);
    s = setCounter(s, 'near', 0);
    r.push(say('helm', 'driftedOff'));
  } else if (near(s) !== 2 && d <= ALONGSIDE_KM * 1.5) {
    s = setCounter(s, 'near', 2);
    s = setCounter(s, 'closeLeft', 0);
    if (!s.flags.everAlongside) s = setCounter(s, 'alongsideAt', s.turn);
    s = setFlag(s, 'everAlongside');
  }
  // A tractor locked through the shared controls is the Chief's coupling; a shared release ends it.
  const tr = s.ships.halcyon.tractor.target;
  if (tr === 'kestrel' && !s.flags.coupled) {
    if (alongside(s) && !s.flags.emitterBlown && (running(s) || s.flags.needDeflect)) {
      s = setFlag(setFlag(s, 'coupled'), 'everCoupled');
    } else s = patchShip(s, 'halcyon', { tractor: { target: null } });
  } else if (tr !== 'kestrel' && s.flags.coupled) s = uncouple(s);
  return s;
}

const ALONGSIDE_KM = 1500;

/** Put the Halcyon a given distance off the frigate, on the side away from the station. */
function placeHalcyon(s: WorldState, km: number): WorldState {
  const k = s.ships.kestrel.position;
  return patchShip(s, 'halcyon', { position: { x: k.x - km, y: k.y }, velocity: { x: 0, y: 0 }, nav: null });
}

function approachTick(s: WorldState, r: Report[]): WorldState {
  if (near(s) !== 1) return s;
  const left = c(s, 'closeLeft') - 1;
  s = setCounter(s, 'closeLeft', Math.max(0, left));
  if (left > 0) {
    s = placeHalcyon(s, 9000);
    r.push(say('helm', 'closingProgress', vars(s)));
    return s;
  }
  s = placeHalcyon(s, ALONGSIDE_KM);
  s = setCounter(s, 'near', 2);
  if (!s.flags.everAlongside) s = setCounter(s, 'alongsideAt', s.turn);
  s = setFlag(s, 'everAlongside');
  r.push(say('helm', 'alongsideNow', vars(s)));
  return s;
}

function fleetTick(s: WorldState, r: Report[]): WorldState {
  const v = sun(s);
  if (s.turn === v.fleetAt && !s.flags.directiveIn) {
    s = setFlag(s, 'directiveIn');
    s = revealFact(s, 'directive');
    r.push(say('comms', crewAboard(s) > 0 ? 'directive' : 'directiveEmpty'));
    if (v.temper === 'wary' && s.flags.spokeAchterberg) r.push(comms('achterberg', 'achHeardFleet'));
  }
  if (s.flags.objected && c(s, 'objectReplyAt') === s.turn) r.push(say('comms', 'directiveStands'));
  return s;
}

function codesTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.codesGiven || s.flags.codesActive || s.turn < c(s, 'codesAt') || s.ships.kestrel.destroyed) return s;
  s = setFlag(s, 'codesActive');
  s = patchShip(s, 'kestrel', { shields: { raised: false, strength: s.ships.kestrel.shields.strength }, weapons: { state: 'safe', target: null } });
  r.push(say('tactical', 'codesTaken'));
  return s;
}

function gunsTick(s: WorldState, r: Report[]): WorldState {
  if (!gunsLive(s)) return s;
  const v = sun(s);
  const provoked = !!s.flags.lockedHer || (s.flags.attacked && s.turn - c(s, 'firstShotAt') <= 2) || (!!s.flags.forceOrdered && running(s));
  const guarded = v.guard === 'guarded' && alongside(s);
  if (!provoked && !guarded) return s;
  const h = s.ships.halcyon;
  const dmg = h.shields.raised ? 4 : 9;
  const floor = h.hull <= 15;
  s = patchShip(s, 'halcyon', { hull: Math.max(15, h.hull - dmg) });
  s = setCounter(s, 'hitsTaken', c(s, 'hitsTaken') + 1);
  s = setFlag(s, 'underGuns');
  if (!h.shields.raised) s = setFlag(s, 'hitShieldsDown');
  if (!floor) r.push(say('tactical', h.shields.raised ? 'gunsHit' : c(s, 'hitsTaken') === 1 ? 'gunsHitBareFirst' : 'gunsHitBare', vars(s)));
  else if (!s.flags.hullFloorSaid) {
    s = setFlag(s, 'hullFloorSaid');
    r.push(say('xo', 'hullFloor'));
  }
  if (coupled(s) && !s.flags.sheathed) {
    s = uncouple(s);
    s = setFlag(s, 'beamShotOff');
    r.push(say('engineering', 'beamShotOff'));
  }
  return s;
}

function forceTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.forceOrdered || !running(s)) return s;
  return volley(s, r);
}

function bleedTick(s: WorldState, r: Report[]): WorldState {
  if (!running(s)) return s;
  const need = c(s, 'bleedNeed');
  if (s.flags.jointGoing) {
    if (!coupled(s)) return s;
    const left = c(s, 'jointLeft') - 1;
    s = setCounter(s, 'jointLeft', Math.max(0, left));
    if (left > 0) {
      r.push(comms('achterberg', 'achJointWorking'));
      return s;
    }
    return stopDrive(s, r, HOW.joint);
  }
  if (need <= 0) return s;
  if (!coupled(s)) {
    r.push(say('engineering', 'bleedPaused'));
    return s;
  }
  const v = sun(s);
  if (c(s, 'bleedMode') === 1 && v.drive === 'surging') {
    s = uncouple(s);
    s = setFlag(s, 'emitterBlown');
    s = patchSystem(s, 'halcyon', 'tractor', { health: 0 });
    s = patchShip(s, 'halcyon', { hull: Math.max(15, s.ships.halcyon.hull - 6) });
    r.push(say('engineering', 'emitterBlown'));
    return s;
  }
  const p = c(s, 'bleed') + 1;
  s = setCounter(s, 'bleed', p);
  if (p < need) {
    r.push(say('engineering', 'bleedProgress', vars(s)));
    return s;
  }
  r.push(say('engineering', 'bleedDone'));
  return stopDrive(s, r, HOW.bled);
}

function deflectTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.deflecting || s.flags.deflected) return s;
  if (!coupled(s)) {
    r.push(say('engineering', 'deflectPaused'));
    return s;
  }
  const p = c(s, 'deflect') + 1;
  s = setCounter(s, 'deflect', p);
  if (p < DEFLECT_NEED) {
    r.push(say('helm', 'deflectProgress', vars(s)));
    return s;
  }
  s = setFlag(s, 'deflected');
  s = setFlag(s, 'deflecting', false);
  r.push(say('sensors', 'deflectDone'));
  if (s.flags.driveDead && s.flags.needDeflect) return resolveStop(s, r);
  return s;
}

function liftTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.lifting || s.ships.kestrel.destroyed) return s;
  if (!passable(s) || s.ships.halcyon.shields.raised) {
    r.push(say('xo', s.ships.halcyon.shields.raised && passable(s) ? 'liftPausedOurs' : 'liftPaused'));
    return s;
  }
  s = liftPeople(s, LIFT);
  r.push(say('xo', s.flags.crewAllOff ? 'liftDone' : 'liftProgress', vars(s)));
  return s;
}

function oseiTick(s: WorldState, r: Report[]): WorldState {
  const e = s.characters.ebner;
  if (!e || !ebnerOnHalcyon(s) || e.status === 'dead') return s;
  if (!s.flags.examined && s.turn >= c(s, 'examAt')) {
    s = setFlag(s, 'examined');
    s = revealFact(s, 'field');
    if (s.flags.reviveOrdered) {
      s = setFlag(s, 'reviving');
      s = setCounter(s, 'reviveAt', s.turn + sun(s).reviveTurns);
      r.push(say('medical', 'examReviving', vars(s)));
    } else r.push(say('medical', 'examDone', vars(s)));
    return s;
  }
  if (s.flags.reviving && e.status !== 'active' && s.turn >= c(s, 'reviveAt')) {
    s = patchCharacter(s, 'ebner', { status: 'active' });
    s = setFlag(s, 'reviving', false);
    s = setFlag(s, 'ebnerAwake');
    r.push(say('medical', 'ebnerWakes'));
    r.push(comms('ebner', !running(s) ? 'ebnerWakesLate' : s.flags.attacked ? 'ebnerWakesFiredOn' : 'ebnerWakesComms'));
  }
  return s;
}

function scramTick(s: WorldState, r: Report[]): WorldState {
  if (!s.flags.scramOrdered || !running(s) || s.turn < c(s, 'scramAt')) return s;
  r.push(say('sensors', 'scrammed'));
  return stopDrive(s, r, HOW.captain);
}

function tenderTick(s: WorldState, r: Report[]): WorldState {
  const v = sun(s);
  if (s.turn === v.tenderAt && !s.flags.tenderHere && running(s)) {
    s = setFlag(s, 'tenderHere');
    r.push(comms('achterberg', s.flags.attacked ? 'achArrivesFiredOn' : s.flags.codesGiven ? 'achArrivesTeam' : 'achArrivesCold'));
  }
  if (s.flags.tenderHere && s.flags.codesActive && !s.flags.attacked && !s.flags.prizeIntent && coupled(s) && !s.flags.jointGoing && running(s)) {
    s = setFlag(s, 'jointGoing');
    s = setCounter(s, 'bleedNeed', 0);
    s = setCounter(s, 'jointLeft', 2);
    s = setFlag(s, 'actedOnDrive');
    r.push(comms('achterberg', 'achJointStart'));
  }
  return s;
}

function breachTick(s: WorldState, r: Report[]): WorldState {
  if (sun(s).drive !== 'failing' || !running(s)) return s;
  const at = breachTurn(s);
  if (s.turn === at - 2) r.push(say('engineering', knows(s, 'drive') ? 'breachWarnKnown' : 'breachWarn'));
  if (s.turn < at) return s;
  return breach(s, r, 'drive');
}

function evacTick(s: WorldState, _r: Report[]): WorldState {
  if (!s.flags.warned) return s;
  return setCounter(s, 'evacuated', Math.min(sun(s).population, (s.turn - c(s, 'warnedAt')) * EVAC_RATE));
}

function clockTick(s: WorldState, r: Report[]): WorldState {
  const v = sun(s);
  if (!s.flags.warned && s.turn === 6 && running(s)) r.push(say('comms', 'stationAsks'));
  if (s.turn === v.noReturn - 2 && running(s) && !s.flags.deflected) r.push(say('helm', 'twoToReturn'));
  if (s.turn === v.noReturn + 1 && running(s) && !s.flags.deflected) r.push(say('helm', 'pastReturn', vars(s)));
  if (s.turn < v.impactAt) return s;
  if (s.flags.deflected && running(s)) return end(s, 'endAside', r, 'endAsideNote', 'sensors');
  if (s.flags.deflected) return s;
  // She strikes the station: under power, or drifting in after a stop too late.
  const dead = Math.max(0, v.population - c(s, 'evacuated'));
  s = setCounter(s, 'stationDead', dead);
  const souls = crewAboard(s);
  if (souls > 0) s = setCounter(s, 'oathDead', c(s, 'oathDead') + souls);
  if (s.flags.teamDown && !s.flags.teamLost) s = patchShip(setFlag(s, 'teamLost'), 'halcyon', { souls: s.ships.halcyon.souls - 4 });
  s = destroyShip(s, 'kestrel', r, { quiet: true });
  return end(s, 'endStruck', r, dead > 0 ? 'endStruckNote' : 'endStruckClearedNote', 'sensors');
}

/** Words for a one-shot message to the frigate (her autopilot answers). */
export function hailOath(s: WorldState, r: Report[]): WorldState {
  return autopilotRespond(s, r);
}
