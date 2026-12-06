/**
 * Training Simulation 026 — catalogue entry, launch by voice or typed command, the Mission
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
import { SR_SIM, logText, playS as playX, startS as startX, waits } from './helpers';

const G = SR_SIM;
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
  it('Silent Running is simulation #26 and is registered', () => {
    const x = SIMULATIONS[25];
    expect(x).toMatchObject({ number: 26, trainingId: 'TRN-silent', scenarioId: 'silent-running', name: 'Silent Running' });
    expect(x.title).toBe('Training Simulation 026: Silent Running');
    expect(scenarioFor('silent-running')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['silent-running']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(26);
    expect(x.blurb).not.toMatch(/Agency/);
    expect(x.blurb).toMatch(/\bISA\b/);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['silent running', 'TRN-silent'], ['running silent', 'TRN-silent'], ['the elvet marches', 'TRN-silent'], ['hammerfall', 'TRN-silent'], ['exercise hammerfall', 'TRN-silent'], ['026', 'TRN-silent'], ['26', 'TRN-silent'], ['twenty-six', 'TRN-silent'], ['twenty six', 'TRN-silent'], ['twenty-sixth', 'TRN-silent'], ['number twenty six', 'TRN-silent'],
      ['shards of oriel', 'TRN-oriel'], ['twenty-five', 'TRN-oriel'], ['twenty-fifth', 'TRN-oriel'], ['honour bound', 'TRN-honour'], ['twenty-four', 'TRN-honour'], ['wake of the sundered', 'TRN-sundered'], ['twenty-three', 'TRN-sundered'], ['twenty-two', 'TRN-exodus'], ['twenty-one', 'TRN-ninefold'], ['twenty', 'TRN-gravity'], ['the glass nebula', 'TRN-glass'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Silent Running simulation" asks for simulation #26', () => {
    for (const line of ['Computer, begin the Silent Running simulation.', 'computer begin the silent running simulation', 'Computer, begin the Hammerfall simulation', 'Computer, run simulation twenty-six', 'Computer, run simulation twenty six', 'Computer, start simulation 26', 'Computer, begin simulation number twenty-six', 'Computer, run the twenty-sixth simulation', 'Computer, begin Hammerfall'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-silent' });
  });

  it('inside it, "begin silent running" is an order to the ship, not a launch', () => {
    const s = playX(startX(5), ['Chief, begin silent running']);
    expect(s.uiRequest ?? null).toBeNull();
    expect(s.scenarioId).toBe('silent-running');
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Shards of Oriel simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-oriel' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-five').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-oriel' });
    expect(sayB(bridge(), 'Computer, begin the Honour Bound simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-honour' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-four').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-honour' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-three').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-sundered' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('Silent Running');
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

  it('declares distinct voice hints for Commander Solberg and Captain Reuter', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['reuter', 'solberg']);
    expect(v.solberg.gender).toBe('female');
    expect(v.reuter.gender).toBe('female');
    const all = [v.solberg, v.reuter];
    expect(new Set(all.map((x) => x.pitch)).size).toBe(2);
    expect(new Set(all.map((x) => x.rate)).size).toBe(2);
    expect(new Set(all.map((x) => x.locales?.[0])).size).toBe(2);
  });

  it("uses the captain's rank and name, and adds no other customisable names", () => {
    expect(logText(startX(1))).toMatch(/Captain/);
    expect(G.roleHolders).toBeDefined();
  });
});

describe('handbook cross-references', () => {
  it('links Silent Running to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 26));
    expect(linked.map((r) => r.id).sort()).toEqual(['border-accords-2', 'cmd-4', 'conduct-2', 'contact-3', 'roe-2', 'roe-3']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 26)!;
      expect(t.title).toBe('Silent Running');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).not.toMatch(/Whinmoor|Solberg|Tangent|Reuter|Wehr|Elvet|Marches|Harwick|Hammerfall|picket|strike|drill|sensor|net\b|heat|vent|probe|squadron|raid/i);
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
  const NOW = () => new Date('2026-12-03T00:30:00Z');

  it('the archive lists it, and a run is filed under #26 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-silent');
    const sess = u.startTraining('TRN-silent', 31);
    expect(sess.state.scenarioId).toBe('silent-running');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-silent', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-silent'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ["Szabo, listen to the fleet's traffic", 'Chief, take us dark', 'hail Whinmoor', 'close the channel', 'wait', 'wait']);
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
    const sess = u.startTraining('TRN-silent', 8);
    const s = playX(completeIntro(sess.state, G), ["Szabo, listen to the fleet's traffic", ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
