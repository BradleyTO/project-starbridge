/**
 * Training Simulation 030 — catalogue entry, launch by voice or typed command, the Mission
 * Archive listing, voice hints, saves, and timeline isolation (canon untouched).
 */
import { describe, expect, it } from 'vitest';
import { submit } from '../../src/engine/game';
import { checkInvariants } from '../../src/engine/invariants';
import { completeIntro } from '../../src/engine/turn';
import type { WorldState } from '../../src/engine/types';
import { bridgeScenario, createBridge } from '../../src/scenarios/bridge';
import { SIMULATIONS, simulationByName } from '../../src/scenarios/catalogue';
import { TRAINING_SCENARIOS, scenarioFor } from '../../src/scenarios/registry';
import { Universe } from '../../src/universe/controller';
import { defaultLedger } from '../../src/universe/credits';
import { KEYS, localRepository, memoryStorage } from '../../src/universe/repository';
import { openCanonicalContext } from '../../src/universe/gate';
import { newCanon } from '../../src/universe/canon';
import { loadGame, saveGame } from '../../src/engine/persistence';
import { ARTICLES } from '../../src/handbook/articles';
import { HG_SIM, logText, playH as playX, startH as startX, waits } from './helpers';

const G = HG_SIM;
const B = bridgeScenario;
const bridge = () => completeIntro(createBridge(7), B);
const sayB = (s: WorldState, ...cmds: string[]) => {
  for (const c of cmds) {
    s = submit(B, s, c);
    expect(checkInvariants(s), c).toEqual([]);
  }
  return s;
};

describe('catalogue and registry', () => {
  it('Last Watch at Halden Gate is simulation #30 and is registered', () => {
    const x = SIMULATIONS[29];
    expect(x).toMatchObject({ number: 30, trainingId: 'TRN-halden', scenarioId: 'halden-gate', name: 'Last Watch at Halden Gate' });
    expect(x.title).toBe('Training Simulation 030: Last Watch at Halden Gate');
    expect(scenarioFor('halden-gate')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['halden-gate']).toBe(G);
    expect(SIMULATIONS.length).toBe(30);
    expect(Object.keys(TRAINING_SCENARIOS).length).toBe(30);
    expect(SIMULATIONS.map((s) => s.number)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(x.blurb).not.toMatch(/Agency/);
    expect(x.blurb).toMatch(/\bISA\b/);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['last watch at halden gate', 'TRN-halden'], ['last watch', 'TRN-halden'], ['halden gate', 'TRN-halden'], ['halden', 'TRN-halden'], ['030', 'TRN-halden'], ['30', 'TRN-halden'], ['thirty', 'TRN-halden'], ['thirtieth', 'TRN-halden'], ['number thirty', 'TRN-halden'],
      ['the exchange at neutral point', 'TRN-neutral'], ['neutral point', 'TRN-neutral'], ['twenty-nine', 'TRN-neutral'], ['twenty-ninth', 'TRN-neutral'], ['quarantine at tallis gate', 'TRN-tallis'], ['tallis gate', 'TRN-tallis'], ['first light at taluun', 'TRN-taluun'], ['twenty', 'TRN-gravity'], ['first', 'TRN-kestrel'], ['the first simulation', 'TRN-kestrel'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Last Watch at Halden Gate simulation" asks for simulation #30', () => {
    for (const line of ['Computer, begin the Last Watch at Halden Gate simulation.', 'computer begin the last watch at halden gate simulation', 'Computer, run simulation thirty', 'Computer, start simulation 30', 'Computer, begin simulation number thirty', 'Computer, run the thirtieth simulation', 'Computer, begin Last Watch at Halden Gate', 'Computer, begin the Halden Gate simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-halden' });
  });

  it('inside it, "begin the last watch" is not a launch', () => {
    const s = playX(startX(5), ['begin the last watch']);
    expect(s.uiRequest ?? null).toBeNull();
    expect(s.scenarioId).toBe('halden-gate');
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Exchange at Neutral Point simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-neutral' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-nine').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-neutral' });
    expect(sayB(bridge(), 'Computer, begin the Quarantine at Tallis Gate simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-tallis' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
    expect(sayB(bridge(), 'Computer, begin the first simulation').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-kestrel' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('Last Watch at Halden Gate');
    expect(text).toMatch(/"begin the [A-Z][^"]* simulation"/);
    expect(text).not.toMatch(/the The\b/);
  });

  it('inside it, beginning another simulation is refused and ending it asks to return', () => {
    let s = playX(startX(5), ['Computer, begin the Quiet Signal simulation']);
    expect(s.uiRequest ?? null).toBeNull();
    expect(logText(s)).toMatch(/already running/);
    s = playX(s, ['Computer, end the simulation']);
    expect(s.uiRequest?.kind).toBe('endSim');
  });

  it('declares distinct voice hints for Controller Brodersen, Commander Saalfeld and Master Lindqvist', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['brodersen', 'lindqvist', 'saalfeld']);
    expect(v.brodersen.gender).toBe('female');
    expect(v.saalfeld.gender).toBe('male');
    expect(v.lindqvist.gender).toBe('female');
    const all = [v.brodersen, v.saalfeld, v.lindqvist];
    expect(new Set(all.map((x) => x.pitch)).size).toBe(3);
    expect(new Set(all.map((x) => x.rate)).size).toBe(3);
    expect(new Set(all.map((x) => x.locales?.[0])).size).toBe(3);
  });

  it("uses the captain's rank and name, and adds no other customisable names", () => {
    expect(logText(startX(1))).toMatch(/Captain/);
    expect(G.roleHolders).toBeDefined();
  });
});

describe('handbook cross-references', () => {
  it('links Last Watch at Halden Gate to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 30));
    expect(linked.map((r) => r.id).sort()).toEqual(['care-1', 'care-2', 'cmd-1', 'cmd-2', 'cmd-3', 'health-2', 'honesty-1', 'roe-2', 'warn-1']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 30)!;
      expect(t.title).toBe('Last Watch at Halden Gate');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).toMatch(/^[A-Z].*\.$/);
      expect(t.purpose).not.toMatch(/Halden|Caliper|Saalfeld|Brodersen|Lindqvist|Tarrant|Marchesa|Wyvern|Directorate|cutter|core|yacht|carrier/i);
      const nums = r.internal.training.map((x) => x.simulation);
      expect(nums).toEqual([...nums].sort((a, b) => a - b));
    }
    expect(ARTICLES.some((r) => r.internal.training.some((t) => t.planned))).toBe(false);
  });

  it('every regulation the evaluation cites exists in the handbook', () => {
    const ids = new Set(ARTICLES.map((r) => r.id));
    for (const id of G.evaluation!.regulations) expect(ids.has(id), id).toBe(true);
    for (const m of G.evaluation!.markers) if (m.regulation) expect(ids.has(m.regulation), m.id).toBe(true);
  });
});

describe('Mission Archive, saves and timeline isolation', () => {
  const NOW = () => new Date('2026-12-11T00:30:00Z');

  it('the archive lists it, and a run is filed under #30 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-halden');
    const sess = u.startTraining('TRN-halden', 31);
    expect(sess.state.scenarioId).toBe('halden-gate');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-halden', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-halden'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ['Marrow, you have the board', 'Doctor, how is the bridge crew holding up?', 'hail the Caliper', 'It is a fire on the station, nothing more.', 'close the channel', 'wait']);
    const storage = memoryStorage();
    saveGame(s, storage, 'test');
    const loaded = loadGame(storage);
    expect(loaded.ok).toBe(true);
    const back = (loaded as { state: WorldState }).state;
    expect(back).toEqual(s);
    expect(scenarioFor(back.scenarioId)).toBe(G);
    expect(playX(back, ['wait']).turn).toBe(s.turn + 1);
  });

  it('timeline isolation: playing it to an ending leaves canonical storage byte-identical', () => {
    const storage = memoryStorage();
    const repo = localRepository(storage, defaultLedger);
    repo.canon.initialise(openCanonicalContext({ livingUniverse: true }), newCanon({ profileId: 'p', seed: 3, appVersion: 'test' }));
    const before = storage.getItem(KEYS.canon);
    const u = new Universe({ repo, appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    const sess = u.startTraining('TRN-halden', 8);
    const s = playX(completeIntro(sess.state, G), ['Okafor, take the fire', ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
