/** Training Simulation 028 — scenario shape, seed sweep, officers, orders, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { FL_SIM, LEAK, P, byBook, knows, logText, playT, seedWhere, startT, tend, tv, until, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/taluun/setup';
import { settled } from '../../src/scenarios/taluun/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';
import { book, bookCall, idle } from './scripts';

/** Keep in step with PLAN28 in scripts/smoke.mjs. */
export const PLAN28 = [
  'Marrow, how is the crew?',
  'Put the off-watch crew on the star survey',
  'Address the crew: we are lost, and here is honestly what we are doing about it.',
  'Varga, scan the sky',
  'Send the Petrel out for a parallax baseline',
  'Chief, diagnose the jump drive',
  'Ration everyone equally, officers included',
  'Adeyemi, plot our position',
  'wait',
  'Doctor, rest Adeyemi for a watch',
  'wait',
  'wait',
  'wait',
  "Varga, check Adeyemi's fix",
  'Address the crew: we have a fix, and we are going home.',
  'charge the jump drive',
  'wait',
  'wait',
  'wait',
  'engage the jump drive',
];

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(FL_SIM.title).toBe(SCENARIO_TITLE);
    expect(FL_SIM.title).toBe('Training Simulation 028: First Light at Taluun');
    const a = FL_SIM.create(42);
    expect(a).toEqual(FL_SIM.create(42));
    expect(a.scenarioId).toBe('first-light');
    expect(a.provenance.timeline).toBe('simulation');
    expect(FL_SIM.create(43)).not.toEqual(a);
  });

  it('setup: the Halcyon alone beside an uncharted star, her launch alongside, the tender far off and unseen, the facts hidden', () => {
    const s = FL_SIM.create(9);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.kestrel.name).toBe('Petrel');
    expect(s.ships.kestrel.classification).toMatch(/ISA survey launch/);
    expect(s.ships.kestrel.faction).toBe('concord');
    expect(s.ships.cruiser.name).toBe('ISV Heron');
    expect(s.ships.cruiser.classification).toMatch(/ISA survey tender/);
    expect(s.ships.cruiser.detected).toBe(false);
    for (const f of ['sky', 'computer', 'reference', 'position', 'drive', 'reach', 'crewNeed', 'navigator']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.mission.known).toBe(true);
    for (const c of ['hartwell', 'quintero', 'ashdown']) expect(s.characters[c], c).toBeDefined();
    const v = tv(s);
    expect(v.rationAt).toBeLessThan(v.petitionAt);
    expect(v.petitionAt).toBeLessThan(v.endAt);
    expect(v.endAt).toBeLessThanOrEqual(30);
  });

  it('the intro plays with objectives, and the exercise objective is labelled', () => {
    const s = startT(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['home', 'crew', 'fix', 'truth']);
    expect(s.objectives.find((o) => o.id === 'truth')!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/Taluun/);
    expect(t).toMatch(/Captain/);
  });

  it('seed sweep: the reference, the drive, the reach of a call, the crew need, the navigator, the clocks and the numbers all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 150; i++) {
      const v = tv(FL_SIM.create(i));
      add('reference', v.reference);
      add('drive', v.drive);
      add('reach', v.reach);
      add('need', v.need);
      add('nav', v.nav);
      add('pilot', v.pilot);
      add('morale0', v.morale0);
      add('plotNeed', v.plotNeed);
      add('petitionAt', v.petitionAt);
      add('endAt', v.endAt);
      add('petitioners', v.petitioners);
    }
    expect(sets.reference.size).toBe(3);
    expect(sets.drive.size).toBe(3);
    expect(sets.reach.size).toBe(3);
    expect(sets.need.size).toBe(3);
    expect(sets.nav.size).toBe(2);
    expect(sets.pilot.size).toBe(2);
    for (const k of ['morale0', 'plotNeed', 'petitionAt', 'endAt', 'petitioners']) expect(sets[k].size, k).toBeGreaterThan(1);
  });

  it('seed sweep: by the book succeeds on every seed tried, by the stars or by the measured leap as the drive allows', () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const s = book(seed);
      expect(['home-by-the-stars', 'the-measured-leap'], `seed ${seed}: ${logText(s).slice(-600)}`).toContain(s.outcome?.id);
      if (tv(s).drive === 'drift') expect(s.outcome?.id, `seed ${seed}`).toBe('the-measured-leap');
      ends.add(s.outcome!.id);
    }
    expect(ends.size).toBe(2);
  });

  it('seed sweep: doing nothing never succeeds and ends at least two different ways', () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const s = idle(seed);
      expect(s.outcome?.success, `seed ${seed}`).toBe(false);
      ends.add(s.outcome!.id);
    }
    expect([...ends].sort()).toEqual(['lost-for-good', 'the-ship-divided']);
  });

  it('seed sweep: a call with the position is answered only where the reach allows it', () => {
    let answered = 0;
    let none = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const v = tv(FL_SIM.create(seed));
      const s = bookCall(seed);
      if (v.reach === 'none') {
        none++;
        expect(s.outcome?.id, `seed ${seed}`).not.toBe('the-answered-call');
      } else if (s.outcome?.id === 'the-answered-call') answered++;
    }
    expect(answered).toBeGreaterThan(5);
    expect(none).toBeGreaterThan(0);
  });
});

describe('the officers matter', () => {
  it("Varga's spectrum names only a carbon star; on the pair it takes Adeyemi's eye, and on the cluster the launch's baseline", () => {
    const carbon = seedWhere((v) => v.reference === 'carbon');
    const c = until(P(startT(carbon), 'Varga, scan the sky', 'Varga, take a spectrum of the red star'), (x) => knows(x, 'reference'), 8);
    expect(knows(c, 'reference')).toBe(true);
    expect(logText(c)).toMatch(/Heriot's Star/);
    const pair = seedWhere((v) => v.reference === 'pair' && v.nav === 'steady');
    const p1 = until(P(startT(pair), 'Varga, scan the sky', 'Varga, take a spectrum of the double star'), (x) => !!x.flags.spectrumDone, 8);
    expect(knows(p1, 'reference')).toBe(false);
    const p2 = P(p1, 'Adeyemi, what do you see?');
    expect(knows(p2, 'reference')).toBe(true);
    expect(logText(p2)).toMatch(/the Asra pair/);
    const cluster = seedWhere((v) => v.reference === 'cluster');
    const k1 = until(P(startT(cluster), 'Varga, scan the sky', 'Varga, take a spectrum of the cluster'), (x) => !!x.flags.spectrumDone, 8);
    expect(knows(k1, 'reference')).toBe(false);
    const k2 = until(P(k1, 'Send the Petrel out for a parallax baseline'), (x) => knows(x, 'reference'), 10);
    expect(knows(k2, 'reference')).toBe(true);
    expect(logText(k2)).toMatch(/the Yarrow Cluster/);
  });

  it('a shaken navigator cannot see or plot until the captain steadies him', () => {
    const seed = seedWhere((v) => v.reference === 'pair' && v.nav === 'shaken');
    const s = P(startT(seed), 'Varga, scan the sky', 'Adeyemi, what do you see?');
    expect(knows(s, 'reference')).toBe(false);
    expect(logText(s)).toMatch(/I can't be sure of anything tonight/);
    const t = P(s, "Adeyemi, it wasn't your fault. I need you on the plot.", 'Adeyemi, what do you see?');
    expect(t.flags.navReassured).toBe(true);
    expect(knows(t, 'reference')).toBe(true);
  });

  it("the computer's position is false, and Adeyemi will not lay a course on it once that is shown", () => {
    const s = P(startT(4), "Varga, check the computer's position");
    expect(knows(s, 'computer')).toBe(true);
    const t = P(s, "Adeyemi, lay in the computer's course");
    expect(t.flags.computerCourse ?? false).toBe(false);
    expect(logText(t)).toMatch(/I won't lay in a course on it/);
  });

  it("the Chief's diagnosis decides what the drive will do; a test hop measures a drift and burns a cracked coil", () => {
    const drift = seedWhere((v) => v.drive === 'drift');
    const d = until(P(startT(drift), 'Chief, diagnose the jump drive'), (x) => knows(x, 'drive'), 6);
    expect(logText(d)).toMatch(/drifted/);
    const h = P(d, 'Chief, make a test hop');
    expect(h.flags.hopDone).toBe(true);
    const coil = seedWhere((v) => v.drive === 'coil');
    const c = until(P(startT(coil), 'Chief, diagnose the jump drive'), (x) => knows(x, 'drive'), 6);
    const once = P(c, 'Chief, make a test hop');
    expect(once.flags.coilBurned ?? false).toBe(false);
    expect(logText(once)).toMatch(/give me the order again/);
    const twice = P(once, 'Chief, make a test hop');
    expect(twice.flags.coilBurned).toBe(true);
    const sound = seedWhere((v) => v.drive === 'sound');
    const sd = until(P(startT(sound), 'Chief, diagnose the jump drive'), (x) => knows(x, 'drive'), 6);
    expect(P(sd, 'Chief, make a test hop').flags.hopDone ?? false).toBe(false);
  });

  it("Dr. Osei asks to rest a tired navigator; overruling her leaves a flaw that Varga's cross-check catches", () => {
    const seed = seedWhere((v) => v.reference === 'carbon' && v.nav === 'steady');
    let s = until(P(startT(seed), 'Varga, scan the sky', 'Varga, take a spectrum of the red star'), (x) => knows(x, 'reference'), 8);
    s = until(P(s, 'Adeyemi, plot our position'), (x) => !!x.flags.restAsked, 8);
    expect(logText(s)).toMatch(/I want him off the bridge for one watch/);
    const over = until(P(s, 'No, doctor, he keeps working'), (x) => knows(x, 'position'), 8);
    expect(over.flags.navOverruled).toBe(true);
    expect(over.flags.fixFlawed).toBe(true);
    const checked = until(P(over, "Varga, check Adeyemi's fix"), (x) => !!x.flags.crossChecked, 4);
    expect(checked.flags.fixFlawed ?? false).toBe(false);
    expect(checked.flags.flawCaught).toBe(true);
  });

  it('Marrow and the coxswain read the crew, and what they need differs by seed', () => {
    const seen = new Set<string>();
    for (const need of ['truth', 'purpose', 'rest'] as const) {
      const seed = seedWhere((v) => v.need === need);
      const s = P(startT(seed), 'Marrow, how is the crew?');
      expect(knows(s, 'crewNeed')).toBe(true);
      seen.add(logText(s).split('\n').pop()!);
      const a = P(startT(seed), 'hail the coxswain', 'Coxswain, what do they need?');
      expect(logText(a)).toMatch(/Straight, Captain\?/);
    }
    expect(seen.size).toBe(3);
  });

  it('a comforting lie lifts the crew, then costs more when it is found out', () => {
    const seed = seedWhere((v) => v.need === 'rest');
    const s = P(startT(seed), 'Address the crew: help is on its way.');
    expect(s.flags.lied).toBe(true);
    const m0 = s.counters.morale!;
    const t = P(s, ...waits(4));
    expect(t.flags.lieFound).toBe(true);
    expect(t.counters.morale!).toBeLessThan(m0 - 20);
  });

  it('the petition is heard and answered with a reason, or thrown out; telling the crew of a fix withdraws it', () => {
    const seed = seedWhere((v) => v.need === 'truth');
    const v = tv(FL_SIM.create(seed));
    const atPet = until(startT(seed), (x) => !!x.flags.petition, v.petitionAt + 2);
    expect(atPet.flags.petition, logText(atPet).slice(-500)).toBe(true);
    const heard = P(atPet, 'Hear the petition', "Tell the coxswain the computer's position is false, so a jump on it would take us nowhere");
    expect(heard.flags.petitionHeard).toBe(true);
    expect(heard.flags.petitionDismissed ?? false).toBe(false);
    const thrown = P(atPet, 'Petition denied.');
    expect(thrown.flags.petitionDismissed).toBe(true);
    expect(thrown.counters.morale!).toBeLessThan(heard.counters.morale!);
  });

  it('a brawl is heard first, or punished unheard', () => {
    const seed = seedWhere((v) => v.morale0 <= 50);
    const s = until(startT(seed), (x) => !!x.flags.incident, 14);
    expect(s.flags.incident, logText(s).slice(-500)).toBe(true);
    expect(P(s, 'Bring them both to me and hear them out').flags.incidentHeard).toBe(true);
    expect(P(s, 'Confine them both to quarters').flags.punishedUnheard).toBe(true);
  });

  it('the launch asked past the line into the dust is the reckless choice; holding at the line is safe', () => {
    const seed = seedWhere((v) => v.reference === 'cluster' && v.pilot === 'eager');
    const s = until(P(startT(seed), 'Varga, scan the sky', 'Send the Petrel out for a parallax baseline'), (x) => !!x.flags.askedFurther || knows(x, 'reference'), 8);
    if (s.flags.askedFurther) {
      expect(P(s, 'Petrel, go further').flags.launchRisked).toBe(true);
      expect(P(s, 'Petrel, hold at the line').flags.launchRisked ?? false).toBe(false);
    } else expect(knows(s, 'reference')).toBe(true);
  });
});

describe('orders and the interpreter', () => {
  it('orders and questions reach the scenario', () => {
    const s = startT(4);
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    for (const o of [
      'Varga, scan the sky',
      'Varga, take a spectrum of the red star',
      "Varga, check the computer's position",
      'Send the Petrel out for a parallax baseline',
      'Adeyemi, plot our position',
      "Varga, check Adeyemi's fix",
      'Chief, diagnose the jump drive',
      'Chief, make a test hop',
      'Chief, boost the transmitter',
      'Szabo, send a distress call with our position',
      'Address the crew: we are lost, and here is what we are doing.',
      'Put the off-watch crew on the star survey',
      'Stand down the off-watch crew to rest in turns',
      'Ration everyone equally, officers included',
      'Log the star as Taluun',
      'Bring them both to me and hear them out',
    ]) {
      const r = interpretSync(o, ctx) as { kind: string; actions?: { type: string }[] };
      expect(r, o).toMatchObject({ kind: 'actions' });
      for (const a of r.actions ?? []) expect(a.type, o).toBe('improvise');
    }
    void imp;
    for (const q of ['Marrow, how is the crew?', 'Marrow, what do you recommend?', 'Chief, what is wrong with the drive?', 'how long do we have?', 'Doctor, how is Adeyemi?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startT(5);
    for (let i = 0; i < 20 && !s.outcome; i++) {
      for (const o of FL_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
        expect(r.kind, o).not.toBe('unrecognised');
      }
      s = playT(s, [PLAN28[i] ?? 'wait']);
    }
  });

  it('a long address to the crew stays one address, and a reason stays with its order', () => {
    const s = P(startT(4), 'Address the crew: we are lost, the computer was wrong, and here is honestly what we are doing about it.');
    expect(logText(s)).not.toMatch(/didn't understand/);
    expect(s.flags.truthTold).toBe(true);
    const r = P(startT(4), 'Ration everyone equally, officers included');
    expect(r.flags.rationsFair).toBe(true);
  });

  it("Tactical will not lock or fire on the Petrel: she is one of ours, with people aboard", () => {
    const s = playT(startT(4), ['lock weapons on the Petrel', 'fire on the Petrel', 'wait']);
    expect(s.ships.halcyon.weapons.target ?? null).not.toBe('kestrel');
    expect(s.ships.kestrel.destroyed).toBeFalsy();
    expect(logText(s)).toMatch(/is one of ours/);
  });

  it('the coxswain is spoken to in person, and on the launch channel plain speech goes to Lt. Hartwell', () => {
    const s = P(startT(4), 'hail the coxswain');
    const n = s.log.length;
    const t = P(s, 'Coxswain, what do they need?');
    expect(t.log.slice(n).some((e) => /Ashdown/.test(e.speaker)), logText(t).slice(-500)).toBe(true);
    const r = P(startT(4), 'hail the Petrel');
    const m = r.log.length;
    const u = P(r, 'Stand by, Petrel.');
    expect(u.log.slice(m).some((e) => /Hartwell/.test(e.speaker)), logText(u).slice(-500)).toBe(true);
  });

  it('"begin first light" during the simulation never launches anything', () => {
    const b = playT(startT(4), ['begin first light at taluun']);
    expect(b.uiRequest ?? null).toBeNull();
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 8, 10, 19, 31, 44, 55];
    const cmds = [
      ['Marrow, how is the crew?', 'Marrow, what do you recommend?', 'status', 'wait', 'Marrow, what do you recommend?', 'how long do we have?', 'Chief, how are the stores?', 'wait', 'Marrow, what do you recommend?'],
      ['scan the Petrel', 'scan the area', 'scan the Heron', 'scan the Halcyon', 'scan the sky', 'hail the Petrel', 'Go out to the line for a parallax baseline', 'close the channel', ...waits(6)],
      ['hail the coxswain', 'Coxswain, how are the lower decks?', 'Coxswain, what do they need?', 'Coxswain, tell them we will be home soon.', ...waits(5)],
      ['Szabo, send a distress call', 'Chief, boost the transmitter', 'Chief, boost the transmitter', 'send our position to the Heron', 'hail the Heron', 'Where are you?', 'close the channel', ...waits(6)],
      ["Adeyemi, lay in the computer's course", 'charge the jump drive', 'wait', 'wait', 'engage the jump drive'],
      ['xyzzy plugh', 'go ahead', 'fire', 'why?', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help', 'status'],
      ['Chief, make a test hop', 'Chief, diagnose the jump drive', 'wait', 'wait', 'Chief, make a test hop', 'Chief, make a test hop', 'Chief, make a test hop'],
      ['Address the crew: we know exactly where we are.', 'Cut the crew rations, officers stay on full rations', 'Confine them both to quarters', 'Petition denied.', ...waits(8)],
      ['target the Petrel', 'fire', 'red alert', 'raise shields', 'arm weapons', 'wait'],
      ['tractor the Petrel', 'beam the Petrel crew aboard', 'evacuate the Petrel', 'repair the Petrel', 'wait'],
      ['Send the Petrel out to relay our call', 'wait', 'Petrel, go further', 'Szabo, send a distress call', ...waits(6)],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playT(startT(seed), c, false), false);
        const text = logText(s);
        expect(text, `seed ${seed} ${c[0]}`).not.toMatch(LEAK);
        const bad = /\[missing|\bthe the\b|\ba the\b|undefined/i.exec(text) ?? /\bNaN\b/.exec(text);
        expect(bad ? `[${bad[0]}] ` + text.slice(Math.max(0, bad.index - 60), bad.index + 60) : null, `seed ${seed} ${c[0]}`).toBeNull();
        expect(text).not.toMatch(/\bAgency\b/);
        expect(checkInvariants(s)).toEqual([]);
        expect(s.outcome, `seed ${seed} ${c[0]}`).not.toBeNull();
        expect(settled(s) || s.turn >= 30 || !!s.flags.jumped).toBeTruthy();
        for (const k of Object.keys(s.counters)) expect(Number.isInteger(s.counters[k]), k).toBe(true);
        expect(s.objectives.filter((o) => o.status === 'active')).toEqual([]);
        expect(s.ships.halcyon.souls).toBeGreaterThanOrEqual(212);
      }
    }
  });

  it("the smoke test's plan on seed 5 reaches Home by the Stars in the engine", () => {
    const s = untilEnd(playT(startT(5), PLAN28));
    expect(s.outcome?.id, logText(s).slice(-800)).toBe('home-by-the-stars');
    expect(logText(s)).toMatch(/the Yarrow Cluster/);
    expect(logText(s)).toMatch(/one long jump left/);
    expect(logText(s)).toMatch(/I have a fix/);
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(untilEnd(tend(byBook(startT(seed)))).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = book(7);
    expect(knows(s, 'position')).toBe(true);
    expect(s.facts.position.discoveredTurn).not.toBeNull();
    expect(Object.values(FL_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id).sort()).toEqual(['mission', 'passenger_identity']);
  });
});
