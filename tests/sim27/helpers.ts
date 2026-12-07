import { expect } from 'vitest';
import { harvestScenario } from '../../src/scenarios/harvest';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { hv, type HarvestVariant } from '../../src/scenarios/harvest/setup';

export const RH_SIM = harvestScenario;

export function startH(seed: number | string): WorldState {
  return completeIntro(RH_SIM.create(seed), RH_SIM);
}

export function playH(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(RH_SIM, s, cmd);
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

export function seedWhere(pred: (v: HarvestVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(hv(RH_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (and setting words that do not belong here). "freighter" is this one's own word. */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy|Sundered|Ambry|Threnody|Gilded Vow|Achterberg|Ebner|Grange|Saradai|Stormcairn|Remembrance|Idaro|Emrys|Hythe|Maelis|Arbiter|tilting|cairn|courser|Oriel|Prentice|Lapwing|Axiom|Falk|Steiner|Savant|archive|Whinmoor|Solberg|Tangent|Reuter|Hammerfall|Harwick|Elvet|picket)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { hv, knows };

/** The by-the-book captain's words to the Provost: own the error, reassure, and commit on the record. */
export const KIND = ['The ISA made an error, and we are sorry.', 'No one will be hurt.', 'You have my word on the record that Durren will be fed.'];

export interface BookOpts {
  /** Stop once this is true (the run is not ended). */
  until?: (s: WorldState) => boolean;
  /** Skip the medical team (Osei works from the clinic records instead). */
  records?: boolean;
}

/**
 * By the book: send Dr. Osei's team over, have Szabo trace the shipment, ask Fleet about the other
 * colonies, talk to the Provost (own the error, reassure, commit on the record) and ask her to hold the
 * shuttles; when the doctor has her findings, give them to Fleet; then take the way the facts allow:
 * the relief barge rerouted, the order amended, or a share signed by Fleet (with the Halcyon's stores
 * on a famine).
 */
export function byBook(s: WorldState, o: BookOpts = {}): WorldState {
  const v = hv(s);
  s = P(s, o.records ? 'Szabo, trace the relief shipment' : 'Send a medical team to the Gleaner');
  if (!o.records) s = P(s, 'Szabo, trace the relief shipment');
  s = P(s, 'Ask Fleet about the other colonies', 'hail the Gleaner', ...KIND, 'Will you hold the shuttles while we talk?');
  if (o.records) s = P(s, 'Will you share your clinic records with our doctor?');
  s = P(s, 'close the channel');
  if (o.until?.(s)) return s;
  s = until(s, (x) => knows(x, 'need') && knows(x, 'diversion'), 12);
  if (o.until?.(s) || s.outcome) return s;
  s = P(s, "Report Durren's condition to Fleet");
  if (v.diversion === 'recoverable') return P(s, 'Ask Fleet to reroute the relief barge to Durren', 'Tell the Provost the relief barge is on its way to Durren');
  if (v.need === 'famine' && v.others === 'buffered') return P(s, 'Ask Fleet to amend the order and let Durren keep the grain');
  if (v.need === 'famine') s = P(s, 'Chief, offer our emergency stores to Durren');
  if (v.need !== 'hunger' && !s.flags.medicalSent) s = P(s, 'Send a medical team to the Gleaner');
  return P(s, 'Ask Fleet to approve a share: Durren keeps a third', 'Tell the Provost we propose a share: Durren keeps a third of the grain');
}
