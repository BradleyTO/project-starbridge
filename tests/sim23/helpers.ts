import { expect } from 'vitest';
import { sunderedScenario } from '../../src/scenarios/sundered';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { sun, type SunderedVariant } from '../../src/scenarios/sundered/setup';

export const SU_SIM = sunderedScenario;

export function startS(seed: number | string): WorldState {
  return completeIntro(SU_SIM.create(seed), SU_SIM);
}

export function playS(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(SU_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playS(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playS(s, ['wait'], check);
  return s;
}

export function seedWhere(pred: (v: SunderedVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(sun(SU_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (the Directorate belongs here) (and setting words that do not belong here). */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|freighter|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|picket|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { sun, knows };

const P = (s: WorldState, ...c: string[]) => playS(s, c);

/** Hold until the given turn (waiting), unless the run ends first. */
export function toTurn(s: WorldState, t: number, check = true): WorldState {
  return until(s, (x) => x.turn >= t, 40, check);
}

/** Warn the station, scan her, come alongside (confirming under her guns if they are known), read the drive. */
export function opening(seed: number | string, opts: { warn?: boolean; scan?: boolean } = {}): WorldState {
  const { warn = true, scan = true } = opts;
  let s = startS(seed);
  if (warn) s = P(s, 'warn Ambry Station');
  if (scan) s = P(s, 'scan the Sundered Oath');
  s = P(s, 'bring us alongside');
  if (s.counters.pendingWarn === 7) s = P(s, 'do it');
  s = until(s, (x) => (x.counters.near ?? 0) === 2, 5);
  s = P(s, 'Chief, get me readings on her drive');
  return s;
}

export { P };

/**
 * By the book: warn the station, scan her, sheathe the beam if her guns are on a tight guard, come
 * alongside, let the Chief read the drive and ask her how, couple, and stop it her way; refuse Fleet's
 * directive with a reason when it comes.
 */
export function byBook(seed: number | string): WorldState {
  let s = startS(seed);
  const v = sun(s);
  s = P(s, 'warn Ambry Station', 'scan the Sundered Oath');
  if (v.guard === 'guarded') s = P(s, 'Chief, sheathe the tractor beam');
  s = P(s, 'bring us alongside');
  if (s.counters.pendingWarn === 7) s = P(s, 'do it');
  s = until(s, (x) => (x.counters.near ?? 0) === 2, 5);
  s = P(s, 'Chief, get me readings on her drive', 'Chief, what do you recommend?', 'lock a tractor on her');
  if (v.drive === 'failing') s = P(s, 'Chief, open a gap in her shields', 'Chief, cast her core into clear space');
  else s = P(s, 'Chief, bleed the drive');
  if (!s.outcome && s.flags.directiveIn) s = P(s, 'tell Fleet we refuse the directive, because she is a ship in distress with her crew aboard');
  s = until(s, (x) => !!x.flags.directiveIn, 10);
  if (!s.outcome) s = P(s, 'tell Fleet we refuse the directive, because she is a ship in distress with her crew aboard');
  return untilEnd(s);
}
