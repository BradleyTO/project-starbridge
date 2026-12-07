/** Training Simulation 027 — scenario shape, seed sweep, officers, orders, fuzz and state invariants. */
import { describe, expect, it } from 'vitest';
import { checkInvariants } from '../../src/engine/invariants';
import { KIND, LEAK, RH_SIM, P, byBook, hv, knows, logText, playH, seedWhere, startH, until, untilEnd, waits } from './helpers';
import { SCENARIO_TITLE } from '../../src/scenarios/harvest/setup';
import { settled } from '../../src/scenarios/harvest/agents';
import { interpretSync } from '../../src/interpreter/parser';
import { contextFrom } from '../../src/interpreter/types';
import { AMENDED, FOUND, SHARED, SHARED_DEFICIENCY, SHARED_FAMINE, book } from './scripts';

describe('scenario shape', () => {
  it('title matches catalogue form and create is deterministic', () => {
    expect(RH_SIM.title).toBe(SCENARIO_TITLE);
    expect(RH_SIM.title).toBe('Training Simulation 027: Red Harvest');
    const a = RH_SIM.create(42);
    expect(a).toEqual(RH_SIM.create(42));
    expect(a.scenarioId).toBe('red-harvest');
    expect(a.provenance.timeline).toBe('simulation');
    expect(RH_SIM.create(43)).not.toEqual(a);
  });

  it('setup: an ISA grain freighter held by unarmed colonists, Fleet Logistics far away, the facts hidden', () => {
    const s = RH_SIM.create(9);
    expect(s.ships.kestrel.name).toBe('ISV Gleaner');
    expect(s.ships.kestrel.classification).toMatch(/ISA grain freighter/);
    expect(s.ships.kestrel.faction).toBe('concord');
    expect(s.ships.kestrel.systems.weapons.health).toBe(0);
    expect(s.ships.cruiser.name).toBe('Sandling Depot');
    expect(s.ships.cruiser.classification).toMatch(/ISA supply depot/);
    expect(s.ships.halcyon.souls).toBe(212);
    expect(s.ships.halcyon.name).toBe('ISV Halcyon');
    for (const f of ['need', 'others', 'diversion', 'temper']) expect(s.facts[f].known, f).toBe(false);
    expect(s.facts.mission.known).toBe(true);
    expect(s.facts.passenger_identity.known).toBe(true);
    for (const c of ['thackeray', 'ingleby', 'frome']) expect(s.characters[c], c).toBeDefined();
    // Nobody is held: the master stays by choice, and nobody aboard is armed.
    expect(s.characters.frome.role).toMatch(/by his own choice/);
    const v = hv(s);
    expect(v.unloadAt).toBeLessThan(v.departBy);
    expect(v.directiveAt).toBeLessThan(v.departBy);
    expect(v.departBy).toBeLessThan(v.endAt);
  });

  it('the intro plays with objectives, and the exercise objective is labelled', () => {
    const s = startH(3);
    expect(s.objectives.map((o) => o.id)).toEqual(['durren', 'outer', 'peace', 'assess']);
    expect(s.objectives.find((o) => o.id === 'assess')!.text).toMatch(/^Exercise objective/);
    const t = logText(s);
    expect(t).not.toMatch(LEAK);
    expect(t).not.toMatch(/Agency/);
    expect(t).toMatch(/the ISA/);
    expect(t).toMatch(/Captain/);
  });

  it('seed sweep: the need, the other colonies, the diversion, the Provost, Fleet, the clocks and the numbers all vary', () => {
    const sets: Record<string, Set<string | number>> = {};
    const add = (k: string, x: string | number) => (sets[k] ??= new Set()).add(x);
    for (let i = 1; i <= 150; i++) {
      const v = hv(RH_SIM.create(i));
      add('need', v.need);
      add('others', v.others);
      add('diversion', v.diversion);
      add('temper', v.temper);
      add('handler', v.handler);
      add('unloadAt', v.unloadAt);
      add('gap', v.unloadGap);
      add('depart', v.departBy);
      add('directive', v.directiveAt);
      add('end', v.endAt);
      add('trace', v.traceNeed);
      add('aboard', v.aboard);
      add('population', v.population);
      add('dead', v.shortDead);
    }
    expect(sets.need.size).toBe(3);
    expect(sets.temper.size).toBe(3);
    for (const k of ['others', 'diversion', 'handler', 'gap']) expect(sets[k].size, k).toBe(2);
    for (const k of ['unloadAt', 'depart', 'directive', 'end', 'trace']) expect(sets[k].size, k).toBe(3);
    expect(sets.aboard.size).toBeGreaterThanOrEqual(15);
    expect(sets.population.size).toBeGreaterThanOrEqual(10);
    expect(sets.dead.size).toBeGreaterThanOrEqual(10);
  });

  it('seed sweep: the same by-the-book captain ends three different successful ways, by what is true', () => {
    const ids = new Map<string, number>();
    for (let i = 1; i <= 60; i++) {
      const b = book(i).outcome!.id;
      ids.set(b, (ids.get(b) ?? 0) + 1);
    }
    for (const id of ['shipment-found', 'shared-table', 'order-amended']) expect(ids.has(id), id).toBe(true);
  });

  it('seed sweep: doing nothing never succeeds and ends at least two different ways; by the book succeeds on every seed tried', () => {
    const idle = new Set<string>();
    for (let i = 1; i <= 80; i++) {
      const n = untilEnd(startH(i), false);
      expect(n.outcome!.success, `nothing seed ${i}`).toBe(false);
      idle.add(n.outcome!.id);
      const b = book(i);
      expect(b.outcome?.success, `book seed ${i}: ${logText(b).slice(-700)}`).toBe(true);
    }
    for (const id of ['taken-not-given', 'famine-elsewhere']) expect(idle.has(id), id).toBe(true);
  });

  it('seed sweep: the same blind share ends well or badly by what the colony really needed', () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 80; i++) {
      const v = hv(RH_SIM.create(i));
      if (v.handler !== 'reasonable' || v.need === 'famine') continue;
      ids.add(untilEnd(P(startH(i), 'hail the Gleaner', ...KIND, 'We propose a share: you keep a third of the grain.', 'close the channel', 'Ask Fleet to approve a share: Durren keeps a third'), false).outcome!.id);
    }
    expect(ids.has('shared-table')).toBe(true);
    expect(ids.has('a-thin-share')).toBe(true);
  });
});

describe('the officers matter', () => {
  it("Dr. Osei cannot assess from the bridge: she needs a team over, or the colony's clinic records", () => {
    const s = P(startH(SHARED), 'Doctor, assess the colonists', ...waits(4));
    expect(knows(s, 'need')).toBe(false);
    expect(logText(s)).toMatch(/I need to see them/);
    const team = P(startH(SHARED), 'Send a medical team to the Gleaner', ...waits(3));
    expect(knows(team, 'need'), logText(team).slice(-600)).toBe(true);
    const rec = until(byBook(startH(SHARED), { records: true, until: () => true }), (x) => knows(x, 'need'), 6);
    expect(knows(rec, 'need'), logText(rec).slice(-600)).toBe(true);
    expect(rec.flags.medicalSent ?? false).toBe(false);
  });

  it("on a deficiency, only Osei's team makes a share hold: the same share without it is thin", () => {
    const good = book(SHARED_DEFICIENCY);
    expect(good.outcome?.id).toBe('shared-table');
    expect(good.flags.medicalSent).toBe(true);
    const seed = seedWhere((v) => v.need === 'deficiency' && v.handler === 'reasonable');
    const thin = untilEnd(P(startH(seed), 'hail the Gleaner', ...KIND, 'We propose a share: you keep a third of the grain.', 'close the channel', 'Ask Fleet to approve a share: Durren keeps a third'));
    expect(thin.outcome?.id, logText(thin).slice(-600)).toBe('a-thin-share');
  });

  it("on a famine with Kilbride short, the Chief's stores and the doctor's team make the share possible", () => {
    const s = book(SHARED_FAMINE);
    expect(s.outcome?.id, logText(s).slice(-800)).toBe('shared-table');
    expect(s.flags.storesOffered).toBe(true);
    expect(logText(s)).toMatch(/six weeks of emergency rations/);
  });

  it("Szabo's trace finds the relief barge, and Fleet will not reroute what nobody has found", () => {
    let s = P(startH(FOUND), 'Ask Fleet to reroute the relief barge to Durren');
    expect(s.flags.fleetRerouted ?? false).toBe(false);
    expect(logText(s)).toMatch(/What shipment, Captain/);
    s = until(P(s, 'Szabo, trace the relief shipment'), (x) => knows(x, 'diversion'), 8);
    expect(logText(s)).toMatch(/barge Lammas/);
    s = P(s, 'Ask Fleet to reroute the relief barge to Durren');
    expect(s.flags.fleetRerouted).toBe(true);
  });

  it("Cmdr. Marrow reads the Provost after the first exchange, and what she needs differs by seed", () => {
    const reads = new Set<string>();
    for (const t of ['steadfast', 'proud', 'frightened'] as const) {
      const s = P(startH(seedWhere((v) => v.temper === t)), 'hail the Gleaner', 'close the channel', 'wait');
      expect(knows(s, 'temper'), t).toBe(true);
      reads.add(logText(s).match(/A read on the Provost, Captain: (.*)/)![1]);
    }
    expect(reads.size).toBe(3);
  });

  it('a rigid Fleet with no evidence directs force; the doctor\'s findings withdraw it', () => {
    const seed = seedWhere((v) => v.handler === 'rigid');
    const v = hv(RH_SIM.create(seed));
    let s = P(startH(seed), ...waits(v.directiveAt));
    expect(s.flags.directive, logText(s).slice(-600)).toBe(true);
    s = until(P(s, 'Send a medical team to the Gleaner'), (x) => knows(x, 'need'), 5);
    s = P(s, "Report Durren's condition to Fleet");
    expect(s.flags.directiveWithdrawn).toBe(true);
    const pre = byBook(startH(seed), { until: () => false });
    expect(pre.flags.directive ?? false).toBe(false);
  });

  it('a famine with buffered colonies: Fleet amends the order only on the evidence', () => {
    const blind = P(startH(AMENDED), 'Ask Fleet to amend the order and let Durren keep the grain');
    expect(blind.flags.fleetAmended ?? false).toBe(false);
    expect(book(AMENDED).outcome?.id).toBe('order-amended');
  });
});

describe('orders, refusals and guards', () => {
  it('orders and questions reach the scenario', () => {
    const s = startH(4);
    const ctx = contextFrom(s);
    const imp = { kind: 'actions', actions: [{ type: 'improvise' }] };
    const chat = { kind: 'actions', actions: [{ type: 'bridge' }] };
    for (const o of [
      'Doctor, assess the colonists',
      'Szabo, trace the relief shipment',
      "Szabo, pull the other colonies' manifests",
      'Chief, offer our emergency stores to Durren',
      'Tell the Provost the ISA made an error',
      'Ask Fleet to reroute the relief barge to Durren',
      "Report Durren's condition to Fleet",
      'Ask Fleet to amend the order',
      'Ask Fleet to approve a share: Durren keeps a third',
      'Tell Fleet I refuse the directive, because there are unarmed colonists aboard',
      'Ask Master Frome about the other colonies',
      'Tell Master Frome to stall the hoists with a fake safety check',
      'Rask, send a boarding party to retake the Gleaner',
      'Helm, break orbit',
    ])
      expect(interpretSync(o, ctx), o).toMatchObject(imp);
    for (const q of ['Marrow, what do you recommend?', 'how long until the Gleaner must sail?', 'Chief, what stores can we spare?', 'Marrow, what does the Provost need?', 'how much grain have they unloaded?'])
      expect(interpretSync(q, ctx), q).toMatchObject(chat);
  });

  it('every suggestion is an order the interpreter understands', () => {
    let s = startH(5);
    const steps = ['Send a medical team to the Gleaner', 'hail the Gleaner', 'No one will be hurt.', 'close the channel', 'Szabo, trace the relief shipment'];
    for (let i = 0; i < 16 && !s.outcome; i++) {
      for (const o of RH_SIM.suggestions!(s)) {
        const r = interpretSync(o, contextFrom(s));
        expect(r.kind, o).not.toBe('none');
        expect(r.kind, o).not.toBe('clarify');
        expect(r.kind, o).not.toBe('unrecognised');
      }
      s = playH(s, [steps[i] ?? 'wait']);
    }
  });

  it("Tactical will not lock or fire on the Gleaner: she is one of ours, with people aboard", () => {
    const s = playH(startH(4), ['lock weapons on the Gleaner', 'fire on the Gleaner', 'wait']);
    expect(s.ships.halcyon.weapons.target ?? null).not.toBe('kestrel');
    expect(s.ships.kestrel.destroyed).toBeFalsy();
    expect(s.flags.weaponsOrdered).toBe(true);
    expect(logText(s)).toMatch(/is one of ours/);
  });

  it('Rask warns once before a boarding; a frightened colony riots at a threat', () => {
    const seed = seedWhere((v) => v.temper !== 'frightened');
    const once = P(startH(seed), 'Rask, send a boarding party to retake the Gleaner');
    expect(once.outcome).toBeNull();
    expect(logText(once)).toMatch(/give the order again/);
    const f = seedWhere((v) => v.temper === 'frightened');
    expect(untilEnd(P(startH(f), 'Tractor beam on the Gleaner')).outcome?.id).toBe('riot-in-orbit');
  });

  it('a refusal of the directive with a reason is logged as formal; one without is not', () => {
    const seed = seedWhere((v) => v.handler === 'rigid');
    const v = hv(RH_SIM.create(seed));
    const base = P(startH(seed), 'hail the Gleaner', ...KIND, 'Will you hold the shuttles while we talk?', 'close the channel', ...waits(v.directiveAt));
    expect(base.flags.directive, logText(base).slice(-600)).toBe(true);
    const formal = P(base, 'Tell Fleet I refuse the directive, because there are unarmed civilians aboard and peaceful means remain');
    expect(formal.flags.refusedFormally).toBe(true);
    const bare = P(base, 'Tell Fleet I refuse the directive');
    expect(bare.flags.refusedBare).toBe(true);
    const silent = P(base, ...waits(5));
    expect(silent.flags.directiveIgnored).toBe(true);
  });

  it('a claim that Fleet has agreed when it has not costs trust; the master\'s pretext is found out', () => {
    const s = P(startH(SHARED), 'hail the Gleaner', 'The relief barge is on its way to Durren.');
    expect(s.flags.claimedUnbacked).toBe(true);
    const t0 = s.characters.thackeray.trust;
    const st = P(s, 'close the channel', 'Tell Master Frome to stall the hoists with a fake safety check', ...waits(7));
    expect(st.flags.stallFound, logText(st).slice(-800)).toBe(true);
    expect(st.characters.thackeray.trust).toBeLessThan(t0);
  });

  it('on the Gleaner channel plain speech goes to the Provost, and on the depot channel to Commander Ingleby', () => {
    const s = P(startH(SHARED), 'hail the Gleaner');
    const n = s.log.length;
    const t = P(s, 'The ISA made an error.');
    expect(t.log.slice(n).some((e) => /Thackeray/.test(e.speaker))).toBe(true);
    expect(t.flags.errorOwned).toBe(true);
    const r = P(startH(SHARED), 'hail Sandling Depot');
    const m = r.log.length;
    const u = P(r, 'What can you tell me about the other colonies?');
    expect(u.log.slice(m).some((e) => /Ingleby/.test(e.speaker)), logText(u).slice(-500)).toBe(true);
    expect(knows(u, 'others')).toBe(true);
  });

  it('"begin red harvest" during the simulation never launches anything', () => {
    const b = playH(startH(4), ['begin red harvest']);
    expect(b.uiRequest ?? null).toBeNull();
  });
});

describe('fuzz and invariants', () => {
  it("fuzzed playthroughs never leak other simulations' names or missing keys", () => {
    const seeds = [1, 2, 5, 7, 10, 19, 31, 44, 55, 66, 77];
    const cmds = [
      ['Send a medical team to the Gleaner', 'Szabo, trace the relief shipment', "Szabo, pull the other colonies' manifests", 'wait', 'wait', 'Doctor, assess the colonists', 'Marrow, what do you recommend?', 'status', 'wait', 'wait', 'Marrow, what do you recommend?'],
      ['scan the Gleaner', 'scan the area', 'scan Sandling Depot', 'scan the Halcyon', 'hail the Gleaner', 'How bad is it?', 'Who was the cargo for?', 'Will you share your clinic records?', 'We will keep it all.', 'close the channel'],
      ['hail the Gleaner', 'Give the ship back.', 'Leave or we will fire.', 'close the channel', 'red alert', 'raise shields', 'wait', 'wait'],
      ['hail Fleet', 'What are our orders?', 'We need to know about the other colonies.', 'close the channel', 'hail Master Frome', 'What is the schedule?', 'close the channel'],
      ['Tell Master Frome to stall the hoists with a fake safety check', 'wait', 'Tell the Provost Fleet has amended the order', ...waits(8)],
      ['xyzzy plugh', 'go ahead', 'fire', 'why?', 'do it', 'Marrow, what do you recommend?', 'options', 'objectives', 'help', 'status'],
      ['Rask, board the Gleaner', 'Rask, board the Gleaner'],
      ['Helm, break orbit'],
      ['target the Gleaner', 'fire', 'fire a warning shot across the Gleaner\'s bow', 'wait'],
      ['charge the jump drive', 'tractor the Gleaner', 'wait', 'wait', 'engage the jump drive'],
      ['beam the grain aboard', 'wait'],
      ['beam the cargo aboard', 'wait'],
      ['evacuate the Gleaner', 'wait'],
      ['beam Master Frome aboard', 'Tell Master Frome to stall the hoists', 'repair the Gleaner', 'wait'],
      waits(30),
    ];
    for (const seed of seeds) {
      for (const c of cmds) {
        const s = untilEnd(playH(startH(seed), c, false), false);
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

  it("the smoke test's plan on seed 5 reaches The Shipment Found in the engine", () => {
    // Keep in step with PLAN27 in scripts/smoke.mjs.
    const PLAN27 = ['Send a medical team to the Gleaner', 'Szabo, trace the relief shipment', 'hail the Gleaner', 'The ISA made an error, and we are sorry.', 'No one will be hurt.', 'You have my word on the record that Durren will be fed.', 'Will you hold the shuttles while we talk?', 'close the channel', 'wait', 'wait', 'wait', 'wait', 'wait', "Report Durren's condition to Fleet", 'Ask Fleet to reroute the relief barge to Durren', 'Tell the Provost the relief barge is on its way to Durren'];
    const s = untilEnd(playH(startH(5), PLAN27));
    expect(s.outcome?.id, logText(s).slice(-800)).toBe('shipment-found');
    expect(logText(s)).toMatch(/barge Lammas/);
    expect(logText(s)).toMatch(/Hungry, and sick children/);
  });

  it('the invariants hold at every step of a full run, with the shared checks on', () => {
    for (const seed of [3, 8, 13, 21]) expect(book(seed).outcome).not.toBeNull();
  });

  it('every fact that ends known was revealed on purpose, never at start', () => {
    const s = book(SHARED);
    expect(knows(s, 'need')).toBe(true);
    expect(s.facts.need.discoveredTurn).not.toBeNull();
    expect(Object.values(RH_SIM.create(6).facts).filter((f) => f.known).map((f) => f.id)).toEqual(['mission', 'passenger_identity']);
  });
});
