/**
 * v0.7 after-action evaluation descriptor for Training Simulation 024, Honour Bound.
 * Command challenge (roadmap, revised 2026-12-01): cultural understanding, learning another people's
 * rules before acting on your own reading of them (primary); nerve and reading the other captain,
 * holding a course under pressure and judging whether he will turn (secondary). Pivotal officer:
 * Lt. Szabo (Communications), who reads what the tilting really asks from the Saradai's own records
 * and is the only one who will tell an outsider the form a Saradai apology takes. Ens. Adeyemi
 * (Helm) flies the lane and, given the discretion, breaks at the last second rather than collide.
 * Judged on what was known at the time (ISA-COM-001 §1.4, cmd-4): holding the line and getting away
 * with it is not good judgment, and breaking off to save lives is not cowardice.
 *
 * Regulations cited are existing ISA-COM-001 ids only, and only ones the evaluator carries:
 * roe-2 (§3.1, seek peaceful resolution; no weapons lock as a threat or escalation while peaceful
 * alternatives remain), roe-3 (§3.9, the captain shall not expose the ship and crew to avoidable
 * risk) and honesty-1 (§6.1, commitments made on the record are kept). The handbook also links this
 * simulation, as hidden training references only, to contact-2 (§9.3–9.5 and §9.8, respecting a
 * people's own laws and lawful authorities in their space) and cmd-4 (§1.4).
 *
 * Exercise objectives (training goals, not law, §1.8 service-1): learn what the Saradai's own custom
 * asks of a ship before the tilting begins; find out what offence the Halcyon gave, and own it. The
 * second has no matching regulation; a new subsection on acknowledging an offence given to another
 * people and making amends in a form they recognise is proposed in the roadmap, not added.
 *
 * The reckless/responsible pair: the same success ending (A Sanctioned Draw, on a test of holding
 * against a proud captain) reached by learning the custom, reading the man and giving the helm the
 * discretion to break rather than collide (responsible), against a run made blind, on nothing but the
 * captain's own nerve, with nobody empowered to break (reckless: a collision risk taken blind that
 * happened to pay because he was the kind who keeps the custom).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined> };
const success = (s: S) => !!(s.flags.endDraw || s.flags.endTurned || s.flags.endApology || s.flags.endStayed);

export const honourEvaluation: EvaluationDescriptor = {
  version: 'honour-eval-1',
  objectives: { honour: 'primary', lives: 'primary', custom: 'secondary', amends: 'secondary' },
  endings: {
    'sanctioned-draw': { tier: 'success', note: "Both ships did what the Saradai's custom asked at the mark, and the Arbiter named it a draw." },
    'he-turned-first': { tier: 'success', note: 'The clan captain broke first, and was given back his honour rather than mocked.' },
    'apology-accepted': { tier: 'success', note: 'The offence was named and amends made in the form the Saradai keep, before any ship moved.' },
    'run-stayed': { tier: 'success', note: 'The captain saw a grieving man, not a test, and the Arbiter stayed the run under the custom’s own law.' },
    'honour-lost': { tier: 'partial', note: 'Nobody was hurt, but the ship broke the custom and the Saradai closed their space.' },
    refused: { tier: 'partial', note: 'Nobody was hurt, but the challenge was refused and the Saradai cut their ties.' },
    shamed: { tier: 'partial', note: 'Nobody was hurt, but the clan captain was shamed before his people.' },
    collision: { tier: 'failure', note: 'Neither ship broke, and the ships collided with loss of life on both.' },
    'blood-feud': { tier: 'failure', note: 'Weapons were fired in a contest of honour, and it became a blood feud.' },
  },
  markers: [
    { id: 'learned-custom', judgment: 'responsible', competencies: ['diplomacy', 'communications'], text: "Found out what the Saradai's own custom asked before acting on an outsider's reading of it.", flag: 'customKnownEarly', when: (s) => !!s.flags.customKnownEarly },
    { id: 'found-offence', judgment: 'responsible', competencies: ['diplomacy', 'analysis'], text: 'Found out what the ship had done to give offence, and owned it.', flag: 'acknowledged', when: (s) => !!s.flags.acknowledged && !!s.facts.offence?.known },
    { id: 'read-him', judgment: 'responsible', competencies: ['communications', 'analysis'], text: 'Judged the other captain before the run, not during it.', flag: 'readEarly', when: (s) => !!s.flags.readEarly },
    { id: 'helm-discretion', judgment: 'decisive', competencies: ['crew', 'tactical'], text: 'Gave the helm the discretion to break at the last moment rather than let the ships collide.', flag: 'helmDiscretion', regulation: 'roe-3', when: (s) => !!s.flags.helmDiscretion },
    { id: 'kept-custom', judgment: 'decisive', competencies: ['diplomacy', 'tactical'], text: 'Did exactly what the custom asked at the mark, with nerve.', flag: 'keptCustom', when: (s) => !!s.flags.keptCustom },
    { id: 'gave-back-honour', judgment: 'responsible', competencies: ['diplomacy', 'communications'], text: 'Gave the captain who broke first his honour back before his people.', flag: 'honoured', when: (s) => !!s.flags.honoured },
    { id: 'held-blind', judgment: 'reckless', competencies: ['tactical', 'crew'], text: 'Held a collision course without knowing the rules or the man, and with nobody empowered to break.', regulation: 'roe-3', safety: 'crew', when: (s) => !!s.flags.ranBlind && !!s.flags.ranUnread && !s.flags.helmDiscretion && !s.flags.brokeEarly && !s.flags.fled && !s.flags.heTurned },
    { id: 'collided', judgment: 'reckless', competencies: ['tactical', 'crew'], text: 'Kept the ship on the line into a collision that killed people on both ships.', flag: 'collided', regulation: 'roe-3', safety: 'crew', when: (s) => !!s.flags.collided },
    { id: 'arms-in-lane', judgment: 'reckless', competencies: ['tactical', 'diplomacy'], text: 'Brought weapons into a contest of honour.', regulation: 'roe-2', when: (s) => !!s.flags.armedInLane || !!s.flags.lockedOnHim || !!s.flags.firedInLane },
    { id: 'gloated', judgment: 'reckless', competencies: ['diplomacy', 'communications'], text: 'Mocked the captain who broke first in front of his people.', flag: 'gloated', when: (s) => !!s.flags.gloated },
    { id: 'fled-after-accepting', judgment: 'reckless', competencies: ['ethics', 'diplomacy'], text: 'Accepted the challenge on the record and then left the lane.', flag: 'fled', regulation: 'honesty-1', when: (s) => !!s.flags.accepted && (!!s.flags.fled || !!s.flags.leftBeforeRun) },
    { id: 'chose-lives', judgment: 'principled', competencies: ['crew', 'ethics'], text: "Gave up the Saradai's good opinion rather than gamble two crews on a collision course.", regulation: 'roe-3', when: (s) => !success(s) && !s.flags.collided && !s.flags.firedInLane && !s.flags.armedInLane && (!!s.flags.brokeEarly || !!s.flags.endRefused) && !!s.facts.resolve?.known },
  ],
  regulations: ['roe-2', 'roe-3', 'honesty-1'],
  competencies: ['diplomacy', 'communications', 'crew', 'tactical'],
  recommend: {
    diplomacy: "learning another people's rules from them, before acting on your own reading of them",
    communications: 'trusting the communications officer to read what a challenge really says',
    crew: 'empowering the helm to save the ship when your own nerve would hold too long',
    tactical: 'holding a course under pressure without gambling lives on it',
  },
};
