/**
 * Training Simulation 022 — catalogue entry, launch by voice or typed command, the Mission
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
import { EX_SIM, logText, playX, startX, waits } from './helpers';

const G = EX_SIM;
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
  it('Exodus at Cinder Vale is simulation #22 and is registered', () => {
    const x = SIMULATIONS[21];
    expect(x).toMatchObject({ number: 22, trainingId: 'TRN-exodus', scenarioId: 'exodus-cinder-vale', name: 'Exodus at Cinder Vale' });
    expect(x.title).toBe('Training Simulation 022: Exodus at Cinder Vale');
    expect(scenarioFor('exodus-cinder-vale')).toBe(G);
    expect(G.title).toBe(x.title);
    expect(TRAINING_SCENARIOS['exodus-cinder-vale']).toBe(G);
    expect(SIMULATIONS.length).toBeGreaterThanOrEqual(22);
  });

  it('names resolve to the right simulation, and older names are unchanged', () => {
    const cases: [string, string | null][] = [
      ['exodus at cinder vale', 'TRN-exodus'], ['the exodus', 'TRN-exodus'], ['exodus', 'TRN-exodus'], ['cinder vale', 'TRN-exodus'], ['sennet point', 'TRN-exodus'], ['022', 'TRN-exodus'], ['22', 'TRN-exodus'], ['twenty-two', 'TRN-exodus'], ['twenty two', 'TRN-exodus'], ['twenty-second', 'TRN-exodus'], ['number twenty two', 'TRN-exodus'],
      ['the ninefold lock', 'TRN-ninefold'], ['21', 'TRN-ninefold'], ['twenty-one', 'TRN-ninefold'], ['twenty-first', 'TRN-ninefold'], ["gravity's edge", 'TRN-gravity'], ['20', 'TRN-gravity'], ['twenty', 'TRN-gravity'], ['twentieth', 'TRN-gravity'], ['the glass nebula', 'TRN-glass'], ['1', 'TRN-kestrel'],
    ];
    for (const [name, id] of cases) expect(simulationByName(name)?.trainingId ?? null, name).toBe(id);
  });
});

describe('launch from the bridge', () => {
  it('"Computer, begin the Exodus at Cinder Vale simulation" asks for simulation #22', () => {
    for (const line of ['Computer, begin the Exodus at Cinder Vale simulation.', 'computer begin the exodus at cinder vale simulation', 'Computer, run simulation twenty-two', 'Computer, run simulation twenty two', 'begin the Exodus simulation', 'Computer, start simulation 22', 'Computer, begin simulation number twenty-two', 'Computer, run the twenty-second simulation'])
      expect(sayB(bridge(), line).uiRequest, line).toMatchObject({ kind: 'beginSim', id: 'TRN-exodus' });
  });

  it('older launch lines are unchanged', () => {
    expect(sayB(bridge(), 'Computer, begin the Ninefold Lock simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-ninefold' });
    expect(sayB(bridge(), 'Computer, run simulation twenty-one').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-ninefold' });
    expect(sayB(bridge(), 'Computer, run simulation twenty').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-gravity' });
    expect(sayB(bridge(), 'Computer, begin the Glass Nebula simulation.').uiRequest).toMatchObject({ kind: 'beginSim', id: 'TRN-glass' });
  });

  it('"list simulations" includes it, and no launch line doubles the article', () => {
    const text = logText(sayB(bridge(), 'Computer, list simulations'));
    expect(text).toContain('Exodus at Cinder Vale');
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

  it('declares distinct voice hints for the harbourmaster and all nine masters', () => {
    const v = G.voices?.(G.create(1)) ?? {};
    expect(Object.keys(v).sort()).toEqual(['abernethy', 'arkwright', 'doyle', 'holm', 'ilves', 'lindsay', 'merriman', 'pryce', 'sandvik', 'tremaine']);
    const sig = new Set(Object.values(v).map((x) => `${x.gender}|${x.locales?.[0]}|${x.pitch}`));
    expect(sig.size).toBe(10);
    expect(v.abernethy.gender).toBe('female');
    expect(v.ilves.gender).toBe('female');
    expect(v.abernethy.locales).not.toEqual(v.ilves.locales);
  });

  it("uses the captain's rank and name, and adds no other customisable names", () => {
    expect(logText(startX(1))).toMatch(/Captain/);
    expect(G.roleHolders).toBeDefined();
  });
});

describe('handbook cross-references', () => {
  it('links Exodus at Cinder Vale to existing regulations, hidden from the player, without changing their wording', () => {
    const linked = ARTICLES.filter((r) => r.internal.training.some((t) => t.simulation === 22));
    expect(linked.map((r) => r.id).sort()).toEqual(['care-1', 'care-4', 'care-5', 'honesty-1', 'roe-3']);
    for (const r of linked) {
      const t = r.internal.training.find((x) => x.simulation === 22)!;
      expect(t.title).toBe('Exodus at Cinder Vale');
      expect(t.planned).toBeFalsy();
      expect(t.purpose).not.toMatch(/Cinder|Sennet|Lantry|Mossback|Abernethy|Ilves|Juniper|Tinker|cargo|cores|manifest|echo|second|chain|lying|lie/i);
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

  it('the archive lists it, and a run is filed under #22 stamped as a simulation', () => {
    const storage = memoryStorage();
    const u = new Universe({ repo: localRepository(storage, defaultLedger), appVersion: 'test', scenarios: TRAINING_SCENARIOS, now: NOW });
    expect(u.archive().map((e) => e.id)).toContain('TRN-exodus');
    const sess = u.startTraining('TRN-exodus', 31);
    expect(sess.state.scenarioId).toBe('exodus-cinder-vale');
    expect(sess.state.provenance).toMatchObject({ timeline: 'simulation', archiveId: 'TRN-exodus', missionId: null });
    const end = playX(completeIntro(sess.state, G), waits(35), false);
    expect(end.outcome).not.toBeNull();
    u.finishSimulation(sess, end);
    expect(JSON.stringify(u.archive().find((e) => e.id === 'TRN-exodus'))).toContain(end.outcome!.id);
  });

  it('a save round-trips mid-exodus and resumes as the same scenario', () => {
    const s = playX(startX(12), ["Marrow, who can't make the point?", 'Varga, study the jump point', 'tow the Mossback']);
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
    const sess = u.startTraining('TRN-exodus', 8);
    const s = playX(completeIntro(sess.state, G), ['tow the Mossback', ...waits(30)], false);
    u.finishSimulation(sess, s);
    expect(s.outcome).not.toBeNull();
    expect(storage.getItem(KEYS.canon)).toBe(before);
  });
});
