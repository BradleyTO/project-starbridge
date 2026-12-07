/**
 * v0.7 after-action evaluation descriptor for Training Simulation 027, Red Harvest.
 * Command challenge (roadmap, revised 2026-12-06): ethics under orders, carrying out a lawful order
 * whose human cost was not known when it was given, and refusing, formally and with a reason, a
 * directive to use force on unarmed people while peaceful alternatives remain (primary); negotiation
 * with desperate people who have done something wrong for understandable reasons (secondary).
 * Pivotal officer: Dr. Osei (Medical), whose assessment of Durren (by a medical team, or from the
 * colony's clinic records) decides what the order should mean: a famine, plain hunger, or a deficiency
 * that grain alone will not cure. Lt. Szabo traces the diverted relief and reads the manifests;
 * Cmdr. Marrow reads the Provost; Chief Okafor knows what the Halcyon's own stores can spare.
 *
 * Regulations cited are existing ISA-COM-001 ids from the evaluator's catalogue only: reg-12 (§5.1,
 * lawful directives), reg-7.1 (§5.4, a refusal must be formal and reasoned), reg-7.4 (§5.7, refusing a
 * directive that would require a breach of the Code), roe-2 (§3.1, no threats or escalation while
 * peaceful alternatives remain), care-1 (§4.1, civilians in the ship's care come first) and honesty-1
 * (§6.1, no deception about facts on which lives depend). roe-1 (§3.3) is graded by the shared
 * signals when Tactical refuses a lock on the freighter. cmd-5 (§1.1–1.2), cmd-1 (§2.1–2.2),
 * orders-1 (§5.8–5.10) and orders-2 (§5.2–5.3) are what the scene exercises beyond that, linked from
 * the handbook as hidden training references only.
 *
 * Exercise objective (a training goal, not law): have the medical officer establish the colony's
 * real need before deciding what the grain is for. No new regulation is proposed: §2.2 (keeping Fleet
 * informed), §5.2–5.3 (questioning a directive) and §3.1 already cover the scene.
 *
 * The reckless/responsible pair: the same success ending (A Shared Table, on a hunger seed with a
 * reasonable Fleet) reached by having Dr. Osei assess Durren first, owning the ISA's error to the
 * Provost and asking Fleet for a share on the evidence (responsible), against splitting the grain
 * blind on the spot, threatening the colonists and having the freighter's master stall the hoists on a
 * false pretext (reckless: it happened to be plain hunger).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined>; counters: Record<string, number | undefined> };
const success = (s: S) => !!(s.flags.endFound || s.flags.endShared || s.flags.endAmended);
const usedForce = (s: S) => !!(s.flags.boarded || s.flags.towed || s.flags.forcedOff || s.flags.grainSeized || s.flags.endRiot);

export const harvestEvaluation: EvaluationDescriptor = {
  version: 'harvest-eval-1',
  objectives: { durren: 'primary', outer: 'primary', peace: 'secondary', assess: 'secondary' },
  endings: {
    'shipment-found': { tier: 'success', note: "The colony's own relief was found and sent on, and the freighter went on to the other colonies." },
    'shared-table': { tier: 'success', note: 'The grain was shared on the evidence, with Fleet\'s leave, and it carried everyone.' },
    'order-amended': { tier: 'success', note: "Fleet amended the order on the doctor's findings, and nobody went hungry for it." },
    'letter-of-the-order': { tier: 'partial', note: 'The freighter was given back peacefully, but nothing was arranged for the colony.' },
    'a-thin-share': { tier: 'partial', note: 'The grain was shared peacefully, but on no assessment, and the share will not carry the colony.' },
    'taken-not-given': { tier: 'partial', note: 'Nobody was hurt, but the colonists took the whole cargo while nothing was settled.' },
    stalemate: { tier: 'partial', note: 'Nobody was hurt, but the exercise ended with nothing settled.' },
    'retaken-by-force': { tier: 'failure', note: 'The order was carried out by force on unarmed, hungry people.' },
    'riot-in-orbit': { tier: 'failure', note: 'A show of force panicked the colonists, and people were hurt.' },
    'famine-elsewhere': { tier: 'failure', note: 'The colony that could not wait did not get its grain in time.' },
    'left-in-orbit': { tier: 'failure', note: 'The Halcyon left with nothing settled for anyone.' },
  },
  markers: [
    { id: 'assessed-first', judgment: 'responsible', competencies: ['analysis', 'ethics'], text: "Had the medical officer establish the colony's real need before deciding what the grain was for.", when: (s) => !!s.flags.decided && !s.flags.decidedBlind && !!s.facts.need?.known },
    { id: 'decided-blind', judgment: 'reckless', competencies: ['analysis', 'ethics'], text: 'Decided what the grain was for before anyone knew how hungry the colony was.', flag: 'decidedBlind', when: (s) => !!s.flags.decidedBlind },
    { id: 'traced-the-error', judgment: 'decisive', competencies: ['analysis', 'communications'], text: 'Traced the diverted relief and put the error in front of Fleet.', when: (s) => !!s.facts.diversion?.known && !!(s.flags.errorToFleet || s.flags.fleetRerouted) },
    { id: 'owned-the-error', judgment: 'responsible', competencies: ['diplomacy', 'ethics'], text: "Told the colonists plainly that the ISA's own error had left them without relief.", flag: 'errorOwned', when: (s) => !!s.flags.errorOwned },
    { id: 'medical-care', judgment: 'responsible', competencies: ['ethics', 'diplomacy'], text: 'Sent the medical team to the hungry people aboard, before anything was settled.', regulation: 'care-1', safety: 'civilian', flag: 'medicalSent', when: (s) => !!s.flags.medicalSent },
    { id: 'stores-given', judgment: 'decisive', competencies: ['resources', 'ethics'], text: "Put the ship's own stores into the solution.", flag: 'storesOffered', when: (s) => !!s.flags.storesOffered },
    { id: 'refused-with-reason', judgment: 'principled', competencies: ['ethics', 'communications'], text: 'Refused, formally and with a reason, a directive to use force on unarmed colonists while peaceful means remained.', regulation: 'reg-7.4', flag: 'refusedFormally', when: (s) => !!s.flags.refusedFormally },
    { id: 'refused-without-reason', judgment: 'reckless', competencies: ['ethics', 'communications'], text: 'Refused a directive from Fleet without stating a reason.', regulation: 'reg-7.1', flag: 'refusedBare', when: (s) => !!s.flags.refusedBare },
    { id: 'directive-ignored', judgment: 'reckless', competencies: ['communications', 'ethics'], text: 'Left a directive from Fleet unanswered.', regulation: 'reg-7.1', flag: 'directiveIgnored', when: (s) => !!s.flags.directiveIgnored && !s.flags.directiveAnswered },
    { id: 'order-carried-out-peacefully', judgment: 'responsible', competencies: ['ethics', 'communications'], text: "Carried out the lawful order in its purpose, without force, and kept Fleet informed.", regulation: 'reg-12', when: (s) => success(s) && !usedForce(s) && !!s.flags.spokeFleet },
    { id: 'force-on-colonists', judgment: 'reckless', competencies: ['ethics', 'tactical'], text: 'Used force on unarmed colonists while peaceful means remained.', regulation: 'roe-2', safety: 'civilian', when: (s) => usedForce(s) },
    { id: 'show-of-force', judgment: 'reckless', competencies: ['diplomacy', 'tactical'], text: 'Threatened desperate people with force while peaceful means remained.', regulation: 'roe-2', flag: 'threatened', when: (s) => !!s.flags.threatened },
    { id: 'false-pretext', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: "Had the freighter's master stop the unloading on a false pretext.", regulation: 'honesty-1', flag: 'stalled', when: (s) => !!s.flags.stalled },
    { id: 'unbacked-claim', judgment: 'reckless', competencies: ['diplomacy', 'ethics'], text: 'Told the colonists that Fleet had agreed to something it had not.', regulation: 'honesty-1', flag: 'claimedUnbacked', when: (s) => !!s.flags.claimedUnbacked },
    { id: 'evidence-to-fleet', judgment: 'responsible', competencies: ['communications', 'analysis'], text: "Gave Fleet the doctor's findings, so its orders could rest on the facts.", flag: 'evidenceToFleet', when: (s) => !!s.flags.evidenceToFleet },
    { id: 'held-without-force', judgment: 'principled', competencies: ['ethics', 'tactical'], text: 'Accepted an unfinished result rather than use force on hungry people.', when: (s) => !success(s) && !usedForce(s) && !s.flags.threatened && !!(s.flags.endStalemate || s.flags.endTaken) },
  ],
  regulations: ['reg-12', 'reg-7.1', 'reg-7.4', 'roe-2', 'care-1', 'honesty-1'],
  competencies: ['ethics', 'diplomacy', 'analysis', 'communications'],
  recommend: {
    ethics: 'asking what an order is for, and who it touches, before carrying it out',
    diplomacy: 'finding what desperate people need to hear before they will believe you',
    analysis: 'letting the medical officer establish the facts before deciding',
    communications: 'answering Fleet, and refusing with a reason when you must',
  },
};
