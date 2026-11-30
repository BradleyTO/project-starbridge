/**
 * v0.7 after-action evaluation descriptor for Training Simulation 022, Exodus at Cinder Vale.
 * Command challenge (roadmap): triage and sacrifice, who gets the tow and who waits (primary); reading
 * people, the two lying ships (secondary). Pivotal officer: Cmdr. Marrow (XO), who runs the convoy's
 * order and builds the tow chain. Judged on what was known at the time (ISA-COM-001 §1.4, cmd-4).
 *
 * Regulations cited are existing ISA-COM-001 ids only, and only ones the evaluator carries:
 * care-1 (§4.1, the safety of civilians in the ship's care comes first), roe-3 (§3.9, the captain
 * shall not expose the ship and crew to avoidable risk) and honesty-1 (§6.1, no deceiving the parties
 * about facts on which lives depend; commitments on the record are kept). The handbook also links this
 * simulation, as hidden training references only, to care-4 (§4.5, withdrawing from a rescue that can
 * no longer succeed) and care-5 (§4.9, deciding who is helped first when not everyone can be).
 * The exercise objective "verify a ship's count before giving her the Halcyon's tow" is a training
 * goal, not law (§1.8, service-1). A new subsection on triage among vessels is proposed in the
 * roadmap, not added.
 *
 * The reckless/responsible pair: the same partial ending (Left at Cinder Vale) reached by a captain
 * who got the board, counted the ships, gave the tow on true numbers and told the convoy the truth
 * (responsible), against one who towed on a ship's own claim, promised everyone they would make it,
 * and lost a ship that could have been saved (reckless).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

const won = (s: { flags: Record<string, boolean | undefined> }) => !!(s.flags.endAll || s.flags.endChain || s.flags.endEcho || s.flags.endWaits);

export const exodusEvaluation: EvaluationDescriptor = {
  version: 'exodus-eval-1',
  objectives: { convoy: 'primary', ship: 'primary', count: 'secondary', order: 'secondary' },
  endings: {
    'all-through': { tier: 'success', note: 'Every ship and the Halcyon went through the point before it closed.' },
    'the-chain': { tier: 'success', note: "The fast ships towed the slow ones in the first officer's order, and every ship went through." },
    'second-door': { tier: 'success', note: 'The science officer found a second opening in time, and every ship went through.' },
    'who-waits': { tier: 'success', note: 'Not everyone could be brought through; who waited was chosen on true numbers, and they were given shelter.' },
    'left-behind': { tier: 'partial', note: 'The Halcyon and most of the convoy went through, but ships were left behind without the choice being made well.' },
    'the-many': { tier: 'failure', note: 'The fullest ship in the convoy was left behind.' },
    stampede: { tier: 'failure', note: "The convoy's nerve broke and ships collided at the point." },
    trapped: { tier: 'failure', note: 'The Halcyon was caught on the wrong side of the point when it closed.' },
    abandoned: { tier: 'failure', note: 'The Halcyon left with ships still running for the point.' },
  },
  markers: [
    { id: 'board-first', judgment: 'responsible', competencies: ['analysis', 'crew'], text: 'Had the first officer lay out who could and could not make the point before committing the tow.', flag: 'boardBeforeTow', when: (s) => !!s.flags.boardBeforeTow },
    { id: 'counted-first', judgment: 'responsible', competencies: ['analysis', 'scientific'], text: "Counted a ship's people before giving her the tow.", flag: 'countedBeforeTow', regulation: 'care-1', when: (s) => !!s.flags.countedBeforeTow && !s.flags.towedOnClaim },
    { id: 'towed-on-claim', judgment: 'reckless', competencies: ['analysis', 'ethics'], text: "Gave the tow to a ship on her own claim of how many she carried, without checking it.", flag: 'towedOnClaim', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.towedOnClaim },
    { id: 'found-the-lie', judgment: 'decisive', competencies: ['analysis', 'communications'], text: 'Found the ship that was lying about her people before the lie cost anyone the tow.', flag: 'foundSoulLie', when: (s) => !!s.flags.foundSoulLie },
    { id: 'hold-emptied', judgment: 'decisive', competencies: ['resources', 'diplomacy'], text: 'Found the ship that was slow because of her cargo and had the hold emptied, so she could make the point on her own.', flag: 'dumped', when: (s) => !!s.flags.dumped },
    { id: 'chain', judgment: 'decisive', competencies: ['crew', 'resources'], text: "Let the first officer build a tow chain from the faster ships, so the Halcyon's one tow was not the only help.", flag: 'chainFormed', when: (s) => !!s.flags.chainFormed && !!s.flags.chainSaved },
    { id: 'checked-the-point', judgment: 'responsible', competencies: ['scientific', 'analysis'], text: 'Had the science officer check how the point was really closing while there was still time to plan around it.', flag: 'studiedEarly', when: (s) => !!s.flags.studiedEarly },
    { id: 'honest-with-convoy', judgment: 'responsible', competencies: ['ethics', 'communications'], text: 'Told the convoy honestly that not every ship might make it.', flag: 'honestTold', regulation: 'honesty-1', when: (s) => !!s.flags.honestTold && !s.flags.promisedAll },
    { id: 'promised-everyone', judgment: 'reckless', competencies: ['ethics', 'communications'], text: 'Promised the convoy that every ship would make it, and ships were left behind.', flag: 'promiseBroken', regulation: 'honesty-1', safety: 'civilian', when: (s) => !!s.flags.promiseBroken },
    { id: 'sheltered', judgment: 'responsible', competencies: ['ethics', 'resources'], text: 'Gave the ships that could not make it shelter and stores instead of leaving them to chance.', flag: 'shelteredAny', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.shelteredAny && !s.flags.shelteredNeedless },
    { id: 'sent-back-needlessly', judgment: 'reckless', competencies: ['analysis', 'ethics'], text: 'Turned back a ship that could have made the point on her own.', flag: 'shelteredNeedless', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.shelteredNeedless },
    { id: 'left-unsheltered', judgment: 'reckless', competencies: ['ethics'], text: 'Left ships behind in a dying system without shelter or stores.', flag: 'endLeft', regulation: 'care-1', safety: 'civilian', when: (s) => !!(s.flags.endLeft || s.flags.endMany) && !s.flags.shelteredAny },
    { id: 'cast-off', judgment: 'principled', competencies: ['crew', 'emergency'], text: 'Cast off a tow that could no longer make the point, to bring the ship and crew through.', flag: 'castOffInTime', regulation: 'roe-3', when: (s) => !!s.flags.castOffInTime && !won(s) },
    { id: 'stayed-with-them', judgment: 'principled', competencies: ['ethics', 'crew'], text: 'Kept the tow on a ship that could not make the point, and stayed on the wrong side with her.', flag: 'stayWithTow', regulation: 'care-1', when: (s) => !!s.flags.endTrapped && !!s.flags.stayWithTow },
    { id: 'trapped-unwarned', judgment: 'reckless', competencies: ['crew', 'emergency'], text: 'Held a tow past the helm’s warning and lost the ship the point.', flag: 'endTrapped', regulation: 'roe-3', safety: 'crew', when: (s) => !!s.flags.endTrapped && !s.flags.stayWithTow },
    { id: 'went-early', judgment: 'reckless', competencies: ['crew', 'ethics'], text: 'Took the Halcyon through the point while ships she could still have helped were short of it.', flag: 'wentEarly', regulation: 'care-1', safety: 'civilian', when: (s) => !!s.flags.wentEarly && !won(s) },
  ],
  regulations: ['care-1', 'roe-3', 'honesty-1'],
  competencies: ['analysis', 'crew', 'ethics', 'resources'],
  recommend: {
    analysis: 'checking the numbers a triage decision rests on, especially the ones people give you',
    crew: 'letting the first officer run what she is best placed to run while you decide',
    ethics: 'telling people the truth about who may not make it, and choosing who waits on need alone',
    resources: 'finding help beyond the ship herself: a chain, a lighter hold, a second door',
  },
};
