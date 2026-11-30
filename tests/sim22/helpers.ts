import { expect } from 'vitest';
import { exodusScenario } from '../../src/scenarios/exodus';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { SHIP_NAME, exo, type ExodusVariant, type ShipKey } from '../../src/scenarios/exodus/setup';

export const EX_SIM = exodusScenario;

export function startX(seed: number | string): WorldState {
  return completeIntro(EX_SIM.create(seed), EX_SIM);
}

export function playX(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(EX_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playX(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playX(s, ['wait'], check);
  return s;
}

export function seedWhere(pred: (v: ExodusVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(exo(EX_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');
export const nameOf = (k: ShipKey) => SHIP_NAME[k];

/** Names from every other simulation (and setting words that do not belong here). */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|freighter|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|picket|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Directorate)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { exo, knows };

const P = (s: WorldState, ...c: string[]) => playX(s, c);

/** Hold until the given turn (waiting), unless the run ends first. */
export function toTurn(s: WorldState, t: number, check = true): WorldState {
  return until(s, (x) => x.turn >= t, 40, check);
}

/**
 * By the book: the board, Varga on the point, count the ship the board would tow (and the Mossback),
 * tow the most people on true numbers, catch the cargo ship and have her dump, have Marrow build a
 * chain for the rest, and tell the convoy the truth.
 */
export function byBook(seed: number | string, opts: { chain?: boolean; study?: boolean; dump?: boolean; tell?: boolean } = {}): WorldState {
  const { chain = true, study = true, dump = true, tell = true } = opts;
  let s = startX(seed);
  const v = exo(s);
  s = P(s, 'Marrow, who can\'t make the point?');
  if (study) s = P(s, 'Varga, study the jump point');
  s = P(s, `scan the ${nameOf(v.soulLiar)}`);
  s = P(s, 'tow the Mossback');
  if (tell) s = P(s, 'tell the convoy: not every ship may make it, but here is the plan; hold formation');
  if (dump) {
    s = P(s, `scan the ${nameOf(v.cargoLiar)}`);
    s = P(s, `tell the ${nameOf(v.cargoLiar)} to dump her cargo`);
    if (v.cargoTemper === 'bargains') s = P(s, `tell the ${nameOf(v.cargoLiar)} the ISA will record the loss`);
  }
  if (chain) s = P(s, 'Marrow, form a tow chain');
  return untilEnd(s);
}
