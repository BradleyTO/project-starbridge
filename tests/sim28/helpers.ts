import { expect } from 'vitest';
import { taluunScenario } from '../../src/scenarios/taluun';
import { completeIntro } from '../../src/engine/turn';
import { submit } from '../../src/engine/game';
import { checkInvariants, checkTransition } from '../../src/engine/invariants';
import type { WorldState } from '../../src/engine/types';
import { knows } from '../../src/engine/state';
import { tv, type TaluunVariant } from '../../src/scenarios/taluun/setup';

export const FL_SIM = taluunScenario;

export function startT(seed: number | string): WorldState {
  return completeIntro(FL_SIM.create(seed), FL_SIM);
}

export function playT(s: WorldState, cmds: string[], check = true): WorldState {
  for (const cmd of cmds) {
    if (s.outcome) break;
    const prev = s;
    s = submit(FL_SIM, s, cmd);
    if (check) {
      expect(checkInvariants(s), `after "${cmd}"`).toEqual([]);
      expect(checkTransition(prev, s), `after "${cmd}"`).toEqual([]);
    }
  }
  return s;
}

export const P = (s: WorldState, ...c: string[]) => playT(s, c);
export const waits = (n: number) => Array.from({ length: n }, () => 'wait');

export function untilEnd(s: WorldState, check = true): WorldState {
  for (let i = 0; i < 40 && !s.outcome; i++) s = playT(s, ['wait'], check);
  return s;
}

export function until(s: WorldState, pred: (s: WorldState) => boolean, limit = 30, check = true): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = playT(s, ['wait'], check);
  return s;
}

export function seedWhere(pred: (v: TaluunVariant) => boolean, limit = 4000): number {
  for (let i = 1; i <= limit; i++) if (pred(tv(FL_SIM.create(i)))) return i;
  throw new Error('no seed');
}

export const logText = (s: WorldState) => s.log.map((e) => `${e.speaker}: ${e.text}`).join('\n');

/** Names from every other simulation (and setting words that do not belong here). */
export const LEAK =
  /\b(Kestrel|Vane|Arden|Hollis|Ashen Covenant|Prefect|compartment|isotopes?|Calloway|Reach|Tallis|Sabeth|Thornwake|Ilun|Brenn|Cantor|Teyma|pulsar|Paley|Basant|Larkspur|Tern|Saltglass|Rhune|Tarvo|Edda|Caius|Long Thaw|Cold Hearth|Brack|Teague|Saffron Mule|Gannet|Corrie Drift|Hesper|Maw|ore hauler|Krenn|Vesk|Sallow|Fosse|Thorne|Vell Crossing|navigation keys|Ysolde|Eventide|Wick|Vollan|Kittiwake|Orrey|Sorrel|Drover|Lantern|cryo|sleepers?|Roake|Dahl|Marchbank|Wrenmoor|Iron Psalm|Sable Narrows|Crake|Haskett|Gardener|Coldwater|Plumb Line|Penhale|Corley|Toller|Hadley|Myrr|Ketter|Mattock|Ember Tide|Strome|Ferrier|furnace|Tamber|Stavely|Seraphine|Vory|Stern Mercy|Calderon|Seventh Bell|Harrow Lane|Caradoc|Thistledown|Kemble|Quell|Dividend|Starfall|habitat|Hagfish|Draycott|Skerrit|Veyl|Gavel|Grist|Bryony|Citrine|Nessa|Prism|Looking Glass|Glass Nebula|Askel|Lirra|Soth|Yasha|Toras|Brask|Quiet Stone|Orun|Kesh Varo|Meridian|Quarrie|Marit|Anwen|Bastian|Greywall|Weather Engine|Aubrel|Ostrin|Mallory|Severin|Stannard|Tamsin|Rook|Civic Guard|Government House|hostages?|Vagrant|Corriden|Lisle|Aalto|Lodestar|Istra|Kaminski|Pipit|Ordinal|Kovar|Ninefold|Keystone|Intergalactic|the Agency|Lysa Venn|Teo Maras|Cinder Vale|Sennet|Lantry|Abernethy|Ilves|Mossback|Clementine|Dovetail|Juniper|Wayfarer|Hollyhock|Ploughshare|convoy|Sundered|Ambry|Threnody|Gilded Vow|Achterberg|Ebner|Grange|Saradai|Stormcairn|Remembrance|Idaro|Emrys|Hythe|Maelis|Arbiter|tilting|cairn|courser|Oriel|Prentice|Lapwing|Axiom|Falk|Steiner|Savant|archive|Whinmoor|Solberg|Tangent|Reuter|Hammerfall|Harwick|Elvet|picket|Durren|Gleaner|Thackeray|Provost|Frome|Ingleby|freighter|grain|colonists?)\b|\[[a-zA-Z_]+\]|\[missing|undefined|NaN/;

export { tv, knows };

export interface BookOpts {
  /** Stop once this is true (the run is not ended). */
  until?: (s: WorldState) => boolean;
  /** Get the position, but call for help instead of jumping. */
  call?: boolean;
}

const NEED_ORDER: Record<string, string> = {
  truth: 'Address the crew: we are lost, the computer was wrong, and here is honestly what we are doing about it.',
  purpose: 'Put the off-watch crew on the star survey',
  rest: 'Stand down the off-watch crew to rest in turns',
};

/** Answer whatever the crew and the doctor bring to the bridge, the responsible way. */
export function tend(s: WorldState): WorldState {
  if (s.outcome) return s;
  if (s.flags.restAsked && !s.flags.restDecided) s = P(s, 'Doctor, rest Adeyemi for a watch');
  if (s.flags.rationAsked && !s.flags.rationsDecided) s = P(s, 'Ration everyone equally, officers included');
  if (s.flags.incident && !s.flags.incidentClosed) s = P(s, 'Bring them both to me and hear them out');
  if (s.flags.petition && !s.flags.petitionClosed) s = P(s, 'Hear the petition', "Tell the coxswain the computer's position is false, so a jump on it would take us nowhere");
  if (s.flags.askedFurther && !s.flags.furtherAnswered) s = P(s, 'Petrel, hold at the line');
  return s;
}

export function waitTended(s: WorldState, pred: (s: WorldState) => boolean, limit = 20): WorldState {
  for (let i = 0; i < limit && !s.outcome && !pred(s); i++) s = tend(P(tend(s), 'wait'));
  return tend(s);
}

/**
 * By the book: ask how the crew is and give them what they need, tell them the truth, read the sky,
 * reassure a shaken navigator, get a reference by the way the sky allows, plot, have the fix checked,
 * diagnose the drive, hop a drifting drive, tell the crew, and jump (or, on a spent drive or by choice,
 * call for help with the position).
 */
export function byBook(s: WorldState, o: BookOpts = {}): WorldState {
  const v = tv(s);
  s = P(s, 'Marrow, how is the crew?');
  s = P(s, NEED_ORDER[v.need]);
  if (v.need !== 'truth') s = P(s, 'Address the crew: we are lost, the computer was wrong, and here is honestly what we are doing about it.');
  s = P(s, 'Varga, scan the sky');
  s = tend(s);
  if (v.nav === 'shaken') s = P(s, "Adeyemi, it wasn't your fault. I need you on the plot.");
  if (v.reference === 'carbon') s = P(s, 'Varga, take a spectrum of the red star');
  else if (v.reference === 'pair') s = P(s, 'Adeyemi, what do you see?');
  else s = P(s, 'Send the Petrel out for a parallax baseline');
  s = P(s, 'Chief, diagnose the jump drive');
  s = waitTended(s, (x) => knows(x, 'reference'));
  s = P(tend(s), 'Adeyemi, plot our position');
  s = waitTended(s, (x) => knows(x, 'position'), 25);
  if (o.until?.(s) || s.outcome) return s;
  s = tend(P(tend(s), "Varga, check Adeyemi's fix"));
  s = waitTended(s, (x) => !!x.flags.crossChecked);
  s = P(tend(s), 'Address the crew: we have a fix, and we are going home.');
  s = waitTended(s, (x) => knows(x, 'drive'));
  if (o.call) {
    s = P(s, 'Szabo, send a distress call with our position');
    if (v.reach === 'far') s = P(s, 'Chief, boost the transmitter');
    return s;
  }
  if (v.drive === 'drift') s = tend(P(s, 'Chief, make a test hop'));
  return jumpHome(tend(s));
}

/** Charge the jump drive, keep tending the crew while it charges, and engage. */
export function jumpHome(s: WorldState): WorldState {
  s = P(s, 'charge the jump drive');
  s = waitTended(s, (x) => x.ships.halcyon.jump.charge >= 100, 6);
  return P(s, 'engage the jump drive');
}
