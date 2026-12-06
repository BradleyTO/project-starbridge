import { expect } from 'vitest';
import { silentScenario } from '../../src/scenarios/silent';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { srv, type SilentVariant } from '../../src/scenarios/silent/setup';
import { mode } from '../../src/scenarios/silent/agents';

export const SR_SIM = silentScenario;

export function startS(seed: number | string): WorldState {
  return completeIntro(SR_SIM.create(seed), SR_SIM);
}

export function playS(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(SR_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const P = (s: WorldState, ...c: string[]) => playS(s, c);
export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playS(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playS(s, ['wait'], check);
  return s;
}

export function toTurn(s: WorldState, t: number, check = true): WorldState {
  return until(s, (x) => x.turn >= t, 40, check);
}

export function seedWhere(pred: (v: SilentVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(srv(SR_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (and setting words that do not belong here). "picket" is this one's own word. */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|freighter|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy|Sundered|Ambry|Threnody|Gilded Vow|Achterberg|Ebner|Grange|Saradai|Stormcairn|Remembrance|Idaro|Emrys|Hythe|Maelis|Arbiter|tilting|cairn|courser|Oriel|Prentice|Lapwing|Axiom|Falk|Steiner|Savant|archive)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { srv, knows };

/** True when the picket makes a close pass at tick minute t. */
export const passAt = (v: SilentVariant, t: number) => t >= v.p1 && (t - v.p1) % v.gap === 0;

export interface WatchOpts {
  /** Report as soon as Marrow has the picture (default true). */
  report?: boolean;
  /** Put the cold probe out first (default false). */
  probe?: boolean;
  /** Ask Fleet for more time if a pressing handler would surge before the picture (default true). */
  hold?: boolean;
  /** Stop after this many minutes of watching (the run is not ended). */
  until?: (s: WorldState) => boolean;
}

/**
 * The by-the-book watch: keep the receivers alive dark, listen to the traffic, go dark before each close
 * pass and come back up after it, vent aft between passes before the heat runs out, ask for time when
 * Fleet presses, and report once Marrow has the picture, never on a pass.
 */
export function watch(s: WorldState, o: WatchOpts = {}): WorldState {
  const v = srv(s);
  s = P(s, "Chief, keep Szabo's receivers on the batteries while we're dark", "Szabo, listen to the fleet's traffic");
  for (let i = 0; i < 40 && !s.outcome; i++) {
    if (o.until?.(s)) break;
    const next = s.turn + 1;
    const heat = s.counters.heat ?? 0;
    const win = (t: number) => v.truth === 'sensor' && t >= v.cAt && t <= v.cAt + 1;
    const busy = (t: number) => passAt(v, t) || win(t);
    const soonWin = v.truth === 'sensor' && next < v.cAt && v.cAt - next <= 3;
    const ventDue = (s.counters.ventTurn ?? 0) <= s.turn && (heat >= v.heatCap - 3 || (soonWin && heat >= v.heatCap - 6));
    if (busy(next) && mode(s) !== 0) s = P(s, 'Chief, take us dark');
    else if (o.probe && !s.flags.probeLaunched && !busy(next)) s = P(s, 'Chief, launch a cold probe');
    else if (o.hold !== false && v.handler === 'pressing' && !s.flags.holdUsed && !s.flags.reported && s.turn >= v.surgeAt - 2 && mode(s) !== 0 && !busy(next)) s = P(s, 'Tell Fleet we need more time');
    else if (!busy(next) && mode(s) === 0 && !(ventDue && heat >= v.heatCap - 2)) s = P(s, 'Chief, bring up the passive sensors');
    else if (!busy(next) && ventDue && heat >= 2) s = P(s, 'Chief, vent the heat aft');
    else if (o.report !== false && knows(s, 'purpose') && !s.flags.reported && !busy(next)) s = P(s, 'Send Fleet our report');
    else s = P(s, 'wait');
  }
  return s;
}
