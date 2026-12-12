/**
 * Training Simulation 029 — catalogue entry, launch by voice or typed command, the Mission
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
import { NP_SIM, logText, playN as playX, startN as startX, waits } from './helpers';

const G = NP_SIM;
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
  it('The Exchange at Neutral Point is simulation #29 and is registered', () => {
    const x = SIMULATIONS[28];
    expect(x).toMatchObject({ number: 29, trainingId: 'TRN-neutral', scenarioId: 'neutral-point', name: 'The Exchange at Neutral Point' });
    expect(x.title).toBe('Training Simulation 029: The Exchange at Neutral Point');
    expect(scenarioFor('neutral-point')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['neutral-point']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(29);
    expect(Object.keys(TRAINING_SCENARIOS).length).toBeGreaterThanOrEqual(29);
    expect(x.blurb).not.toMatch(/Agency/);
    expect(x.blurb).toMatch(/\bISA\b/);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['the exchange at neutral point', 'TRN-neutral'], ['exchange at neutral point', 'TRN-neutral'], ['neutral point', 'TRN-neutral'], ['prisoner exchange', 'TRN-neutral'], ['029', 'TRN-neutral'], ['29', 'TRN-neutral'], ['twenty-nine', 'TRN-neutral'], ['twenty nine', 'TRN-neutral'], ['twenty-ninth', 'TRN-neutral'], ['number twenty nine', 'TRN-neutral'],
      ['first light at taluun', 'TRN-taluun'], ['taluun', 'TRN-taluun'], ['twenty-eight', 'TRN-taluun'], ['twenty-eighth', 'TRN-taluun'], ['red harvest', 'TRN-harvest'], ['twenty-seven', 'TRN-harvest'], ['silent running', 'TRN-silent'], ['twenty', 'TRN-gravity'], ['first', 'TRN-kestrel'], ['the first simulation', 'TRN-kestrel'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Exchange at Neutral Point simulation" asks for simulation #29', () => {
    for (const line of ['Computer, begin the Exchange at Neutral Point simulation.', 'computer begin the exchange at neutral point simulation', 'Computer, run simulation twenty-nine', 'Computer, run simulation twenty nine', 'Computer, start simulation 29', 'Computer, begin simulation number twenty-nine', 'Computer, run the twenty-ninth simulation', 'Computer, begin The Exchange at Neutral Point', 'Computer, begin the Neutral Point simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-neutral' });
  });

  it('inside it, "begin the exchange" is not a launch', () => {
    const s = playX(startX(5), ['begin the exchange']);
    expect(s.uiRequest ?? null).toBeNull();
    expect(s.scenarioId).toBe('neutral-point');
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the First Light at Taluun simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-taluun' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-eight').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-taluun' });
    expect(sayB(bridge(), 'Computer, begin the Red Harvest simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-harvest' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
    expect(sayB(bridge(), 'Computer, begin the first simulation').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-kestrel' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('The Exchange at Neutral Point');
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

  it('declares distinct voice hints for Legate Vossberg, Stationmaster Duquesne and Commander Whitcombe', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['duquesne', 'vossberg', 'whitcombe']);
    expect(v.vossberg.gender).toBe('female');
    expect(v.duquesne.gender).toBe('male');
    expect(v.whitcombe.gender).toBe('male');
    const all = [v.vossberg, v.duquesne, v.whitcombe];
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
  it('links The Exchange at Neutral Point to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 29));
    expect(linked.map((r) => r.id).sort()).toEqual(['asylum-2', 'care-1', 'conduct-1', 'conduct-2', 'contact-2', 'health-2', 'honesty-1', 'orders-2', 'roe-2']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 29)!;
      expect(t.title).toBe('The Exchange at Neutral Point');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).toMatch(/^[A-Z].*\.$/);
      expect(t.purpose).not.toMatch(/Neutral Point|Plainchant|Vossberg|Duquesne|Whitcombe|Albrecht|Abbott|Varnum|Marten|Directorate|tracer|sedative|recorder|implant|impostor|detail|courier|stationmaster|legate/i);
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
  const NOW = () => new Date('2026-12-09T00:30:00Z');

  it('the archive lists it, and a run is filed under #29 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-neutral');
    const sess = u.startTraining('TRN-neutral', 31);
    expect(sess.state.scenarioId).toBe('neutral-point');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-neutral', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-neutral'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ['Ask Commander Whitcombe what he has done', "Szabo, listen to the courier's traffic", 'hail the Plainchant', 'We are ready when you are.', 'close the channel', 'wait']);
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
    const sess = u.startTraining('TRN-neutral', 8);
    const s = playX(completeIntro(sess.state, G), ["Rask, search Albrecht's effects", ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
