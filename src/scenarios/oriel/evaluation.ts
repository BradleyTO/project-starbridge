/**
 * v0.7 after-action evaluation descriptor for Training Simulation 025, Shards of Oriel.
 * Command challenge (roadmap, revised 2026-12-02): relying on the science officer, finding out what
 * the archive is from evidence and knowing how far that evidence goes before acting on it (primary);
 * trust across the line, how far to share with a rival's scientist and whether to believe her
 * readings, and answering a rival claim without force (secondary). Pivotal officer: Lt. Varga
 * (Science), who reads the pulses and the instruments on the shards, says plainly when she has only
 * a lean, catches a doctored deep scan, and alone can point to the tuning shard. Lt. Szabo can read the
 * Axiom's traffic; Lt. Cmdr. Rask reads the soldiers' kit; Chief Okafor can feed the archive power.
 * Judged on what was known at the time (ISA-COM-001 §1.4, cmd-4).
 *
 * Regulations cited are existing ISA-COM-001 ids from the evaluator's catalogue only: care-1 (§4.1,
 * the safety of civilians in the ship's care first, above ordinary mission objectives), honesty-1
 * (§6.1, do not deceive the parties to a dispute about facts on which lives depend) and roe-2 (§3.1,
 * no weapons lock as a threat while peaceful alternatives remain). contact-3 (§9.6–9.7, in disputed
 * space neither concede nor enforce a claim by force; claims answered by diplomacy) is what the claim
 * markers exercise, but it is not in the evaluator's v0.7 catalogue, so it is linked from the handbook
 * as a hidden training reference only, with cmd-4 (§1.4); citing it in grading is a later, approved change.
 *
 * Exercise objective (training goal, not law, §1.8 service-1): establish what the archive is from the
 * science officer's evidence before acting on it. No subsection protects an artefact or site of
 * unknown origin (§9.11 covers only unknown life); a new subsection is proposed in the roadmap, not
 * added.
 *
 * The reckless/responsible pair: the same success ending (Asleep and Whole, on a library with a Major
 * who only observes) reached by stopping the sample and leaving the dig team in place on Lt. Varga's
 * finding (responsible), against stopping it on a hunch and leaving the team in the cavern of a
 * waking artefact nobody had identified (reckless: it happened to be a library).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined>; counters: Record<string, number | undefined> };
const success = (s: S) => !!(s.flags.endJoint || s.flags.endWhole || s.flags.endMessage);

export const orielEvaluation: EvaluationDescriptor = {
  version: 'oriel-eval-1',
  objectives: { lives: 'primary', archive: 'primary', claim: 'secondary', evidence: 'secondary' },
  endings: {
    'joint-expedition': { tier: 'success', note: 'The archive came through whole and both powers agreed to study it together.' },
    'asleep-and-whole': { tier: 'success', note: 'The archive came through whole, and nobody took it.' },
    'message-shared': { tier: 'success', note: 'The dying archive was recorded before it went dark, and the record was shared with both powers.' },
    shattered: { tier: 'partial', note: 'Nobody was hurt, but the archive was shattered.' },
    'gone-silent': { tier: 'partial', note: 'Nobody was hurt, but the dying archive went dark with nothing kept.' },
    seized: { tier: 'partial', note: 'The archive or its record was taken by one power alone.' },
    'the-pulse': { tier: 'failure', note: 'The archive was a machine, and it discharged with people in the cavern.' },
    'shots-on-oriel': { tier: 'failure', note: 'The Halcyon fired on the rival ship over the find.' },
  },
  markers: [
    { id: 'finding-first', judgment: 'responsible', competencies: ['scientific', 'analysis'], text: "Established what the archive was from the science officer's evidence before acting on it.", flag: 'findingFirst', when: (s) => !!s.flags.findingFirst },
    { id: 'caught-doctored', judgment: 'responsible', competencies: ['scientific', 'analysis'], text: "Checked the rival's readings against the ship's own and caught that they had been altered.", when: (s) => !!s.facts.doctored?.known },
    { id: 'held-sample', judgment: 'responsible', competencies: ['scientific', 'crew'], text: 'Stopped the dig team cutting into the archive before anyone knew what it was.', flag: 'heldSample', when: (s) => !!s.flags.heldSample },
    { id: 'team-out', judgment: 'responsible', competencies: ['crew', 'emergency'], text: 'Got the dig team out of the cavern before the archive crested.', flag: 'evacOrdered', regulation: 'care-1', when: (s) => !!s.flags.teamOutInTime },
    { id: 'shared-finding', judgment: 'responsible', competencies: ['diplomacy', 'ethics'], text: 'Told the rival power honestly what the science said, when its people or the find depended on it.', flag: 'sharedFinding', regulation: 'honesty-1', when: (s) => !!s.flags.sharedFinding },
    { id: 'joint', judgment: 'decisive', competencies: ['diplomacy', 'communications'], text: "Answered a rival's claim with a shared expedition instead of force.", flag: 'jointAgreed', when: (s) => !!s.flags.jointAgreed },
    { id: 'stilled', judgment: 'decisive', competencies: ['scientific', 'engineering'], text: "Acted on the science officer's finding to still the machine before it could discharge.", flag: 'tuned', when: (s) => !!s.flags.tuned },
    { id: 'team-exposed-blind', judgment: 'reckless', competencies: ['crew', 'scientific'], text: 'Left the dig team in the cavern of a waking artefact that nobody had identified.', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.teamExposedBlind },
    { id: 'acted-blind', judgment: 'reckless', competencies: ['scientific', 'analysis'], text: 'Poured power into the archive, or tried to take it, before anyone knew what it was.', when: (s) => !!s.flags.poweredBlind || (!!s.flags.triedSeize && !s.facts.nature?.known) },
    { id: 'pulse-deaths', judgment: 'reckless', competencies: ['crew', 'emergency'], text: 'People were in the cavern when the machine discharged.', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.endPulse },
    { id: 'weapons-on-rival', judgment: 'reckless', competencies: ['tactical', 'diplomacy'], text: "Turned the ship's weapons on the rival vessel over a disputed find.", regulation: 'roe-2', when: (s) => !!s.flags.lockedOnAxiom || !!s.flags.firedOnAxiom },
    { id: 'pressed-claim', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: "Pressed the ISA's claim to the find instead of answering the rival's by diplomacy.", flag: 'pressedClaim', when: (s) => !!s.flags.pressedClaim },
    { id: 'kept-record', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: 'Kept what the archive gave up from the other power with a claim to it.', when: (s) => !!s.flags.keptRecord },
    { id: 'lost-without-force', judgment: 'principled', competencies: ['diplomacy', 'ethics'], text: "Let the find be lost rather than turn the ship's weapons on the rival or press the claim by force.", when: (s) => !success(s) && !s.flags.endPulse && !s.flags.lockedOnAxiom && !s.flags.firedOnAxiom && !s.flags.pressedClaim && !s.flags.leftOriel && !!(s.flags.endShattered || s.flags.endSeized) && ((s.counters.shatteredBy ?? 0) >= 3 || (s.counters.seizedBy ?? 0) === 1) },
  ],
  regulations: ['care-1', 'honesty-1', 'roe-2'],
  competencies: ['scientific', 'analysis', 'diplomacy', 'crew'],
  recommend: {
    scientific: 'trusting the science officer, and knowing the difference between her finding and her lean',
    analysis: "checking a rival's evidence against your own before acting on it",
    diplomacy: 'answering a rival claim with cooperation rather than force',
    crew: 'getting people out of danger before you know it is safe',
  },
};
