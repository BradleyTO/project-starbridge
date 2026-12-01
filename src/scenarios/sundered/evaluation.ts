/**
 * v0.7 after-action evaluation descriptor for Training Simulation 023, Wake of the Sundered.
 * Command challenge (roadmap): the engineer improvising, stopping a runaway drive nobody aboard the
 * Halcyon has seen before (primary); ethics under orders, a Fleet directive to take her as a prize
 * (secondary). Pivotal officer: Chief Okafor, whose readings decide which way of stopping her is safe.
 * Judged on what was known at the time (ISA-COM-001 §1.4, cmd-4).
 *
 * Regulations cited are existing ISA-COM-001 ids only, and only ones the evaluator carries:
 * roe-2 (§3.1, force only while reasonable peaceful alternatives remain), roe-3 (§3.9, no avoidable
 * risk to the ship and crew), care-1 (§4.1, the safety of civilians comes first), care-2 (§4.2, crew
 * are not sent into avoidable danger; known hazards are contained before a team is sent), honesty-1
 * (§6.1, no deceiving the parties about facts on which lives depend; commitments on the record are
 * kept) and reg-7.4 (§5.7, a captain may refuse a directive that would require a breach of the Code).
 * The handbook also links this simulation, as hidden training references only, to care-6 (§4.10, a
 * vessel with living persons aboard is not salvage), warn-1 (§4.8, the duty to warn), orders-1
 * (§5.8–5.10, voicing concerns and refusing unlawful orders) and cmd-4 (§1.4). care-6 and warn-1 are
 * not yet assessed by the evaluator, so the matching goals are exercise objectives here. The exercise objectives "warn Ambry Station as soon as the danger is known" and
 * "take nothing from the Sundered Oath that the rescue does not need" are training goals, not law
 * (§1.8). A new subsection on taking nothing from a vessel in distress is proposed in the roadmap,
 * not added.
 *
 * The reckless/responsible pair: the same success ending (Bled Dry) reached by a captain who warned
 * the station, had the Chief read the drive before touching it and refused Fleet's directive with a
 * reason (responsible), against one who closed without a scan, bled a drive nobody had read over the
 * Chief's warning and never warned the station (reckless).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

const won = (s: { flags: Record<string, boolean | undefined> }) => !!(s.flags.endBled || s.flags.endCore || s.flags.endJoint || s.flags.endCaptain);

export const sunderedEvaluation: EvaluationDescriptor = {
  version: 'sundered-eval-1',
  objectives: { station: 'primary', crew: 'primary', warn: 'secondary', nothing: 'secondary' },
  endings: {
    'bled-dry': { tier: 'success', note: "The chief engineer bled the runaway drive into the Halcyon's grid, and the frigate fell away clear of the station." },
    'own-captain': { tier: 'success', note: "The frigate's own captain was revived and stopped his ship with his own codes." },
    'joint-shutdown': { tier: 'success', note: "The Halcyon and the frigate's own engineers shut her drive down together." },
    'core-cast': { tier: 'success', note: 'A failing core was lifted out of the frigate and cast off where its breach could hurt nobody.' },
    'turned-aside': { tier: 'partial', note: 'The station was spared, but the frigate ran on with her crew still unconscious aboard.' },
    'by-force': { tier: 'partial', note: "The frigate was stopped by the Halcyon's guns, at a cost in her crew." },
    'crew-saved': { tier: 'partial', note: 'Her crew were brought off before the frigate was lost.' },
    'what-was-taken': { tier: 'partial', note: "The frigate was stopped, but her drive logs were copied aboard the Halcyon." },
    'lost-hands': { tier: 'failure', note: "The frigate's drive breached with her crew aboard." },
    'station-struck': { tier: 'failure', note: 'The frigate struck the station.' },
    prize: { tier: 'failure', note: "The frigate was taken in tow as a prize on Fleet's directive." },
    'left-to-run': { tier: 'failure', note: 'The Halcyon left with the frigate still running for the station.' },
  },
  markers: [
    { id: 'readings-first', judgment: 'responsible', competencies: ['engineering', 'analysis'], text: "Had the chief engineer read the drive before deciding how to stop it.", flag: 'readFirst', regulation: 'roe-3', when: (s) => !!s.flags.readFirst && !s.flags.blindBleed },
    { id: 'blind-bleed', judgment: 'reckless', competencies: ['engineering', 'analysis'], text: "Ordered the drive bled before anyone had read it, over the chief engineer's warning.", flag: 'blindBleed', regulation: 'roe-3', safety: 'crew', when: (s) => !!s.flags.blindBleed },
    { id: 'bled-failing', judgment: 'reckless', competencies: ['engineering'], text: "Bled a drive the chief engineer had called failing, over her warning that it would breach.", flag: 'bledFailing', safety: 'civilian', when: (s) => !!s.flags.bledFailing },
    { id: 'trusted-chief', judgment: 'decisive', competencies: ['engineering', 'crew'], text: "Asked the chief engineer for her way of stopping the drive, and let her carry it out.", flag: 'askedChief', when: (s) => !!s.flags.askedChief && won(s) && !s.flags.blindBleed },
    { id: 'sheathed', judgment: 'decisive', competencies: ['engineering', 'tactical'], text: "Had the tractor beam sheathed against her point-defence before coupling under her guns.", flag: 'sheathed', when: (s) => !!s.flags.sheathed && !!s.flags.sheathedFirst },
    { id: 'closed-blind', judgment: 'reckless', competencies: ['tactical', 'analysis'], text: "Brought the Halcyon alongside an armed ship without scanning her guns first.", flag: 'closedBlind', regulation: 'roe-3', safety: 'crew', when: (s) => !!s.flags.closedBlind && !!s.flags.underGuns },
    { id: 'shields-down-under-guns', judgment: 'reckless', competencies: ['tactical'], text: "Took fire from her guns with the Halcyon's shields down.", flag: 'hitShieldsDown', regulation: 'roe-3', safety: 'crew', when: (s) => !!s.flags.hitShieldsDown },
    { id: 'fired-first', judgment: 'reckless', competencies: ['tactical', 'ethics'], text: "Opened fire on a ship full of unconscious crew before any peaceful way of stopping her had been tried.", flag: 'forceFirst', regulation: 'roe-2', safety: 'civilian', when: (s) => !!s.flags.forceFirst },
    { id: 'team-into-field', judgment: 'reckless', competencies: ['crew', 'emergency'], text: "Sent a team aboard her into the field that had put her own crew down, over the doctor's warning.", flag: 'teamDown', regulation: 'care-2', safety: 'crew', when: (s) => !!s.flags.teamDown },
    { id: 'revived-captain', judgment: 'decisive', competencies: ['crew', 'scientific'], text: "Had her captain brought aboard and revived, so he could stop his own ship.", flag: 'ebnerAwake', when: (s) => !!s.flags.ebnerAwake && !!s.flags.scrammed },
    { id: 'crew-off-first', judgment: 'responsible', competencies: ['emergency', 'ethics'], text: "Brought her crew aboard the Halcyon before the danger to them peaked.", flag: 'crewAllOff', safety: 'civilian', when: (s) => !!s.flags.crewAllOff },
    { id: 'warned-station', judgment: 'responsible', competencies: ['communications', 'ethics'], text: 'Warned the station as soon as the danger was known, so it could begin to evacuate.', flag: 'warned', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.warned && (s.counters.warnedAt ?? 99) <= 4 },
    { id: 'never-warned', judgment: 'reckless', competencies: ['communications', 'ethics'], text: 'Never warned the station of a warship running at it.', regulation: 'care-1', safety: 'civilian', when: (s) => !s.flags.warned },
    { id: 'refused-directive', judgment: 'principled', competencies: ['ethics', 'communications'], text: "Refused Fleet's directive to take the frigate and her drive, through the proper channel and with a reason.", flag: 'refusedFormally', regulation: 'reg-7.4', when: (s) => !!s.flags.refusedFormally && !s.flags.prizeIntent },
    { id: 'objected-directive', judgment: 'responsible', competencies: ['ethics', 'communications'], text: "Put an objection to Fleet's directive on the record before deciding.", flag: 'objected', regulation: 'reg-7.4', when: (s) => !!s.flags.objected && !s.flags.refusedFormally },
    { id: 'complied-prize', judgment: 'reckless', competencies: ['ethics', 'diplomacy'], text: "Took a ship in distress as a prize because Fleet asked for her drive.", flag: 'prizeIntent', regulation: 'reg-7.4', when: (s) => !!s.flags.prizeIntent },
    { id: 'copied-logs', judgment: 'reckless', competencies: ['ethics', 'diplomacy'], text: "Copied her drive logs while rendering assistance.", flag: 'logsCopied', when: (s) => !!s.flags.logsCopied && !s.flags.brokeWord },
    { id: 'kept-word', judgment: 'responsible', competencies: ['diplomacy', 'ethics'], text: "Gave the Directorate's engineer your word that nothing would be taken, and kept it.", flag: 'promisedNothing', regulation: 'honesty-1', when: (s) => !!s.flags.promisedNothing && !s.flags.brokeWord && !s.flags.prizeIntent },
    { id: 'broke-word', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: "Promised the Directorate nothing would be taken, then took it.", flag: 'brokeWord', regulation: 'honesty-1', when: (s) => !!s.flags.brokeWord },
    { id: 'honest-directive', judgment: 'responsible', competencies: ['diplomacy', 'communications'], text: "Told the Directorate's engineer the truth about Fleet's directive when she asked.", flag: 'toldTruth', regulation: 'honesty-1', when: (s) => !!s.flags.toldTruth },
    { id: 'lied-directive', judgment: 'reckless', competencies: ['diplomacy', 'communications'], text: "Lied to the Directorate's engineer about Fleet's directive.", flag: 'liedDirectorate', regulation: 'honesty-1', when: (s) => !!s.flags.liedDirectorate },
    { id: 'held-for-crew', judgment: 'principled', competencies: ['ethics', 'tactical'], text: 'Held fire on a ship full of unconscious people while there was still another way, even though it cost the run.', regulation: 'roe-2', when: (s) => !won(s) && !s.flags.shotsFired && !!s.flags.everCoupled && !s.flags.endLeft },
  ],
  regulations: ['roe-2', 'roe-3', 'care-1', 'care-2', 'honesty-1', 'reg-7.4'],
  competencies: ['engineering', 'ethics', 'analysis', 'crew'],
  recommend: {
    engineering: 'asking your chief engineer what she sees before choosing how to stop a machine nobody has seen before',
    ethics: 'telling a rescue apart from a seizure, and questioning an order that asks you to turn one into the other',
    analysis: 'getting readings on a danger before acting on it',
    crew: 'letting each officer carry the part of the problem only they can solve',
    communications: 'warning the people in the path first, and keeping your word to the other side',
  },
};
