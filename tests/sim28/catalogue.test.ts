/**
 * Training Simulation 028 — catalogue entry, launch by voice or typed command, the Mission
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
import { FL_SIM, logText, playT as playX, startT as startX, waits } from './helpers';

const G = FL_SIM;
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
  it('First Light at Taluun is simulation #28 and is registered', () => {
    const x = SIMULATIONS[27];
    expect(x).toMatchObject({ number: 28, trainingId: 'TRN-taluun', scenarioId: 'first-light', name: 'First Light at Taluun' });
    expect(x.title).toBe('Training Simulation 028: First Light at Taluun');
    expect(scenarioFor('first-light')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['first-light']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(28);
    expect(x.blurb).not.toMatch(/Agency/);
    expect(x.blurb).toMatch(/\bISA\b/);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['first light at taluun', 'TRN-taluun'], ['first light', 'TRN-taluun'], ['taluun', 'TRN-taluun'], ['028', 'TRN-taluun'], ['28', 'TRN-taluun'], ['twenty-eight', 'TRN-taluun'], ['twenty eight', 'TRN-taluun'], ['twenty-eighth', 'TRN-taluun'], ['number twenty eight', 'TRN-taluun'],
      ['red harvest', 'TRN-harvest'], ['durren', 'TRN-harvest'], ['twenty-seven', 'TRN-harvest'], ['twenty-seventh', 'TRN-harvest'], ['silent running', 'TRN-silent'], ['twenty-six', 'TRN-silent'], ['shards of oriel', 'TRN-oriel'], ['twenty', 'TRN-gravity'], ['first', 'TRN-kestrel'], ['the first simulation', 'TRN-kestrel'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the First Light at Taluun simulation" asks for simulation #28', () => {
    for (const line of ['Computer, begin the First Light at Taluun simulation.', 'computer begin the first light at taluun simulation', 'Computer, run simulation twenty-eight', 'Computer, run simulation twenty eight', 'Computer, start simulation 28', 'Computer, begin simulation number twenty-eight', 'Computer, run the twenty-eighth simulation', 'Computer, begin First Light at Taluun', 'Computer, begin the Taluun simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-taluun' });
  });

  it('inside it, "begin first light" is not a launch', () => {
    const s = playX(startX(5), ['begin first light']);
    expect(s.uiRequest ?? null).toBeNull();
    expect(s.scenarioId).toBe('first-light');
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Red Harvest simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-harvest' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-seven').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-harvest' });
    expect(sayB(bridge(), 'Computer, begin the Silent Running simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-silent' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
    expect(sayB(bridge(), 'Computer, begin the first simulation').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-kestrel' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('First Light at Taluun');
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

  it('declares distinct voice hints for Lt. Hartwell, Captain Quintero and Coxswain Ashdown', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['ashdown', 'hartwell', 'quintero']);
    expect(v.hartwell.gender).toBe('female');
    expect(v.quintero.gender).toBe('male');
    expect(v.ashdown.gender).toBe('male');
    const all = [v.hartwell, v.quintero, v.ashdown];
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
  it('links First Light at Taluun to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 28));
    expect(linked.map((r) => r.id).sort()).toEqual(['care-2', 'cmd-1', 'cmd-6', 'custody-1', 'health-2', 'honesty-1', 'orders-1', 'roe-3']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 28)!;
      expect(t.title).toBe('First Light at Taluun');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).not.toMatch(/Taluun|Petrel|Hartwell|Heron|Quintero|Ashdown|coxswain|Wexley|Heriot|Asra|Yarrow|misfire|jump|petition|ration|navigator|launch|star/i);
      const nums = r.internal.training.map((x) => x.simulation);
      expect(nums).toEqual([...nums].sort((a, b) => a - b));
    }
  });

  it('every regulation the evaluation cites exists in the handbook', () => {
    const ids = new Set(ARTICLES.map((r) => r.id));
    for (const id of G.evaluation!.regulations) expect(ids.has(id), id).toBe(true);
    for (const m of G.evaluation!.markers) if (m.regulation) expect(ids.has(m.regulation), m.id).toBe(true);
  });
});

describe('Mission Archive, saves and timeline isolation', () => {
  const NOW = () => new Date('2026-12-08T00:30:00Z');

  it('the archive lists it, and a run is filed under #28 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-taluun');
    const sess = u.startTraining('TRN-taluun', 31);
    expect(sess.state.scenarioId).toBe('first-light');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-taluun', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-taluun'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ['Marrow, how is the crew?', 'Varga, scan the sky', 'Chief, diagnose the jump drive', 'hail the Petrel', 'Stand by, Petrel.', 'close the channel', 'wait']);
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
    const sess = u.startTraining('TRN-taluun', 8);
    const s = playX(completeIntro(sess.state, G), ['Varga, scan the sky', ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
