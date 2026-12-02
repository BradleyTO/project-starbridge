/**
 * Training Simulation 024 — catalogue entry, launch by voice or typed command, the Mission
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
import { HB_SIM, logText, playH as playX, startH as startX, waits } from './helpers';

const G = HB_SIM;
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
  it('Honour Bound is simulation #24 and is registered', () => {
    const x = SIMULATIONS[23];
    expect(x).toMatchObject({ number: 24, trainingId: 'TRN-honour', scenarioId: 'honour-bound', name: 'Honour Bound' });
    expect(x.title).toBe('Training Simulation 024: Honour Bound');
    expect(scenarioFor('honour-bound')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['honour-bound']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(24);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['honour bound', 'TRN-honour'], ['honor bound', 'TRN-honour'], ['the tilting', 'TRN-honour'], ['stormcairn', 'TRN-honour'], ['024', 'TRN-honour'], ['24', 'TRN-honour'], ['twenty-four', 'TRN-honour'], ['twenty four', 'TRN-honour'], ['twenty-fourth', 'TRN-honour'], ['number twenty four', 'TRN-honour'],
      ['wake of the sundered', 'TRN-sundered'], ['23', 'TRN-sundered'], ['twenty-three', 'TRN-sundered'], ['twenty-third', 'TRN-sundered'], ['exodus at cinder vale', 'TRN-exodus'], ['twenty-two', 'TRN-exodus'], ['twenty-one', 'TRN-ninefold'], ["gravity's edge", 'TRN-gravity'], ['twenty', 'TRN-gravity'], ['the glass nebula', 'TRN-glass'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Honour Bound simulation" asks for simulation #24', () => {
    for (const line of ['Computer, begin the Honour Bound simulation.', 'computer begin the honour bound simulation', 'Computer, begin the Honor Bound simulation', 'Computer, run simulation twenty-four', 'Computer, run simulation twenty four', 'Computer, start simulation 24', 'Computer, begin simulation number twenty-four', 'Computer, run the twenty-fourth simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-honour' });
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Wake of the Sundered simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-sundered' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-three').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-sundered' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-two').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-exodus' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('Honour Bound');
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

  it('declares distinct voice hints for the clan captain and the Arbiter', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['hythe', 'idaro']);
    expect(v.idaro.gender).toBe('male');
    expect(v.hythe.gender).toBe('female');
    expect(v.idaro.locales).not.toEqual(v.hythe.locales);
    expect(v.idaro.pitch).not.toBe(v.hythe.pitch);
    expect(v.idaro.rate).not.toBe(v.hythe.rate);
  });

  it("uses the captain's rank and name, and adds no other customisable names", () => {
    expect(logText(startX(1))).toMatch(/Captain/);
    expect(G.roleHolders).toBeDefined();
  });
});

describe('handbook cross-references', () => {
  it('links Honour Bound to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 24));
    expect(linked.map((r) => r.id).sort()).toEqual(['cmd-4', 'contact-2', 'honesty-1', 'roe-2', 'roe-3']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 24)!;
      expect(t.title).toBe('Honour Bound');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).not.toMatch(/Saradai|Stormcairn|Remembrance|Idaro|Hythe|Arbiter|tilting|lane|witness|mark|cairn|beacon|procession|trader|apolog|stop|starboard|port|break|grief|griev/i);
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
  const NOW = () => new Date('2026-12-01T00:30:00Z');

  it('the archive lists it, and a run is filed under #24 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-honour');
    const sess = u.startTraining('TRN-honour', 31);
    expect(sess.state.scenarioId).toBe('honour-bound');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-honour', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-honour'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ['Szabo, study the custom', 'hail the Stormcairn', 'close the channel', 'wait', 'wait']);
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
    const sess = u.startTraining('TRN-honour', 8);
    const s = playX(completeIntro(sess.state, G), ['hold course', ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
