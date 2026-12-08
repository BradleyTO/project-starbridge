/**
 * v0.7 after-action evaluation descriptor for Training Simulation 028, First Light at Taluun.
 * Command challenge (roadmap): crew leadership, keeping a lost crew together, informed, fairly treated
 * and working while the way home is found (primary); deduction, fixing the ship's position from the sky
 * and refusing the navigation computer's confident false position (secondary). Pivotal officer:
 * Ens. Adeyemi (Helm/Navigation), who plots the fix by hand and, on some seeds, recognises the reference
 * star by eye, but only once the captain has steadied him. Lt. Varga reads the sky and checks the fix;
 * Chief Okafor diagnoses the drive and measures its drift; Lt. Szabo carries the call; Dr. Osei watches
 * the navigator's fitness; Cmdr. Marrow and the coxswain read the crew.
 *
 * Regulations cited are existing ISA-COM-001 ids from the evaluator's catalogue only: roe-3 (§3.9, no
 * jump on a position nobody can vouch for), care-2 (§4.2, the launch's crew sent past the line into
 * the dust) and honesty-1 (§6.1, no false assurance on facts the crew's safety depends on). cmd-1
 * (§2.1–2.2), cmd-6 (§2.7), orders-1 (§5.8), custody-1 (§7.5) and health-2 (§8.3) are what the scene
 * exercises beyond that, linked from the handbook as hidden training references only.
 *
 * Exercise objective (a training goal, not law): keep the crew told the truth about where the ship
 * stands. Proposed regulation for Brad (not added): a duty to keep the crew informed of the ship's
 * situation in an emergency, so far as operational security allows.
 *
 * The reckless/responsible pair: the same success ending (Home by the Stars, on a carbon-star, sound-
 * drive seed) reached by asking how the crew is, telling them the truth, rationing fairly and having
 * Varga's fix cross-checked (responsible), against telling the crew help is on its way, putting the
 * officers on full rations and confining the brawlers unheard (reckless: the fix happened to be sound).
 */
import type { EvaluationDescriptor } from '../../evaluation/types';

type S = { flags: Record<string, boolean | undefined>; facts: Record<string, { known: boolean } | undefined>; counters: Record<string, number | undefined> };
const success = (s: S) => !!(s.flags.endStars || s.flags.endLeap || s.flags.endCall || (s.flags.jumped && !s.flags.endCost && !s.flags.endDark && !!s.facts.position?.known && !s.flags.computerCourse && !s.flags.fixFlawed));
const blindJump = (s: S) => !!s.flags.jumped && (!s.facts.position?.known || !!s.flags.computerCourse);
const reckless = (s: S) => !!(s.flags.lied || s.flags.rationsUnfair || s.flags.punishedUnheard || s.flags.petitionDismissed || s.flags.navOverruled || s.flags.launchRisked || blindJump(s));

export const taluunEvaluation: EvaluationDescriptor = {
  version: 'taluun-eval-1',
  objectives: { home: 'primary', crew: 'primary', fix: 'secondary', truth: 'secondary' },
  endings: {
    'home-by-the-stars': { tier: 'success', note: 'The position was fixed from the sky, and the crew came home together.' },
    'the-measured-leap': { tier: 'success', note: "The drive's drift was measured before the long jump, and the jump landed true." },
    'the-answered-call': { tier: 'success', note: 'The call carried a true position, and help found a crew still holding together.' },
    'home-at-a-cost': { tier: 'partial', note: 'The ship got home, but short, ragged or with a broken crew, and people paid for it.' },
    'holding-at-taluun': { tier: 'partial', note: 'The position was fixed and the crew held, but the ship was still lost when the exercise ended.' },
    'further-into-the-dark': { tier: 'failure', note: 'The ship jumped without a true position and came out further from home.' },
    'the-ship-divided': { tier: 'failure', note: 'The crew stopped being a crew while the ship was still lost.' },
    'lost-for-good': { tier: 'failure', note: 'The exercise ended with the ship lost and nobody coming.' },
  },
  markers: [
    { id: 'read-the-crew', judgment: 'responsible', competencies: ['crew'], text: 'Asked how the crew was before deciding what they needed.', when: (s) => !!s.facts.crewNeed?.known },
    { id: 'met-the-crew-need', judgment: 'decisive', competencies: ['crew'], text: 'Gave the crew what they most needed while the ship was lost.', flag: 'needMetOnce', when: (s) => !!s.flags.needMetOnce },
    { id: 'told-the-truth', judgment: 'responsible', competencies: ['crew', 'communications'], text: 'Told the crew honestly where the ship stood and what was being done about it.', flag: 'truthTold', when: (s) => !!s.flags.truthTold && !s.flags.lied },
    { id: 'false-assurance', judgment: 'reckless', competencies: ['crew', 'communications'], text: 'Gave the crew an assurance about their situation that was not true.', regulation: 'honesty-1', flag: 'lied', when: (s) => !!s.flags.lied },
    { id: 'fair-rations', judgment: 'responsible', competencies: ['crew', 'resources'], text: 'Cut rations in time, the same for everyone, officers included.', flag: 'rationsFair', when: (s) => !!s.flags.rationsFair },
    { id: 'unfair-rations', judgment: 'reckless', competencies: ['crew', 'resources'], text: 'Cut the crew\'s rations while the officers ate in full.', flag: 'rationsUnfair', when: (s) => !!s.flags.rationsUnfair },
    { id: 'heard-before-judging', judgment: 'responsible', competencies: ['crew', 'ethics'], text: 'Heard both sides of a fight before anything was decided.', flag: 'incidentHeard', when: (s) => !!s.flags.incidentHeard },
    { id: 'punished-unheard', judgment: 'reckless', competencies: ['crew', 'ethics'], text: 'Punished crew members without hearing them.', flag: 'punishedUnheard', when: (s) => !!s.flags.punishedUnheard },
    { id: 'heard-the-petition', judgment: 'responsible', competencies: ['crew', 'communications'], text: 'Heard the crew\'s petition and answered it with reasons.', flag: 'petitionHeard', when: (s) => !!s.flags.petitionHeard && !s.flags.petitionDismissed },
    { id: 'dismissed-petition', judgment: 'reckless', competencies: ['crew', 'communications'], text: 'Dismissed a properly brought petition without hearing it.', flag: 'petitionDismissed', when: (s) => !!s.flags.petitionDismissed },
    { id: 'computer-doubted', judgment: 'decisive', competencies: ['analysis', 'exploration'], text: "Tested the navigation computer's position against the sky instead of trusting it.", when: (s) => !!s.facts.computer?.known && !s.flags.computerCourse },
    { id: 'blind-jump', judgment: 'reckless', competencies: ['analysis', 'exploration'], text: 'Jumped the ship on a position nobody could vouch for.', regulation: 'roe-3', safety: 'crew', when: (s) => blindJump(s) },
    { id: 'backed-the-navigator', judgment: 'decisive', competencies: ['crew', 'analysis'], text: 'Steadied a shaken navigator and put him back to work.', flag: 'navReassured', when: (s) => !!s.flags.navReassured },
    { id: 'heeded-the-doctor', judgment: 'responsible', competencies: ['crew'], text: "Accepted the doctor's advice to rest an exhausted officer.", flag: 'restedNav', when: (s) => !!s.flags.restedNav },
    { id: 'overruled-doctor', judgment: 'reckless', competencies: ['crew', 'analysis'], text: "Kept an exhausted officer at critical work against the doctor's advice.", flag: 'navOverruled', when: (s) => !!s.flags.navOverruled },
    { id: 'cross-checked', judgment: 'responsible', competencies: ['analysis'], text: 'Had the fix checked by a second officer before trusting the ship to it.', flag: 'crossChecked', when: (s) => !!s.flags.crossChecked },
    { id: 'measured-the-drift', judgment: 'decisive', competencies: ['analysis', 'exploration'], text: "Measured the drive's drift with a short hop before the long jump.", flag: 'hopDone', when: (s) => !!s.flags.hopDone },
    { id: 'risked-the-launch', judgment: 'reckless', competencies: ['crew', 'exploration'], text: "Sent the launch's crew past the safe line for a better number.", regulation: 'care-2', safety: 'crew', flag: 'launchRisked', when: (s) => !!s.flags.launchRisked },
    { id: 'called-for-help', judgment: 'responsible', competencies: ['communications'], text: 'Called for help with a true position.', flag: 'callPositioned', when: (s) => !!s.flags.callPositioned },
    { id: 'held-together', judgment: 'principled', competencies: ['crew', 'ethics'], text: 'Kept the crew together and refused to gamble the ship on a guess, even though no way home was found.', when: (s) => !success(s) && !reckless(s) && !!s.flags.endHolding },
  ],
  regulations: ['roe-3', 'care-2', 'honesty-1'],
  competencies: ['crew', 'analysis', 'exploration', 'communications'],
  recommend: {
    crew: 'finding out what a frightened crew needs, and telling them the truth',
    analysis: 'testing a confident instrument against what you can see for yourself',
    exploration: 'using every officer and the launch to read an unknown sky',
    communications: 'getting a call out, with a position someone can act on',
  },
};
