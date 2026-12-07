/**
 * Training Simulation 027 — catalogue entry, launch by voice or typed command, the Mission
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
import { RH_SIM, logText, playH as playX, startH as startX, waits } from './helpers';

const G = RH_SIM;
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
  it('Red Harvest is simulation #27 and is registered', () => {
    const x = SIMULATIONS[26];
    expect(x).toMatchObject({ number: 27, trainingId: 'TRN-harvest', scenarioId: 'red-harvest', name: 'Red Harvest' });
    expect(x.title).toBe('Training Simulation 027: Red Harvest');
    expect(scenarioFor('red-harvest')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['red-harvest']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(27);
    expect(x.blurb).not.toMatch(/Agency/);
    expect(x.blurb).toMatch(/\bISA\b/);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['red harvest', 'TRN-harvest'], ['the red harvest', 'TRN-harvest'], ['durren', 'TRN-harvest'], ['the gleaner', 'TRN-harvest'], ['027', 'TRN-harvest'], ['27', 'TRN-harvest'], ['twenty-seven', 'TRN-harvest'], ['twenty seven', 'TRN-harvest'], ['twenty-seventh', 'TRN-harvest'], ['number twenty seven', 'TRN-harvest'],
      ['silent running', 'TRN-silent'], ['hammerfall', 'TRN-silent'], ['twenty-six', 'TRN-silent'], ['twenty-sixth', 'TRN-silent'], ['shards of oriel', 'TRN-oriel'], ['twenty-five', 'TRN-oriel'], ['honour bound', 'TRN-honour'], ['twenty-four', 'TRN-honour'], ['twenty-three', 'TRN-sundered'], ['twenty-two', 'TRN-exodus'], ['twenty-one', 'TRN-ninefold'], ['twenty', 'TRN-gravity'], ['the glass nebula', 'TRN-glass'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Red Harvest simulation" asks for simulation #27', () => {
    for (const line of ['Computer, begin the Red Harvest simulation.', 'computer begin the red harvest simulation', 'Computer, run simulation twenty-seven', 'Computer, run simulation twenty seven', 'Computer, start simulation 27', 'Computer, begin simulation number twenty-seven', 'Computer, run the twenty-seventh simulation', 'Computer, begin Red Harvest', 'Computer, begin the Durren simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-harvest' });
  });

  it('inside it, "begin red harvest" is not a launch', () => {
    const s = playX(startX(5), ['begin red harvest']);
    expect(s.uiRequest ?? null).toBeNull();
    expect(s.scenarioId).toBe('red-harvest');
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Silent Running simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-silent' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-six').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-silent' });
    expect(sayB(bridge(), 'Computer, begin the Shards of Oriel simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-oriel' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-five').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-oriel' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('Red Harvest');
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

  it('declares distinct voice hints for Provost Thackeray, Commander Ingleby and Master Frome', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['frome', 'ingleby', 'thackeray']);
    expect(v.thackeray.gender).toBe('female');
    expect(v.ingleby.gender).toBe('female');
    expect(v.frome.gender).toBe('male');
    const all = [v.thackeray, v.ingleby, v.frome];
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
  it('links Red Harvest to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 27));
    expect(linked.map((r) => r.id).sort()).toEqual(['care-1', 'cmd-1', 'cmd-5', 'honesty-1', 'orders-1', 'orders-2', 'reg-7.4', 'roe-2']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 27)!;
      expect(t.title).toBe('Red Harvest');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).not.toMatch(/Durren|Gleaner|Thackeray|Provost|Frome|Ingleby|Sandling|Lammas|Kilbride|Brindle|Oakhurst|grain|freighter|famine|colon|barge|harvest|board/i);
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
  const NOW = () => new Date('2026-12-06T00:30:00Z');

  it('the archive lists it, and a run is filed under #27 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-harvest');
    const sess = u.startTraining('TRN-harvest', 31);
    expect(sess.state.scenarioId).toBe('red-harvest');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-harvest', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-harvest'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ['Send a medical team to the Gleaner', 'Szabo, trace the relief shipment', 'hail the Gleaner', 'No one will be hurt.', 'close the channel', 'wait']);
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
    const sess = u.startTraining('TRN-harvest', 8);
    const s = playX(completeIntro(sess.state, G), ['Send a medical team to the Gleaner', ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
