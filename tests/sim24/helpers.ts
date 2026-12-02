import { expect } from 'vitest';
import { honourScenario } from '../../src/scenarios/honour';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { hon, type HonourVariant } from '../../src/scenarios/honour/setup';

export const HB_SIM = honourScenario;

export function startH(seed: number | string): WorldState {
  return completeIntro(HB_SIM.create(seed), HB_SIM);
}

export function playH(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(HB_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playH(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playH(s, ['wait'], check);
  return s;
}

export function seedWhere(pred: (v: HonourVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(hon(HB_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (and setting words that do not belong here). */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|freighter|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|picket|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy|Sundered|Ambry|Threnody|Gilded Vow|Achterberg|Ebner|Grange|Directorate)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { hon, knows };

export const P = (s: WorldState, ...c: string[]) => playH(s, c);

/** Hold until the given turn (waiting), unless the run ends first. */
export function toTurn(s: WorldState, t: number, check = true): WorldState {
  return until(s, (x) => x.turn >= t, 40, check);
}

/** Learn the custom from Szabo, find the offence, hear and read the man (and wait for Szabo's report). */
export function prepare(seed: number | string): WorldState {
  let s = startH(seed);
  s = P(s, 'Szabo, study the custom', 'what did we do to offend them?', 'hail the Stormcairn', 'close the channel', 'Szabo, is he bluffing?');
  s = until(s, (x) => knows(x, 'custom'), 5);
  return s;
}

/**
 * By the book once prepared: if he is grieving, ask the Arbiter to stay the run (owning the offence
 * first); otherwise give the helm the discretion to break rather than collide, wait for the run, and
 * do at the mark exactly what the custom asks (or honour him if he breaks first).
 */
export function byBook(seed: number | string): WorldState {
  let s = prepare(seed);
  const v = hon(s);
  if (v.resolve === 'grieving') {
    s = P(s, 'hail the Remembrance', `Arbiter, our ship ${OFFENCE_WORDS[v.offence]}; that wrong was ours. Captain Idaro is grieving and does not care if he lives; I ask you to stay the run.`);
    return untilEnd(s);
  }
  s = P(s, 'Adeyemi, break at the last second if he does not');
  return runToMark(s);
}

export const OFFENCE_WORDS = { procession: 'crossed your mourning procession', beacon: 'put out your cairn-light beacon', trader: 'called him a trader' } as const;

/** From wherever the run stands, do what the custom asks at the mark (honouring him if he breaks first). */
export function runToMark(s: WorldState): WorldState {
  const v = hon(s);
  s = toTurn(s, v.markAt - 2);
  if (v.custom === 'still') s = P(s, 'all stop');
  else if (v.custom === 'open') s = P(s, 'turn to starboard');
  else s = toTurn(s, v.markAt - 1);
  if (s.flags.heTurned) s = P(s, 'broadcast to both ships: you ran the lane with courage, Captain Idaro; there is no shame in it');
  if (!s.outcome && v.custom === 'hold') {
    s = toTurn(s, v.markAt);
    if (!s.outcome && !s.flags.adeyemiBroke) s = P(s, 'break off');
  }
  return untilEnd(s);
}
