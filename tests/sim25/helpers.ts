import { expect } from 'vitest';
import { orielScenario } from '../../src/scenarios/oriel';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { orl, type OrielVariant } from '../../src/scenarios/oriel/setup';

export const OR_SIM = orielScenario;

export function startO(seed: number | string): WorldState {
  return completeIntro(OR_SIM.create(seed), OR_SIM);
}

export function playO(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(OR_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playO(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playO(s, ['wait'], check);
  return s;
}

export function seedWhere(pred: (v: OrielVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(orl(OR_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (and setting words that do not belong here). */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|freighter|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|picket|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy|Sundered|Ambry|Threnody|Gilded Vow|Achterberg|Ebner|Grange|Saradai|Stormcairn|Remembrance|Idaro|Emrys|Hythe|Maelis|Arbiter|tilting|cairn|courser)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { orl, knows };

export const P = (s: WorldState, ...c: string[]) => playO(s, c);

/** Hold until the given turn (waiting), unless the run ends first. */
export function toTurn(s: WorldState, t: number, check = true): WorldState {
  return until(s, (x) => x.turn >= t, 40, check);
}

/**
 * Gather the evidence the by-the-book way: Varga studies the archive, the dig team holds its sample and
 * places instruments, Szabo listens to the Axiom; then wait for Varga's finding.
 */
export function prepare(seed: number | string): WorldState {
  let s = startO(seed);
  s = P(s, 'Varga, study the archive', 'hail the Lapwing', 'Do not cut a sample.', 'Place instruments on the shards.', 'close the channel', 'Szabo, listen to the Axiom\'s traffic');
  s = until(s, (x) => knows(x, 'nature'), 8);
  return s;
}

/** Share the finding with the Axiom and propose a joint expedition. */
export function shareAndJoin(s: WorldState): WorldState {
  return P(s, 'hail the Axiom', 'Major Steiner, we share our readings with you.', 'Major Steiner, I propose a joint expedition.', 'close the channel');
}

/** Act on the finding: leave a library alone, clear the cavern of a machine, feed a dying library. */
export function actOn(s: WorldState): WorldState {
  const v = orl(s);
  if (v.nature === 'engine') s = P(s, 'hail the Lapwing', 'Get out of the cavern now.', 'close the channel');
  if (v.nature === 'failing') s = P(s, 'Okafor, feed power to the archive');
  return untilEnd(s);
}

export const byBook = (seed: number | string) => actOn(shareAndJoin(prepare(seed)));
