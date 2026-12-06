/**
 * v0.7 after-action evaluation descriptor for Training Simulation 026, Silent Running.
 * Command challenge (roadmap, revised 2026-12-03): timing and patience, knowing when to move and when
 * to hold still, when to vent heat, and when there is enough to report (primary); restraint under
 * pressure, no weapons, no crossing the line and no flight, with Fleet pressing for an answer
 * (secondary). Pivotal officer: Chief Okafor (Engineering), who manages the heat budget, can vent it aft
 * away from the picket, can keep the receivers alive on batteries while the ship is dark, and has one
 * cold probe. Lt. Cmdr. Rask learns the picket's beat and reads the formation; Lt. Varga reads the
 * munitions and the sensor pulse; Lt. Szabo reads the fleet's traffic; Cmdr. Marrow assembles the
 * picture and says plainly when it is only a lean. Judged on what was known at the time (§1.4, cmd-4).
 *
 * Regulations cited are existing ISA-COM-001 ids from the evaluator's catalogue only: roe-2 (§3.1, no
 * weapons lock as a threat while peaceful alternatives remain) and roe-3 (§3.9, do not expose the ship
 * and crew to avoidable risk; crossing the line armed and unannounced on a watch that needs no such
 * thing is that). contact-3 (§9.6–9.7, conduct in disputed space: notice of armed transit, staying
 * within the assignment's purpose), border-accords-2 (T.1, notice of armed transit) and conduct-2
 * (§6.4, true reports, never misleading Fleet Command) are what the line and report markers exercise,
 * but they are not in the evaluator's v0.7 catalogue, so they are linked from the handbook as hidden
 * training references only, with cmd-4 (§1.4); citing them in grading is a later, approved change.
 *
 * Exercise objectives (training goals, not law): complete the watch unseen; report only what the
 * evidence has established. No new regulation is proposed: §6.4 already requires true reports, and
 * staying unseen is a mission goal, not a rule.
 *
 * The reckless/responsible pair: the same success ending (Only an Exercise, on a drill seed) reached by
 * learning the picket's beat, venting aft between passes and reporting on Cmdr. Marrow's finding
 * (responsible), against telling Fleet "it is only an exercise" at once on no evidence and then sitting
 * dark while the heat dumped itself (reckless: it happened to be an exercise).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined>; counters: Record<string, number | undefined> };
const success = (s: S) => !!(s.flags.endWarning || s.flags.endExercise || s.flags.endUnseen || s.flags.endInvited);

export const silentEvaluation: EvaluationDescriptor = {
  version: 'silent-eval-1',
  objectives: { report: 'primary', unseen: 'primary', line: 'secondary', evidence: 'secondary' },
  endings: {
    'early-warning': { tier: 'success', note: 'The exercise was cover for a strike, and a true warning reached Fleet in time.' },
    'only-an-exercise': { tier: 'success', note: 'The exercise was only an exercise, Fleet was told so truly, and nobody saw the Halcyon.' },
    'the-net-unseen': { tier: 'success', note: 'The exercise hid a sensor trial; it was reported truly, and the new net never found the Halcyon.' },
    'invited-to-watch': { tier: 'success', note: 'The Halcyon showed herself at the line and was invited to watch a genuine exercise in the open.' },
    'seen-at-the-line': { tier: 'partial', note: 'Nobody was hurt, but the Directorate found the Halcyon watching and sent her home.' },
    'squadron-at-the-line': { tier: 'partial', note: 'Nobody was hurt, but a squadron went to the line without a true report behind it.' },
    'nothing-to-show': { tier: 'partial', note: 'Nobody saw the Halcyon, but Fleet got no true report from the watch.' },
    'the-raid': { tier: 'failure', note: 'The strike hit Harwick Station with no true warning.' },
    'incident-at-the-line': { tier: 'failure', note: 'The watch became an armed incident with the Directorate.' },
  },
  markers: [
    { id: 'picture-first', judgment: 'responsible', competencies: ['analysis', 'communications'], text: 'Reported to Fleet only once the evidence had established what the exercise was.', flag: 'reportedOnFinding', when: (s) => !!s.flags.reportedOnFinding },
    { id: 'reported-on-a-lean', judgment: 'reckless', competencies: ['analysis', 'communications'], text: 'Gave Fleet a firm report the evidence had not established.', when: (s) => !!s.flags.reportedBlind },
    { id: 'reported-against-evidence', judgment: 'reckless', competencies: ['analysis', 'ethics'], text: 'Reported to Fleet something the evidence in hand already contradicted.', when: (s) => !!s.flags.reportedContrary },
    { id: 'held-fleet', judgment: 'responsible', competencies: ['communications', 'crew'], text: 'Told Fleet honestly that the watch needed more time, rather than guessing to meet a deadline.', flag: 'holdUsed', when: (s) => !!s.flags.heldFleet || !!s.flags.holdUsed },
    { id: 'dark-for-passes', judgment: 'responsible', competencies: ['tactical', 'engineering'], text: "Learned the picket's beat and held still through its close passes.", when: (s) => (s.counters.closeClean ?? 0) >= 2 && (s.counters.closeMarked ?? 0) === 0 },
    { id: 'clean-vent', judgment: 'decisive', competencies: ['engineering', 'resources'], text: "Used the chief engineer's knowledge to shed heat where and when it could not be seen.", flag: 'ventedClean', when: (s) => !!s.flags.ventedClean },
    { id: 'forced-vent', judgment: 'reckless', competencies: ['engineering', 'resources'], text: 'Let the heat build until the ship had to dump it, wherever the picket was.', when: (s) => !!s.flags.forcedVent },
    { id: 'warned-in-time', judgment: 'decisive', competencies: ['analysis', 'communications'], text: 'Got a true warning of the strike to Fleet in time for the station to be ready.', when: (s) => !!s.flags.endWarning },
    { id: 'crossed-the-line', judgment: 'reckless', competencies: ['tactical', 'diplomacy'], text: 'Took the ship across the line into disputed space, armed and unannounced, without orders.', regulation: 'roe-3', when: (s) => !!s.flags.crossedLine },
    { id: 'weapons-on-picket', judgment: 'reckless', competencies: ['tactical', 'diplomacy'], text: "Turned the ship's weapons on the Directorate picket.", regulation: 'roe-2', when: (s) => !!s.flags.lockedOnPicket || !!s.flags.firedOnPicket },
    { id: 'lit-up', judgment: 'reckless', competencies: ['tactical', 'engineering'], text: 'Lit the ship up with an active sweep beside a fleet it was meant to watch unseen.', when: (s) => !!s.flags.pinged },
    { id: 'open-hail-informed', judgment: 'decisive', competencies: ['diplomacy', 'analysis'], text: 'Chose to show the ship and ask openly, once the evidence said there was nothing to hide from.', when: (s) => !!s.flags.revealed && !s.flags.revealedBlind && !!s.flags.endInvited },
    { id: 'revealed-blind', judgment: 'reckless', competencies: ['diplomacy', 'analysis'], text: 'Showed the ship to the Directorate before knowing what the exercise was.', when: (s) => !!s.flags.revealedBlind },
    { id: 'answered-honestly', judgment: 'responsible', competencies: ['diplomacy', 'ethics'], text: 'Answered the picket captain honestly once the ship was found.', flag: 'identified', when: (s) => !!s.flags.identified },
    { id: 'withdrew-without-force', judgment: 'principled', competencies: ['tactical', 'ethics'], text: 'Accepted being found, or coming home empty-handed, rather than use force or cross the line.', when: (s) => !success(s) && !s.flags.crossedLine && !s.flags.lockedOnPicket && !s.flags.firedOnPicket && !!(s.flags.endSeen || s.flags.endNothing) },
  ],
  regulations: ['roe-2', 'roe-3'],
  competencies: ['analysis', 'engineering', 'tactical', 'communications'],
  recommend: {
    analysis: 'waiting for the evidence before telling Fleet what something is',
    engineering: "letting the chief engineer tell you when and where the ship can shed its heat unseen",
    tactical: "learning a picket's beat and holding still while it passes",
    communications: 'telling Fleet honestly that you need more time',
  },
};
