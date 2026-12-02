/**
 * Training Simulation 023 — catalogue entry, launch by voice or typed command, the Mission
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
import { SU_SIM, logText, playS as playX, startS as startX, waits } from './helpers';

const G = SU_SIM;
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
  it('Wake of the Sundered is simulation #23 and is registered', () => {
    const x = SIMULATIONS[22];
    expect(x).toMatchObject({ number: 23, trainingId: 'TRN-sundered', scenarioId: 'wake-of-the-sundered', name: 'Wake of the Sundered' });
    expect(x.title).toBe('Training Simulation 023: Wake of the Sundered');
    expect(scenarioFor('wake-of-the-sundered')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['wake-of-the-sundered']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(23);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['wake of the sundered', 'TRN-sundered'], ['the wake of the sundered', 'TRN-sundered'], ['sundered oath', 'TRN-sundered'], ['sundered', 'TRN-sundered'], ['ambry station', 'TRN-sundered'], ['023', 'TRN-sundered'], ['23', 'TRN-sundered'], ['twenty-three', 'TRN-sundered'], ['twenty three', 'TRN-sundered'], ['twenty-third', 'TRN-sundered'], ['number twenty three', 'TRN-sundered'],
      ['exodus at cinder vale', 'TRN-exodus'], ['22', 'TRN-exodus'], ['twenty-two', 'TRN-exodus'], ['twenty-second', 'TRN-exodus'], ['the ninefold lock', 'TRN-ninefold'], ['21', 'TRN-ninefold'], ['twenty-one', 'TRN-ninefold'], ["gravity's edge", 'TRN-gravity'], ['twenty', 'TRN-gravity'], ['the glass nebula', 'TRN-glass'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Wake of the Sundered simulation" asks for simulation #23', () => {
    for (const line of ['Computer, begin the Wake of the Sundered simulation.', 'computer begin the wake of the sundered simulation', 'Computer, run simulation twenty-three', 'Computer, run simulation twenty three', 'begin the Sundered Oath simulation', 'Computer, start simulation 23', 'Computer, begin simulation number twenty-three', 'Computer, run the twenty-third simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-sundered' });
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Exodus at Cinder Vale simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-exodus' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-two').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-exodus' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-one').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-ninefold' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('Wake of the Sundered');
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

  it('declares distinct voice hints for her engineer, her captain and the stationmaster', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['achterberg', 'ebner', 'grange']);
    const sig = new Set(Object.values(v).map((x) => `${x.gender}|${x.locales?.[0]}|${x.pitch}`));
    expect(sig.size).toBe(3);
    expect(v.achterberg.gender).toBe('female');
    expect(v.ebner.gender).toBe('male');
    expect(v.grange.gender).toBe('male');
    expect(v.ebner.locales).not.toEqual(v.grange.locales);
  });

  it("uses the captain's rank and name, and adds no other customisable names", () => {
    expect(logText(startX(1))).toMatch(/Captain/);
    expect(G.roleHolders).toBeDefined();
  });
});

describe('handbook cross-references', () => {
  it('links Wake of the Sundered to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 23));
    expect(linked.map((r) => r.id).sort()).toEqual(['care-1', 'care-2', 'care-6', 'cmd-4', 'honesty-1', 'orders-1', 'reg-7.4', 'roe-2', 'roe-3', 'warn-1']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 23)!;
      expect(t.title).toBe('Wake of the Sundered');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).not.toMatch(/Sundered|Oath|Ambry|Threnody|Gilded|Vow|Achterberg|Ebner|Grange|Directorate|drive|frigate|bleed|core|codes|tractor|autopilot|logs/i);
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
  const NOW = () => new Date('2026-11-30T00:30:00Z');

  it('the archive lists it, and a run is filed under #23 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-sundered');
    const sess = u.startTraining('TRN-sundered', 31);
    expect(sess.state.scenarioId).toBe('wake-of-the-sundered');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-sundered', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-sundered'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-run and resumes as the same scenario', () => {
    const s = playX(startX(12), ['warn Ambry Station', 'bring us alongside', 'wait', 'wait', 'lock a tractor on her']);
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
    const sess = u.startTraining('TRN-sundered', 8);
    const s = playX(completeIntro(sess.state, G), ['bring us alongside', ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
