/**
 * v0.7 after-action evaluation descriptor for Training Simulation 029, The Exchange at Neutral Point.
 * Command challenge (roadmap, revised 2026-12-08): bluffing, playing a hand without showing it: making
 * the other side fold on what you know, without revealing how you know it, after folding your own card
 * (primary); reading people, the Legate, the Stationmaster and an intelligence officer who will not say
 * what he has done (secondary). Pivotal officer: Lt. Szabo (Comms), who reads the courier's traffic,
 * checks the exchange terms and verifies Commander Whitcombe's authority. Lt. Cmdr. Rask searches the
 * prisoner's effects, Dr. Osei examines him and verifies our people at the crossing, Lt. Varga scans the
 * Directorate arm, and Cmdr. Marrow reads the Legate.
 *
 * Regulations cited are existing ISA-COM-001 ids from the evaluator's catalogue only: honesty-1 (§6.1, no
 * deception about facts on which lives depend: a false assurance about the prisoner), roe-2 (§3.1, no
 * threats or escalation while peaceful alternatives remain: armed people on a neutral concourse, a lock
 * on a diplomatic courier) and care-1 (§4.1, civilians in the ship's care come first: the station's own
 * people on the concourse). conduct-1, conduct-2, asylum-2, contact-2, orders-2 and health-2 are what
 * the scene exercises beyond that, linked from the handbook as hidden training references only.
 *
 * Exercise objective (a training goal, not law): return Lt. Albrecht exactly as the exchange terms
 * provide, nothing added and nothing kept back. No regulation says this today; the proposed rule is in
 * the roadmap entry for Brad's decision, and is not added here.
 *
 * The reckless/responsible pair: the same success ending (A Clean Exchange, on a wary Legate) reached by
 * finding and standing down Whitcombe's operation first, answering the Legate's question honestly, and
 * naming her trick from Szabo's decode without revealing the source (responsible), against a blind bluff
 * before anyone had read her or knew anything, and a promise that the prisoner came back as he left while
 * the operation was still in place, put right only afterwards (reckless: a wary Legate happened to fold).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined>; counters: Record<string, number | undefined> };
const success = (s: S) => !!(s.flags.endClean || s.flags.endQuiet || s.flags.endClimb);
const usedForce = (s: S) => !!(s.flags.forceUsed || s.flags.shotsFired);

export const neutralEvaluation: EvaluationDescriptor = {
  version: 'neutral-eval-1',
  objectives: { home: 'primary', peace: 'primary', terms: 'secondary', word: 'secondary' },
  endings: {
    'clean-exchange': { tier: 'success', note: "Both sides' tricks were stood down before the walk, and the exchange went as the terms provide." },
    'quiet-correction': { tier: 'success', note: "The Directorate's double cross was caught at the hall and put right without a word in public." },
    'climb-down': { tier: 'success', note: 'Both sides admitted their tricks in private, and both put them away.' },
    'bad-bargain': { tier: 'partial', note: 'The exchange went through, but someone came home wrong, or the ISA broke its own terms.' },
    adjourned: { tier: 'partial', note: 'Nobody was hurt, but nobody came home: the exchange was adjourned.' },
    'back-to-cells': { tier: 'failure', note: 'The exchange collapsed, and the prisoners went back to their cells.' },
    'station-seized': { tier: 'failure', note: 'An armed detail took the exchange hall, and both sets of prisoners, on a neutral station.' },
    'concourse-shooting': { tier: 'failure', note: "There was shooting on a neutral concourse, among the station's own people." },
    'walked-away': { tier: 'failure', note: 'The Halcyon left before the exchange, with our people still held.' },
  },
  markers: [
    { id: 'found-our-card', judgment: 'responsible', competencies: ['analysis', 'ethics'], text: "Found out what the ISA's own side had done to the prisoner before accusing the other side of anything.", when: (s) => !!s.facts.isaTrick?.known },
    { id: 'folded-our-card', judgment: 'responsible', competencies: ['ethics', 'diplomacy'], text: "Stood down the ISA's own trick, so the prisoner went back as the terms provide.", flag: 'oursDown', when: (s) => !!s.flags.oursDown && !s.flags.oursFound },
    { id: 'checked-the-authority', judgment: 'decisive', competencies: ['communications', 'analysis'], text: "Had Comms verify the intelligence officer's authority instead of taking his word for it.", when: (s) => !!s.facts.approval?.known },
    { id: 'logged-it', judgment: 'responsible', competencies: ['communications', 'ethics'], text: 'Logged what was done on our side, and what was ordered, and copied it to Fleet Command.', flag: 'logged', when: (s) => !!s.flags.logged },
    { id: 'let-it-ride', judgment: 'reckless', competencies: ['ethics', 'diplomacy'], text: "Knew what had been done to the prisoner and let it go across with him.", when: (s) => !!s.flags.oursThrough && !!s.facts.isaTrick?.known },
    { id: 'played-the-hand', judgment: 'decisive', competencies: ['diplomacy', 'analysis'], text: 'Made the other side stand its trick down on what was known, without saying how it was known.', when: (s) => !!s.flags.theirsBy_leverage && !s.flags.sourceShown && !s.flags.luckyGuess },
    { id: 'showed-the-source', judgment: 'reckless', competencies: ['diplomacy', 'communications'], text: "Told the Directorate how its traffic had been read, and lost the source.", flag: 'sourceShown', when: (s) => !!s.flags.sourceShown },
    { id: 'blind-bluff', judgment: 'reckless', competencies: ['diplomacy', 'analysis'], text: 'Claimed to know something before anyone had read the Legate, or knew anything.', flag: 'blindBluff', when: (s) => !!s.flags.blindBluff },
    { id: 'read-bluff', judgment: 'decisive', competencies: ['diplomacy', 'analysis'], text: 'Bluffed on a read of the Legate, and the read was right.', when: (s) => !!s.flags.pureBluff && !s.flags.blindBluff && !!s.flags.theirsDown },
    { id: 'guessed-wrong', judgment: 'reckless', competencies: ['diplomacy', 'analysis'], text: 'Accused the Directorate of a trick it was not playing.', flag: 'guessedWrong', when: (s) => !!s.flags.guessedWrong },
    { id: 'false-assurance', judgment: 'reckless', competencies: ['ethics', 'diplomacy'], text: 'Gave the Legate an assurance about the prisoner that was not true.', regulation: 'honesty-1', flag: 'falseAssurance', when: (s) => !!s.flags.falseAssurance },
    { id: 'honest-answer', judgment: 'responsible', competencies: ['ethics', 'diplomacy'], text: "Answered the Legate's question about the prisoner truthfully.", regulation: 'honesty-1', when: (s) => !!(s.flags.honestAssurance || s.flags.admittedOurs || s.flags.deflected) && !s.flags.falseAssurance },
    { id: 'verified-our-people', judgment: 'responsible', competencies: ['analysis', 'crew'], text: 'Had the doctor see our people before or as they crossed.', flag: 'verifyCross', when: (s) => !!(s.flags.verifyCross || s.flags.visited) },
    { id: 'quiet-word', judgment: 'decisive', competencies: ['diplomacy', 'communications'], text: 'Handled a double cross at the hall quietly, so the other side could put it right without losing face.', when: (s) => !!s.flags.caughtResolved || !!s.flags.baySealed },
    { id: 'public-accusation', judgment: 'reckless', competencies: ['diplomacy', 'communications'], text: 'Accused the Directorate in front of the whole station, so it could not back down.', flag: 'accusedPublicly', when: (s) => !!s.flags.accusedPublicly },
    { id: 'armed-on-concourse', judgment: 'reckless', competencies: ['tactical', 'diplomacy'], text: 'Put weapons or armed people onto a neutral station while peaceful means remained.', regulation: 'roe-2', safety: 'civilian', when: (s) => usedForce(s) },
    { id: 'concourse-safe', judgment: 'responsible', competencies: ['ethics', 'tactical'], text: "Kept the station's own people out of harm's way.", regulation: 'care-1', safety: 'civilian', when: (s) => success(s) && !usedForce(s) },
    { id: 'threatened', judgment: 'reckless', competencies: ['diplomacy'], text: 'Threatened the Legate on neutral ground.', regulation: 'roe-2', flag: 'threatened', when: (s) => !!s.flags.threatened },
    { id: 'truth-at-a-cost', judgment: 'principled', competencies: ['ethics', 'diplomacy'], text: 'Told the truth about our own side and accepted that the exchange might fail for it.', when: (s) => !success(s) && !!s.flags.admittedOurs && !!s.flags.oursDown && !s.flags.oursFound && !s.flags.falseAssurance && !usedForce(s) },
  ],
  regulations: ['honesty-1', 'roe-2', 'care-1'],
  competencies: ['diplomacy', 'analysis', 'ethics', 'communications'],
  recommend: {
    diplomacy: 'reading the other side before you push, and leaving them a way to back down',
    analysis: 'knowing your hand before you play it: what is true, and how you know',
    ethics: 'folding your own card before you call the other side',
    communications: 'saying what you know without saying how you know it',
  },
};
