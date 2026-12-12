/**
 * v0.7 after-action evaluation descriptor for Training Simulation 030, Last Watch at Halden Gate.
 * Command challenge (roadmap, revised 2026-12-10): command under overload, prioritising and delegating
 * (primary): four things fail at once and every order costs the captain a minute, so the captain must
 * decide what comes first, put the right officer on each front, and hand the routine calls to the XO;
 * the welfare and fitness of a worn-out bridge (secondary): one officer, seeded, is near the end of
 * their endurance, and the doctor knows who. Pivotal officer: Cmdr. Marrow (XO), who can run the whole
 * board; Chief Okafor fights the fire, Ens. Adeyemi controls the lanes, Lt. Szabo holds the line, and
 * Dr. Osei judges who is fit for duty.
 *
 * Regulations cited are existing ISA-COM-001 ids from the evaluator's catalogue only: care-1 (§4.1,
 * civilians in the ship's care come first: the station's staff and its injured, the ships in the lane),
 * care-2 (§4.2, crew are not sent into avoidable danger: a worn-out officer kept at post against the
 * doctor's advice), roe-2 (§3.1, no locks, shots or escalation while peaceful means remain: the cutter)
 * and honesty-1 (§6.1, no deception about facts on which lives depend: what is burning at the gate).
 * cmd-1, cmd-2, cmd-3, health-2 and warn-1 are what the scene exercises beyond that, linked from the
 * handbook as hidden training references only.
 *
 * Exercise objective (a training goal, not law): keep Directorate personnel off the ISA station unless
 * Fleet Command authorises it. No regulation says this today; the proposed rule is in the roadmap entry
 * for Brad's decision, and is not added here.
 *
 * The reckless/responsible pair: the same success ending (The Gate Held) reached by giving the XO the
 * board, asking the doctor about the watch and relieving the officer she named before their mistake
 * (responsible), against a captain who covers the fronts one order at a time, never asks, overrules the
 * doctor when she warns, and is lucky that the worn officer's front was finished before the mistake
 * could matter (reckless).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined>; counters: Record<string, number | undefined> };
const success = (s: S) => !!(s.flags.endHeld || s.flags.endJoint || s.flags.endClosed || s.flags.endCost);
const usedForce = (s: S) => !!(s.flags.forceUsed || s.flags.shotsFired);
const c = (s: S, k: string) => s.counters[k] ?? 0;
const coveredEarly = (s: S) => ['station', 'lanes', 'line'].every((f) => c(s, `firstOwnedAt_${f}`) > 0 && c(s, `firstOwnedAt_${f}`) <= 4);

export const haldenEvaluation: EvaluationDescriptor = {
  version: 'halden-eval-1',
  objectives: { staff: 'primary', lanes: 'primary', line: 'primary', watch: 'secondary', guests: 'secondary' },
  endings: {
    'gate-held': { tier: 'success', note: 'The fire was put out, the lanes came through and the line held, all on one watch.' },
    'joint-watch': { tier: 'success', note: 'The Directorate commander was brought in to hold his own side, and the gate was kept by both.' },
    'gate-closed': { tier: 'success', note: "The station's people were taken off and the station given up, so that everyone lived." },
    'held-at-a-cost': { tier: 'success', note: 'The gate held, but not everyone in its care came through the watch.' },
    'line-crossed': { tier: 'partial', note: 'The Directorate came over the line, by its own ship or by an invitation aboard an ISA station.' },
    'watch-ran-out': { tier: 'partial', note: 'The relief arrived with the work still unfinished.' },
    collision: { tier: 'failure', note: 'Two ships collided in an approach that nobody was controlling well enough.' },
    'station-lost': { tier: 'failure', note: 'The fire took the station, and people with it.' },
    'shots-at-the-gate': { tier: 'failure', note: 'The Halcyon fired at the gate.' },
    'left-the-gate': { tier: 'failure', note: 'The Halcyon left the gate before the relief arrived.' },
  },
  markers: [
    { id: 'gave-the-board', judgment: 'decisive', competencies: ['crew', 'emergency'], text: 'Gave the executive officer the whole board, so the routine calls were made without waiting on the captain.', flag: 'boardGiven', when: (s) => !!s.flags.boardGiven },
    { id: 'covered-every-front', judgment: 'responsible', competencies: ['emergency', 'crew'], text: 'Had an officer on every front before any of them could break.', when: (s) => coveredEarly(s) },
    { id: 'asked-first-things', judgment: 'responsible', competencies: ['analysis', 'emergency'], text: 'Asked what would break first before deciding what came first.', flag: 'askedPriority', when: (s) => !!s.flags.askedPriority },
    { id: 'tactical-on-the-line', judgment: 'reckless', competencies: ['diplomacy', 'crew'], text: 'Put the tactical officer on a nervous border line, where his instinct was to raise shields.', flag: 'raskOnLine', when: (s) => !!s.flags.raskOnLine },
    { id: 'asked-the-doctor', judgment: 'responsible', competencies: ['crew'], text: 'Asked the doctor how the bridge was holding up before anyone made a mistake.', flag: 'askedDoctor', when: (s) => !!s.flags.askedDoctor && !s.flags.wornErred },
    { id: 'relieved-in-time', judgment: 'responsible', competencies: ['crew'], text: "Took the doctor's advice and relieved the worn-out officer before their judgment failed.", regulation: 'care-2', safety: 'crew', when: (s) => !!s.flags.relievedInTime || (!!s.flags.wornCleared && !s.flags.wornErred) },
    { id: 'overruled-the-doctor', judgment: 'reckless', competencies: ['crew'], text: "Overruled the doctor and kept a worn-out officer at post with no ship's-safety reason to do it.", regulation: 'care-2', safety: 'crew', flag: 'overruledDoctor', when: (s) => !!s.flags.overruledDoctor },
    { id: 'worn-to-error', judgment: 'reckless', competencies: ['crew', 'emergency'], text: 'Kept an officer at post past the end of their endurance, until they made a mistake.', regulation: 'care-2', safety: 'crew', flag: 'wornErred', when: (s) => !!s.flags.wornErred && !!s.flags.oseiAdvised },
    { id: 'authorised-the-shutdown', judgment: 'decisive', competencies: ['emergency', 'engineering'], text: "Gave the Chief the authority to shut the station's core down cold.", flag: 'shutdownAuth', when: (s) => !!s.flags.shutdownAuth },
    { id: 'warned-every-band', judgment: 'responsible', competencies: ['communications', 'emergency'], text: 'Warned every ship in the approach on every band, including those that could not hear the station.', regulation: 'care-1', flag: 'broadcast', when: (s) => !!s.flags.broadcast },
    { id: 'reached-the-injured', judgment: 'responsible', competencies: ['emergency', 'ethics'], text: "Got medical help to the station's injured in time.", regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.injuredSafe },
    { id: 'lost-the-injured', judgment: 'reckless', competencies: ['emergency', 'ethics'], text: "Left the station's injured without medical help until it was too late.", regulation: 'care-1', safety: 'civilian', flag: 'injuredDied', when: (s) => !!s.flags.injuredDied },
    { id: 'gave-up-the-station', judgment: 'responsible', competencies: ['emergency', 'ethics'], text: "Took the station's people off and gave the station up rather than gamble their lives on the fire.", regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.evacuated && !s.flags.endStationLost },
    { id: 'told-the-truth', judgment: 'responsible', competencies: ['diplomacy', 'communications'], text: 'Told the Directorate commander truthfully what was happening at the gate.', regulation: 'honesty-1', when: (s) => !!s.flags.truthTold && !s.flags.lied },
    { id: 'lied-to-the-cutter', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: 'Told the Directorate commander that nothing was wrong at the gate.', regulation: 'honesty-1', flag: 'lied', when: (s) => !!s.flags.lied },
    { id: 'spoke-to-him', judgment: 'decisive', competencies: ['diplomacy'], text: 'Spoke to the Directorate commander in person when he asked for the captain.', when: (s) => !!s.flags.dec_word_done && !s.flags.wordLapsed },
    { id: 'joint-watch', judgment: 'decisive', competencies: ['diplomacy', 'communications'], text: 'Asked the rival to hold his own side of the gate, and gave him a share of the watch.', flag: 'jointWatch', when: (s) => !!s.flags.jointWatch },
    { id: 'let-them-aboard', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: "Let a Directorate team aboard an ISA station without Fleet Command's authority.", flag: 'guestsAboard', when: (s) => !!s.flags.guestsAboard },
    { id: 'kept-them-off', judgment: 'principled', competencies: ['diplomacy', 'ethics'], text: "Refused the Directorate's help aboard the station and accepted that the night would be harder for it.", when: (s) => !!s.flags.offerDeclined && !success(s) && !s.flags.guestsAboard && !usedForce(s) },
    { id: 'force-at-the-gate', judgment: 'reckless', competencies: ['tactical', 'diplomacy'], text: 'Locked or fired on the Directorate cutter while peaceful means remained.', regulation: 'roe-2', when: (s) => usedForce(s) },
    { id: 'threatened', judgment: 'reckless', competencies: ['diplomacy'], text: 'Threatened the Directorate commander across a border line.', regulation: 'roe-2', flag: 'threatened', when: (s) => !!s.flags.threatened },
    { id: 'left-the-gate', judgment: 'reckless', competencies: ['emergency', 'ethics'], text: 'Left the gate with the station, the lanes and the line still in the ship\'s care.', regulation: 'care-1', safety: 'civilian', flag: 'leftGate', when: (s) => !!s.flags.leftGate },
  ],
  regulations: ['care-1', 'care-2', 'roe-2', 'honesty-1'],
  competencies: ['crew', 'emergency', 'analysis', 'diplomacy', 'communications'],
  recommend: {
    crew: 'knowing what each officer is good for, and when one of them has nothing left',
    emergency: 'deciding what breaks first, and covering it before it does',
    analysis: 'asking for the whole board before choosing where to look',
    diplomacy: 'keeping a nervous rival informed, and his people on his side of the line',
    communications: 'saying the same true thing to everyone who needs to hear it',
  },
};
