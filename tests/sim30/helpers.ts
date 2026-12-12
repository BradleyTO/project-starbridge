import { expect } from 'vitest';
import { haldenScenario } from '../../src/scenarios/halden';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { hv, type HaldenVariant } from '../../src/scenarios/halden/setup';

export const HG_SIM = haldenScenario;

export function startH(seed: number | string): WorldState {
  return completeIntro(HG_SIM.create(seed), HG_SIM);
}

export function playH(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(HG_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const P = (s: WorldState, ...c: string[]) => playH(s, c);
export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playH(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playH(s, ['wait'], check);
  return s;
}

export function seedWhere(pred: (v: HaldenVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(hv(HG_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (and setting words that do not belong here). */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy|Sundered|Ambry|Threnody|Gilded Vow|Achterberg|Ebner|Grange|Saradai|Stormcairn|Remembrance|Idaro|Emrys|Hythe|Maelis|Arbiter|tilting|cairn|courser|Oriel|Prentice|Lapwing|Axiom|Falk|Steiner|Savant|archive|Whinmoor|Solberg|Tangent|Reuter|Hammerfall|Harwick|Elvet|picket|Durren|Gleaner|Thackeray|Provost|Frome|Ingleby|freighter|grain|colonists?|Taluun|Petrel|Hartwell|Saskia|Heron|Quintero|Mateus|Ashdown|Halvard|Coxswain|Vossberg|Plainchant|Duquesne|Whitcombe|Albrecht|Abbott|Varnum|Neutral Point)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { hv, knows };
