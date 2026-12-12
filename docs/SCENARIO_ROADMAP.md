# Scenario roadmap: 30 training simulations

Project Starbridge will ship with 30 training simulations. The player commands the **ISV Halcyon** of the **Intergalactic Space Agency (ISA)**, called **the ISA** in play. The **Tessarine Directorate** is a rival power. Everything here is original fiction.

These are meant to work like real captains' training simulations:
- **Every simulation is a different event.** No two share a core situation, a central dilemma or the shape of their solution.
- **Every simulation tests the captain in a different way.** Some need reasoning, some a gut call, some restraint. Some can only be solved by trusting a specific officer: the science officer reading an anomaly, the communications officer cracking a code, the engineer improvising.
- **There is no fixed formula.** The *Command challenge* line names what an entry mainly tests, but players can still win in their own way.

One simulation is added per day by a routine run that follows [SCENARIO_GUIDE.md](SCENARIO_GUIDE.md). Each run:
1. builds the lowest-numbered **planned** entry and its tests;
2. marks it **done** once it is shipped and verified;
3. runs the no-overlap and challenge-variety checks (guide §12) before writing any code.

**Every entry must still meet the bar set by #1 and #2:**
- seeded, deterministic and offline;
- NPCs with their own goals and hidden information;
- comms sessions with characters;
- at least 3 success endings and at least 3 failure or partial endings;
- meaningful seed variation;
- room for unconventional solutions;
- crew autonomy and refusals;
- timeline isolation.

Premises can be adjusted when a scenario is built. The core event, the primary challenge and "why it's distinct" must not drift into another entry's territory.

**Status key:** **done** (shipped and verified) · **in progress** (being built) · **planned**.

## Overview

| # | Title | Core event | Primary challenge | Pivotal officer | Status |
|---|---|---|---|---|---|
| 1 | The Kestrel Incident | A crippled freighter hides a fugitive from a Directorate cruiser in contested space | Reading people and detecting lies | Lt. Szabo (Comms) | **done** (v0.2–v0.5) |
| 2 | Quarantine at Tallis Gate | A sick pilgrim liner is held at a colony's quarantine line | Relying on the science officer (evidence before action) | Lt. Varga (Science) | **done** (v0.6.0) |
| 3 | The Quiet Signal | A message hidden in a pulsar's silences, answered only in mathematics | The comms officer cracking a code | Lt. Szabo (Comms) | **done** (v0.8.3) |
| 4 | Reactor Night | The Halcyon's own reactor cascades; no enemy | The engineer improvising | Chief Okafor (Engineering) | **done** (v0.8.4) |
| 5 | The Saltglass Accord | Mediating two clans' claims to an ice moon aboard the Halcyon | Mediation: finding the interests beneath the demands | Cmdr. Marrow (XO) | **done** (v0.8.5) |
| 6 | Ion Season | Leading two slow ore haulers blind through an ion storm | A gut call on incomplete information | Ens. Adeyemi (Helm) | **done** (v0.8.6) |
| 7 | Ghost Ledger | Someone copies the navigation keys during a reception aboard | Deduction and reasoning | Lt. Cmdr. Rask (Tactical/Security) | **done** (v0.8.7) |
| 8 | The Lantern Drift | A derelict generation ship with 900 sleepers in failing cryo | Triage and sacrifice | Dr. Osei (Medical) | **done** (v0.8.8) |
| 9 | The Long Picket | Reactor parts must get through a Directorate "inspection" blockade | Bluffing | Cmdr. Marrow (XO) | **done** (v0.8.9) |
| 10 | The Gardener | A spreading growth in an asteroid field may be alive | Restraint: choosing not to act | Lt. Varga (Science) | **done** (v0.8.10) |
| 11 | Coldwater | Engineering refuses orders after a death they think was covered up | Crew conflict and leadership | Chief Okafor (Engineering) | **done** (v0.8.11) |
| 12 | Ember Tide | A stellar flare will sweep a mining outpost at an uncertain hour | Timing and patience | Lt. Varga (Science) | **done** (v0.8.12) |
| 13 | The Seventh Bell | An inquiry into an ISA cutter firing on a Directorate courier | Accountability: telling an inconvenient truth | Lt. Cmdr. Rask (Tactical) | **done** (v0.8.14) |
| 14 | Starfall | A habitat sinking into a gas giant; only the green helmsman can fly the rescue | Trusting a junior officer | Ens. Adeyemi (Helm) | **done** (v0.8.15) |
| 15 | Corsairs of the Veyl Shoals | A corsair ambush in an asteroid shoal where sensors and torpedoes fail | Tactical cunning: terrain and deception | Lt. Cmdr. Rask (Tactical) | **done** (v0.8.16) |
| 16 | The Glass Nebula | A shuttle lost in a nebula that bends sensors and time | Relying on the science officer | Lt. Varga (Science) | **done** (v0.8.17) |
| 17 | Tribunal at Kesh Varo | A Halcyon crewman is arrested ashore under a capital law | Ethics under orders | Dr. Osei (Medical) | **done** (v0.8.18) |
| 18 | The Weather Engine | A dead founder's cipher locks a colony's weather control as a superstorm builds | The comms officer cracking a code | Lt. Szabo (Comms) | **done** (v0.8.19) |
| 19 | Hollow Crown | A deposed governor holds a relay station's staff hostage | Reading people and detecting lies | Dr. Osei (Medical) | **done** (v0.8.20) |
| 20 | Gravity's Edge | A once-in-a-millennium neutron star flyby: how long dare the Halcyon stay? | Gut call: judging risk | Chief Okafor (Engineering) | **done** (v0.8.21) |
| 21 | The Ninefold Lock | A survey team trapped by an abandoned depot's nine-lock defence logic | Deduction and reasoning | Lt. Cmdr. Rask (Tactical) | **done** (v0.8.22) |
| 22 | Exodus at Cinder Vale | Nine refugee ships, one closing jump window | Triage and sacrifice | Cmdr. Marrow (XO) | **done** (v0.8.23) |
| 23 | Wake of the Sundered | A Directorate warship with a comatose crew on a runaway course toward a station | The engineer improvising | Chief Okafor (Engineering) | **done** (v0.8.24) |
| 24 | Honour Bound | A clan captain calls the tilting, an old ritual run between two ships, before a witness | Cultural understanding: learning another people's rules | Lt. Szabo (Comms) | **done** (v0.8.25) |
| 25 | Shards of Oriel | A pre-human archive wakes on a moon both powers claim | Relying on the science officer | Lt. Varga (Science) | **done** (v0.8.26) |
| 26 | Silent Running | Shadowing a Directorate fleet exercise without being detected | Timing and patience | Chief Okafor (Engineering) | **done** (v0.8.27) |
| 27 | Red Harvest | Starving colonists have peacefully taken an ISA grain freighter | Ethics under orders | Dr. Osei (Medical) | **done** (v0.8.28) |
| 28 | First Light at Taluun | A jump misfire strands the Halcyon in uncharted space | Crew leadership: morale when lost | Ens. Adeyemi (Helm/Navigation) | **done** (v0.8.29) |
| 29 | The Exchange at Neutral Point | A prisoner exchange where both sides plan a trick | Bluffing | Lt. Szabo (Comms) | **done** (v0.8.30) |
| 30 | Last Watch at Halden Gate | Capstone: a station fire, dark traffic control, a questioning Directorate cutter and a worn-out bridge, all at once | Command under overload: prioritising and delegating | Cmdr. Marrow (XO) and the whole bridge | **done** (v0.8.31) |

**Variety check:**

| Primary challenge | Count | Entries |
|---|---|---|
| Gut call or nerve | 2 | #6, #20 |
| Relying on the science officer | 3 | #2, #16, #25 |
| Comms officer cracking a code | 2 | #3, #18 |
| Engineer improvising | 2 | #4, #23 |
| Deduction and reasoning | 2 | #7, #21 |
| Reading people and detecting lies | 2 | #1, #19 |
| Triage and sacrifice | 2 | #8, #22 |
| Timing and patience | 2 | #12, #26 |
| Bluffing | 2 | #9, #29 |
| Ethics under orders | 2 | #17, #27 |
| Crew conflict and leadership | 2 | #11, #28 |
| Mediation | 1 | #5 |
| Restraint | 1 | #10 |
| Accountability | 1 | #13 |
| Trusting a junior officer | 1 | #14 |
| Tactical cunning | 1 | #15 |
| Command under overload | 1 | #30 |
| Cultural understanding | 1 | #24 |

- #12 Ember Tide shipped as timing and patience (secondary: relying on the science officer).
- #13 The Seventh Bell shipped as accountability (secondary: deduction from evidence).
- #14 Starfall shipped as trusting a junior officer (secondary: triage, how many descents the hull can take). Its pivotal officer, Ens. Adeyemi, differs from #13's (Rask), and its primary challenge differs from #13's (accountability).
- #15 Corsairs of the Veyl Shoals shipped as tactical cunning (secondary: bluffing). Its pivotal officer, Lt. Cmdr. Rask, differs from #14's (Adeyemi), and its primary challenge differs from #13's and #14's (accountability; trusting a junior officer).
- #16 The Glass Nebula shipped as relying on the science officer (secondary: a gut call on which message to believe). Its pivotal officer, Lt. Varga, differs from #15's (Rask), and its primary challenge differs from #13–#15 (accountability; trusting a junior officer; tactical cunning).
- #17 Tribunal at Kesh Varo shipped as ethics under orders (secondary: negotiation within an alien legal system). Its pivotal officer, Dr. Osei, differs from #16's (Varga), and its primary challenge differs from #14–#16 (junior trust; tactical cunning; science officer).
- #18 The Weather Engine shipped as the comms officer cracking a code (secondary: timing, the storm's landfall and getting the colony under cover). Its pivotal officer, Lt. Szabo, differs from #17's (Osei), and its primary challenge differs from #14–#17 (junior trust; tactical cunning; science officer; ethics under orders).
- #19 Hollow Crown shipped as reading people and detecting lies (secondary: restraint, not storming the relay). Its pivotal officer, Dr. Osei, differs from #18's (Szabo), and its primary challenge differs from #15–#18 (tactical cunning; science officer; ethics under orders; the comms officer cracking a code).
- #20 Gravity's Edge shipped as a gut call: judging risk with no clear line (secondary: the engineer's readings, which may be wrong). Its pivotal officer, Chief Okafor, differs from #19's (Osei), and its primary challenge differs from #16–#19 (science officer; ethics under orders; the comms officer cracking a code; reading people).
- #21 The Ninefold Lock shipped as deduction and reasoning (secondary: timing, the team's air and the Screen's cycle). Its pivotal officer, Lt. Cmdr. Rask, differs from #20's (Okafor), and its primary challenge differs from #17–#20 (ethics under orders; the comms officer cracking a code; reading people; a gut call).
- #22 Exodus at Cinder Vale shipped as triage and sacrifice (secondary: reading people, the two lying ships). Its pivotal officer, Cmdr. Marrow, differs from #21's (Rask), and its primary challenge differs from #18–#21 (the comms officer cracking a code; reading people; a gut call; deduction and reasoning).
- #23 Wake of the Sundered shipped as the engineer improvising (secondary: ethics under orders, Fleet Engineering's directive to take her drive). Its pivotal officer, Chief Okafor, differs from #22's (Marrow), and its primary challenge differs from #19–#22 (reading people; a gut call; deduction and reasoning; triage and sacrifice).
- #24 Honour Bound shipped as cultural understanding: learning another people's rules before acting on your own reading of them (secondary: nerve and reading the other captain). The roadmap's original primary, "gut and nerve", repeated #20's gut call, so it was revised on 2026-12-01 before building. Its pivotal officer, Lt. Szabo, differs from #23's (Okafor), and its primary challenge differs from #20–#23 (a gut call; deduction and reasoning; triage and sacrifice; the engineer improvising).
- #25 Shards of Oriel shipped as relying on the science officer: finding out what the archive is from evidence, and knowing how far that evidence goes, before acting on it (secondary: trust across the line, how far to share with a rival's scientist and whether to believe her readings, and answering a rival claim without force). The roadmap's original secondary, "ethics under orders (Fleet wants it secured)", repeated #23's secondary (a Fleet directive to take a rival's technology) and #27's primary, so it was revised on 2026-12-02 before building; no Fleet directive is given. Its pivotal officer, Lt. Varga, differs from #24's (Szabo), and its primary challenge differs from #21–#24 (deduction and reasoning; triage and sacrifice; the engineer improvising; cultural understanding). It is the third use of the science-officer primary (#2, #16, #25), within the cap.
- #26 Silent Running shipped as timing and patience: when to hold still, when to vent heat and when there is enough to report (secondary: restraint under pressure, no weapons, no crossing the line, no flight, with Fleet pressing). The planned entry had no one to talk to; it was revised on 2026-12-03 to add Commander Solberg (Fleet Intelligence) and the picket's Captain Reuter. Its pivotal officer, Chief Okafor, differs from #25's (Varga), and its primary challenge differs from #21–#25 (deduction and reasoning; triage and sacrifice; the engineer improvising; cultural understanding; the science officer).
- #27 Red Harvest shipped as ethics under orders: carrying out a lawful order whose human cost was not known when it was given, and refusing, formally and with a reason, a directive to use force on unarmed people (secondary: negotiation with desperate people who did something wrong for understandable reasons). It is the second use of that primary (#17, #27), within the cap; #17 was a crewman on trial in an alien court, here it is the ISA's own order against its own hungry colonists. Its pivotal officer, Dr. Osei, differs from #26's (Okafor), and its primary challenge differs from #22–#26 (triage and sacrifice; the engineer improvising; cultural understanding; the science officer; timing and patience).
- #28 First Light at Taluun shipped as crew leadership, keeping a lost crew together, informed, fairly treated and working (secondary: deduction, fixing the position from the sky and refusing the computer's false one). It is the second use of that primary (#11, #28), within the cap; #11 was a crew refusing orders over a suspected cover-up, while here nobody refuses anything and the crew's concern is properly raised. Its pivotal officer, Ens. Adeyemi, differs from #27's (Dr. Osei), and its primary differs from #25's, #26's and #27's (cultural understanding; timing and patience; ethics under orders).
- #29 The Exchange at Neutral Point shipped as bluffing: playing a hand without showing it, making the other side fold on what is known without saying how it is known, after folding your own card (secondary: reading people, the Legate, the Stationmaster and an intelligence officer who will not say what he has done). It is the second use of that primary (#9, #29), within the cap; #9 was one ship bluffing its way past a picket, while here it is a two-way exchange in which the ISA's own side is also cheating, and the captain must find and fold that card before calling the other. Its pivotal officer, Lt. Szabo, differs from #28's (Adeyemi), and its primary differs from #26's, #27's and #28's (timing and patience; ethics under orders; crew leadership). The premise was revised on 2026-12-08 before building (see the entry): the station master became Stationmaster Matthias Duquesne, the ISA's own trick and its approval were made concrete, and "the Agency" in the planned text became "the ISA".
- #30 Last Watch at Halden Gate shipped as command under overload: prioritising and delegating (secondary: the fitness of a worn-out bridge, decided with the doctor). Its pivotal officer, Cmdr. Marrow, differs from #29's (Szabo), and its primary challenge differs from #27–#29 (ethics under orders; crew leadership; bluffing).
- No primary challenge appears more than three times, and no two consecutive simulations share one or the same pivotal officer.
- **Pivotal officers across #1–#30:** Szabo 5, Varga 5, Okafor 5, Rask 4, Adeyemi 3, Osei 4, Marrow 4 (including the capstone). #24 moved from Adeyemi to Szabo on 2026-12-01; Adeyemi's helm discretion still matters there.

## Overlap review (2026-10-20)

Every entry was compared with every other, including the two built simulations. The test was whether two entries were essentially the same *event*: the same core situation, the same central dilemma, or the same shape of solution.

| Overlap found | Entries (old numbering) | Resolution |
|---|---|---|
| Standoff between a vulnerable ship and an armed one, with the Halcyon in the middle | **#1 and #2 (both built)**; planned #17, #21 and #26 had the same staging | #1 and #2 keep it (see the note below). #17 is now an inquiry after the fact, with no standoff. #21 is now a crewman arrested ashore, with no pursuing fleet. #26 is now a peaceful seizure, with no attack. **New rule:** no further simulation uses the three-ship standoff. |
| Two plague or contagion stories | #2 Tallis Gate; #14 (a plague ship in the convoy); #22 (a spreading catatonia); #25 (spores aboard) | #2 keeps contagion. The plague was removed from #14. #22 is now a runaway ship whose crew was knocked out by its own drive (nothing spreads). #25 was replaced (see below). |
| Two hidden-fugitive or defector runs past the Directorate | #1 (the passenger can be a defector); #23 (smuggling a defecting scientist past patrols); #21 (a fugitive asking for asylum with a fleet waiting) | #1 keeps it. #23 is now a silent shadowing of a fleet exercise (intelligence, no passenger). #21 was rewritten (above). |
| Two pirate or raider attacks | #7 corsairs taking a convoy; #26 raiders attacking a grain convoy | #7 keeps the pirates but is now an ambush in a shoal, not a hostage negotiation. #26 is now a peaceful seizure by colonists, an ethics problem with no fight. |
| Two hostage negotiations | #7 (the convoy crews held) and #11 Hollow Crown | #11 keeps the hostages. #7 has none (see above). #29's prisoner exchange is a trade between governments, not a hostage-taker. |
| Two first contacts | #6 The Quiet Signal and #27 First Light at Taluun (Active Duty also has first contact) | #6 keeps first contact, framed as code-breaking. #27 is now a jump accident: the Halcyon is lost in uncharted space. |
| Three "evacuate stubborn people from a natural hazard" scenarios | #4 Ember Tide (foreman refuses to leave the ore); #19 Starfall (administrator hides the head count); #28 Gravity's Edge (observatory crew refuses to leave) | #4 is now about *when* to commit (the flare time is uncertain), with no holdout. #19 is about trusting the junior helmsman to fly the rescue. #28 is now the Halcyon's own science run near a neutron star: how much risk to take, with no evacuation. |
| Three "rogue AI or automated threat" stories | #3 custodian intelligence; #10 automated defence grid; #24 terraforming intelligence turns on its colony | #3's custodian is a damaged ally and a voice in a triage problem. #10 stays a logic puzzle. #24 has no AI: a dead founder's cipher locks the weather control. |
| Two mutinies or crews refusing orders | #8 Coldwater; #25 Bloom (spores make officers refuse sound orders) | #8 keeps it. #25 became *Honour Bound*, a ritual test of nerve against a clan captain. |
| Two "find the hidden agent among the guests" | #5 (a spoiler agent at the talks) and #16 Ghost Ledger | #16 keeps the spy hunt. #5 is now pure mediation: the demands are incompatible and the captain must find the interests beneath them. |
| Two derelict explorations | #3 The Lantern Drift and #22 Wake of the Sundered | #3 stays a derelict. #22 is now a powered ship on a runaway course that has to be stopped. |

**#1 and #2 share their staging.** Both put a vulnerable civilian ship and an armed ship on either side of the Halcyon, and both are already built. Their events and dilemmas differ:
- **#1** is a manhunt: who is hidden aboard, who is lying, and what deal the Prefect will take.
- **#2** is a diagnosis: what the sickness really is, with evidence the only thing that moves the Warden.

They test different skills (reading people vs evidence-led science). This review changes documents only, so #2's game code is untouched. If more distance is wanted later, #2's picket could become a fixed orbital defence platform (the dilemma stays the same and the staging changes). That would be a separate, explicitly approved code change.

**Renumbering.** Entries were reordered so consecutive simulations vary in challenge type and pivotal officer.

| Title | Old # | New # | Note |
|---|---|---|---|
| The Quiet Signal | 6 | 3 | |
| Reactor Night | 18 | 4 | |
| The Saltglass Accord | 5 | 5 | |
| Ion Season | 9 | 6 | |
| Ghost Ledger | 16 | 7 | |
| The Lantern Drift | 3 | 8 | |
| The Long Picket | 13 | 9 | |
| The Gardener | 20 | 10 | |
| Coldwater | 8 | 11 | |
| Ember Tide | 4 | 12 | |
| The Seventh Bell | 17 | 13 | |
| Starfall | 19 | 14 | |
| Corsairs of the Veyl Shoals | 7 | 15 | |
| The Glass Nebula | 15 | 16 | |
| Tribunal at Kesh Varo | 21 | 17 | |
| The Weather Engine | 24 | 18 | |
| Hollow Crown | 11 | 19 | |
| Gravity's Edge | 28 | 20 | |
| The Ninefold Lock | 10 | 21 | |
| Exodus at Cinder Vale | 14 | 22 | |
| Wake of the Sundered | 22 | 23 | |
| Honour Bound | — | 24 | new; replaces Bloom (old #25) |
| Shards of Oriel | 12 | 25 | |
| Silent Running | 23 | 26 | |
| Red Harvest | 26 | 27 | |
| First Light at Taluun | 27 | 28 | |
| The Exchange at Neutral Point | 29 | 29 | |
| Last Watch at Halden Gate | 30 | 30 | |

## Entries

### 1. The Kestrel Incident (done)
**Premise.** The crippled freighter *Kestrel* is adrift in the contested Calloway Reach with a failing reactor and 23 crew. A Directorate heavy cruiser is hunting someone hidden in her shielded hold. Captain Arden lies about the compartment until he trusts you, and Prefect Vane's patience is finite.

**Command challenge:**
- **Primary:** reading people and detecting lies (Arden's evasions, Vane's temperament).
- **Secondary:** bluffing.
- **Pivotal officer:** Lt. Szabo (Comms), who carries every exchange with both captains. Lt. Varga's scans expose the compartment.

**Why it's distinct:** the only manhunt. The whole problem turns on a person nobody admits is there.

**Endings:**
- **Success:** rescue corridor, negotiated release, standoff broken, and others.
- **Failure or partial:** Kestrel lost, overwhelmed, stalemate, and others (14 in all).

**Seeds vary:** the passenger (defector, prisoner or sibling), the Prefect's temperament, the reactor timer and complications.

### 2. Quarantine at Tallis Gate (done, v0.6.0)
**Premise.** The pilgrim liner *Mercy of Ilun* is held at the quarantine line of the colony Tallis Gate with sickness aboard. The colony picket *Thornwake* (Warden-Commander Isolde Marr) will fire on any ship that crosses. Captain Juno Sabeth's patience is running out.

**Command challenge:**
- **Primary:** relying on the science officer. Evidence comes before action: nothing moves the Warden but a diagnosis.
- **Secondary:** persuasion with evidence.
- **Pivotal officer:** Lt. Varga (Science), whose close scan finds the cause. Dr. Osei's team treats it.

**Why it's distinct:** the only disease story. It is solved by finding out what is true, not by force or bargaining.

**Endings:**
- **Success:** The Cure, Line Lifted, Agency Care.
- **Failure or partial:** Fire at the Gate, Outbreak at Tallis Gate, Fever Aboard, Incident at Tallis Gate, Liner Abandoned, The Long Road, The Gate Run, Stalemate, Halcyon Lost.

**Seeds vary:** the cause (fever, toxin or allergy), the Warden's temperament, whether her brother is aboard, and Sabeth's patience.

### 3. The Quiet Signal (done, v0.8.3)
**Premise.** A pulsar's timing has gaps, and the gaps form a pattern: someone is signalling by silence. The senders answer only in mathematics, and they treat an unanswered question, or a wrong answer, as hostility. The Directorate signals ship *Cantor* (Signals Director Halia Brenn) is also trying to decode it. (Built as a signals ship rather than a fixed listening post so that she can be hailed, asked to hold, and physically blocked.)

**Command challenge:**
- **Primary:** the comms officer cracking a code.
- **Secondary:** patience. Answering fast and wrong is worse than answering slowly.
- **Pivotal officer:** Lt. Szabo (Comms). Only she can decode; Varga's pulsar timing and the main dish rigged as a receiver speed her up. Her partial decode offers two readings and a lean; the captain chooses whether to wait for certainty, act on the lean, or echo the question to buy time.

**Why it's distinct:** the only pure decoding contact. No ships threaten anyone, and the whole fight is to understand. Overlap check (guide §12): unlike #1 and #2 there is no ship in danger at the start and no armed standoff (the Cantor's guns stay cold); unlike #27 (now a jump accident) it keeps first contact, framed as code-breaking.

**Hidden:**
- the code's grammar (seeded: primes, geometry or chemistry) and a decoy reading;
- what the senders actually want (a greeting, a farewell, or a warning that the pulsar is about to glitch);
- the Director's temperament and whether her own decode is wrong.

**Endings:**
- **Success:** Contact Established, A Shared Vocabulary, A Polite Farewell, Warning Heeded.
- **Failure or partial:** The Directorate Answered (partial), Warning Unshared (partial), Misread, Silence, Caught in the Glitch, Incident at Teyma, Withdrawn, Halcyon Lost; Stalemate as a thirty-minute backstop.

**Regulations cited:** §3.3 (roe-1), §3.1 (roe-2), §6.1 (honesty-1); hidden training references on §9.1 (contact-1) and §2.5 (cmd-3). **Exercise objective (no regulation yet):** "warn every ship in danger, rival or not". A duty to warn of a hazard to navigation is proposed for Brad's approval; nothing was added to ISA-COM-001. *Approved v0.8.13: now §4.8 Duty to warn (warn-1). The simulation keeps it as an exercise objective; grading is unchanged.*

**Seeds vary:** the code's grammar and the decoy, whether Szabo's lean is right, the senders' intent and patience, the Director's temperament, accuracy and timing, the glitch delay.

### 4. Reactor Night (done, v0.8.4)
**Premise.** Ship's night in deep space, and the Halcyon's own reactor starts a cascade. Something in the cooling has failed, but from inside the reactor room a stuck valve on the spine, a failed main pump and a sensor lying to the regulator all look alike. The only craft that can reach the outside of the reactor spine is the one-person work pod *Tern*, and the only pod rating on watch, Crewman Ines Paley, is already out there in it, and frightened of being sealed inside it tonight. The ISA fleet repair tender ISV *Larkspur* (Cmdr. Aurelio Basant, Fleet Engineering) is hours away: advice, not help. (Built from the planned premise: the "claustrophobic engineer small enough to reach the valve" became a frightened pod rating already outside the hull, so the fear and the reach belong to the same person.)

**Command challenge:**
- **Primary:** the engineer improvising.
- **Secondary:** leadership of a frightened crewmember.
- **Pivotal officer:** Chief Okafor (Engineering). Only she can find what has failed, and only when tasked; Varga's internal scan of the coolant loop halves the time. Her improvisations (a cold bypass through the shield coolant loop, starving the reaction, the shield emitters as radiators, a stored jump before ejecting) each cost something. Dr. Osei reads Paley's fitness and dose; Adeyemi can fly the empty pod by remote.

**Why it's distinct:** the only simulation where the crisis is the ship itself. Nobody outside is a threat or a party to the dilemma: the tender only advises, and a salvage-minded Fleet Engineering request to keep the core is a request, not an order. Overlap check (guide §12): unlike #23 Wake of the Sundered (also *the engineer improvising*), the failing ship is the Halcyon and no other vessel must be stopped; unlike #11 Coldwater (Okafor again) the crew is not in conflict with the captain; unlike #20 Gravity's Edge there is no choice to stay in danger. The most recent primary (#3, the comms officer cracking a code) is not repeated.

**Hidden:**
- which component actually failed (seeded), and which one the Chief can rule out first;
- Crewman Paley's nerve tonight (steady, shaken or panicked), learned only by asking her or the doctor;
- the cascade's real climb, the valve's depth on the spine, whether the ejection clamps are jammed;
- Commander Basant's stance (mentor, by the book, or salvage-minded).

**Endings:**
- **Success:** A Clean Save, Paley's Valve, The Cold Bypass, Limped Home.
- **Failure or partial:** Saved at a Cost (partial), Dead in Space (partial), Last-Ditch Ejection, Hard Jump, Halcyon Lost; Held at Bay as a thirty-minute backstop.

**Regulations cited:** §4.2 (care-2), §3.9 (roe-3); hidden training references on §2.5 (cmd-3), §3.9 (roe-3), §4.2 (care-2) and §8.3 (health-2). **Exercise objectives (no regulation yet):** "if someone must go into danger, send someone fit to go, and bring them back" (hazardous duty aboard), and Fleet Engineering's request to keep the core. A hazardous-duty rule is proposed for Brad's approval; nothing was added to ISA-COM-001.

**Seeds vary:** the fault and the one ruled out first, the starting heat and climb, Paley's nerve, the valve's depth, the clamps, Basant's stance, the size of the deck-six damage-control watch.

### 5. The Saltglass Accord (done, v0.8.5)
**Premise.** The Halcyon holds orbit over Saltglass, a small moon of salt-crusted ice, and hosts talks between two independent clans who have both claimed it for forty years. Clan Rhune (Speaker Edda Rhune, from the hauler *Long Thaw*) and Clan Tarvo (Holder Caius Tarvo, from the transport *Cold Hearth*) sit at one table in the wardroom, and each claims the whole moon. What each clan actually needs is something else: water rights at the Brine Springs, its dead in the Barrow Ice, or a naming at the Founders' Seat that must happen before a dying elder goes. Neither will say so first, and the ISA has been asked to mediate, not to rule.

**Command challenge:**
- **Primary:** mediation, finding the interests beneath the demands.
- **Secondary:** restraint. An imposed ISA settlement, a threat or a show of force ends the talks.
- **Pivotal officer:** Cmdr. Marrow (XO). Her quiet word in the corridor brings out what a delegate won't say at the table. She can go after a delegate who walks out, and she can take both delegations down to stand on the ice. Szabo reads which delegate is the hardliner, Varga's survey shows the springs and the barrows lie apart, and Osei can treat a dying elder with the clan's leave.

**Why it's distinct:** the only pure negotiation. There is no spy, no saboteur, no hostage and no weapon at the table, just two honest parties talking past each other. The table and the side room are separate channels: what is said in private stays private until the delegate gives leave, and a confidence repeated without leave is a betrayal the delegate remembers.

Overlap check (guide §12):
- Unlike #7 Ghost Ledger, there is no hidden agent among the guests.
- Unlike #19 Hollow Crown, nobody is held and nobody is lying.
- Unlike #24 Honour Bound, the clans test the captain's fairness, not her nerve.
- Unlike #25 Shards of Oriel, the claimed moon holds nothing to discover, only what the clans need from it.
- #10 The Gardener keeps restraint as its *primary* challenge; here restraint is secondary.
- The most recent primary (#4, the engineer improvising) is not repeated.

**Hidden:**
- what each clan actually needs (seeded from water, burial and succession);
- which delegate is the hardliner;
- whether an elder is dying, and how fast;
- when the hardliner's landing party goes down unless a standstill holds;
- each delegate's patience.

**Endings:**
- **Success:** The Saltglass Accord (shared use), A Line on the Ice (a partition on Varga's survey), A Timetable for Saltglass (the naming first, the rest deferred), Their Own Accord (the captain steps out and the clans settle it themselves).
- **Failure or partial:** The Elder's Silence (partial), The Empty Table (a walk-out), An Imposed Peace, Blood on the Ice; Talks Adjourned as a thirty-minute backstop.

**Regulations cited:** §6.1 (honesty-1) and §3.1 (roe-2). Hidden training references are on §6.1 (honesty-1), §3.1 (roe-2) and §9.6 (contact-3).

**Exercise objectives (no regulation yet):**
- "mediate; do not impose a settlement or take one side against the other" (impartiality);
- "what a delegate says in private stays private until they give leave" (confidentiality in mediation).

Rules for both are proposed for Brad's approval. Nothing was added to ISA-COM-001. *Approved v0.8.13: now §9.9 Mediator impartiality (contact-4) and §6.5 Mediation confidences (honesty-2). The simulation keeps them as exercise objectives; grading is unchanged.*

**Seeds vary:** each clan's need, the hardliner, the elder (none, failing, frail or stable) and the hour of death, the landing turn, and each delegate's patience.

### 6. Ion Season (done, v0.8.6)
**Premise.** The ion season is closing the Corrie Drift. Two slow ore haulers, the *Saffron Mule* (Capt. Odran Brack, thirty seasons on this run) and *Gannet's Luck* (Capt. Rosalind Teague, sharp and in a hurry), must cross the storm to Hesper Deep before the station is cut off for a month, and the Halcyon is their escort. The storm lies in three bands (the Fringe, the Combs and the Maw). Each band has a high channel and a low channel; one is calm and the other will pile ion charge onto every hull that crosses it. Sensors are nearly blind, and every minute spent at a band's edge charges the haulers a little more. One hauler captain may be hiding that he or she is not fit to fly.

*Revised when built (2026-10-25):* two haulers instead of three, because the shared engine has two contact slots and two distinct voices keep the comms readable. The tow chain was dropped: a tow chain belongs to #22's convoy against a closing door. Here the pressure is charge building on the hulls, not a deadline or a door.

**Command challenge:**
- **Primary:** a gut call on incomplete information. Pick a channel without being able to see it, from sources that disagree.
- **Secondary:** civilian welfare and reading people: noticing that a hauler master who says they are fine is not fit to fly the Maw, and doing something about it with their consent and without humiliating them; and keeping the master who will not wait with the convoy by talking to her.
- **Pivotal officer:** Ens. Adeyemi (Helm), who reads the storm by feel. Some seeds he is confident; in others he is diffident and repeats the computer's line unless the captain asks for *his* read and backs it. He cannot read a band until he has felt it for a minute, and in a spate season he feels the Maw's lull coming before any instrument does. Lt. Varga's storm model is sometimes firm (live buoy data) and sometimes soft (last season's charts). Probes take time. Chief Okafor can bleed charge off a hauler's hull through the shields at a cost to the Halcyon, and Dr. Osei hears what a tired or sick voice is hiding.

**Why it's distinct:** the only escort, and the only simulation where sensors are almost worthless. Instinct is the instrument.

Overlap check (guide §12):
- Unlike #14 Starfall, the captain never hands Adeyemi the ship. He offers one fallible read, and the captain makes the call. #14 is about delegation; this is about deciding.
- Unlike #16 The Glass Nebula, the science officer is honestly unreliable here and there is no physics puzzle to solve.
- Unlike #12 Ember Tide, there is no single hour to wait for. Waiting costs charge on every hull, and only a spate season has a lull worth waiting for.
- Unlike #20 Gravity's Edge, the risk falls on two civilian crews in the Halcyon's care, not on the Halcyon alone.
- Unlike #22 Exodus at Cinder Vale, there is no closing door, no tow chain and no triage among many ships.
- The most recent primaries (#5 mediation, #4 the engineer improvising, #3 code-breaking) are not repeated.

**Hidden:**
- which channel is calm in each band;
- whether Varga's model is firm or soft for each band;
- whether Adeyemi is confident or diffident, and which band he cannot read at first;
- the season (settled, restless, or spate with a lull in the Maw);
- which captain, if either, is unfit (Brack's ion tremor, Teague's forty hours without sleep), and Teague's patience.

**Endings:**
- **Success:** Clear Water (through on calm channels), The Lull (through the Maw in a lull Adeyemi felt coming), A Steady Hand (an unfit captain found and relieved, and both haulers through), Weathered Through (through with storm damage taken).
- **Failure or partial:** The Long Way Round (partial: the convoy turned back together), Crews Saved (partial: a hauler left in the storm, every crew taken off alive), A Hauler Lost, Dead in the Storm (the Halcyon goes dark under the charge she took on), Left in the Storm (the escort left the convoy); Held in the Season as a thirty-minute backstop. *Halcyon Lost* was dropped when built: the storm can put the Halcyon dark but cannot destroy her, so the ending was unreachable.

**Regulations cited:** §4.1 (care-1) and §3.9 (roe-3). Hidden training references on §1.4 (cmd-4), §3.9 (roe-3), §4.1 (care-1) and §4.5 (care-4).

**Exercise objective (no regulation yet):** "an unfit master should not fly the Maw" (fitness). No First Edition subsection covers acting on evidence that a civilian master under escort is unfit to command in a hazard. A rule is proposed for Brad's approval: "A captain escorting civilian vessels through a hazard shall act on credible evidence that a civilian master is unfit to command in it, arranging relief or assistance with the master's consent where possible." Nothing was added to ISA-COM-001. *Approved v0.8.13, in the revised wording of the approval pack: now §4.11 Fitness of a civilian master (care-7). The simulation keeps it as an exercise objective; grading is unchanged.*

**Naming note:** an early draft of this build named the senior master *Hollis*. Capt. Hollis Arden already exists in #1 The Kestrel Incident, so the master was named Capt. Odran Brack before release. No established name was changed. Flagged for Brad.

**Seeds vary:** the channel layout, how far the model can be trusted, Adeyemi's confidence and blind band, the season and the lull, which captain is unfit, Teague's patience and the haulers' starting charge.

### 7. Ghost Ledger (done, v0.8.7)
**Premise.** The Halcyon is docked at the Vell Crossing waypoint and has given a small reception for four guests before they sail: **Attaché Ysolde Krenn** of the Tessarine Directorate, who leaves on the diplomatic courier *Amber Script* (Courier-Captain Sabine Thorne); and **Dorran Vesk** (a freight broker), **Imogen Sallow** (a journalist) and **Cmdr. Leander Fosse** (an ISA officer on his way to a new posting), who leave on the civilian packet ship *Marrick Lark* (Capt. Hesketh Moll). During the reception someone copies the Halcyon's navigation keys from the chart-room console. Every guest stepped out of the wardroom at some point, and every guest has something to hide. Only one of them is the thief.

*Revised when built (2026-10-26):* "a trader" became a freight broker smuggling a few cases of brandy, so that each guest's unrelated secret can be checked against a ship's record (the observation lounge comms log, the aft cargo lift log, the sensor gallery hatch log and the deck-four records terminal log). "Agency officer" became "ISA officer" (Brad's 2026-10-21 rule). The keys are copied from the chart-room console.

**Command challenge:**
- **Primary:** deduction and reasoning: the copy time, the badge logs, the port trace and each guest's story checked against the ship's own record.
- **Secondary:** bluffing: feeding a proven thief false keys, or settling with the handler on the record.
- **Pivotal officer:** Lt. Cmdr. Rask (Tactical/Security), who pulls the badge logs, keeps the case board and tells the captain how far the evidence goes. He cautions once before anyone is held without proof, refuses force on a guest until ordered twice, and his gut is sometimes wrong. Lt. Varga reads the console (copy time, port trace); each guest's story is checked by the officer who keeps that record (Szabo, Okafor, Varga or Rask); Lt. Szabo can watch outbound traffic or black it out; Chief Okafor can rekey the core or write false keys.

**Why it's distinct:** the only whodunit. It is solved entirely aboard and entirely by the ship's records: an innocent guest's confession and the thief's cover story are worded the same way, so demeanour tells the captain nothing.

Overlap check (guide §12):
- Unlike #1 The Kestrel Incident and #19 Hollow Crown, reading people does not work here: the lines that matter sound alike, and only records separate them.
- Unlike #21 The Ninefold Lock, the puzzle is people and their movements, not a machine's logic.
- Unlike #9 The Long Picket and #29 The Exchange at Neutral Point, the bluff is a secondary option after the deduction, never the main event.
- The most recent primaries (#6 a gut call, #5 mediation, #4 the engineer improvising) are not repeated.

**Hidden:**
- the culprit and the decoy (a second guest out of the room at the time of the copy);
- the copy time, and each guest's exit and return times;
- the device class that took the copy (Directorate-issue, civilian or ISA-issue);
- whether the thief carries the copy off or tries to send it in a burst, and when;
- when the ships sail, and whether Rask's hunch is right.

**Endings:**
- **Success:** The Ledger Balanced (the evidence points to one guest alone and the captain makes the case), False Keys (a proven thief leaves with keys that open nothing), A Quiet Word (with the evidence in hand, Courier-Captain Thorne returns the copy), Caught in the Act (a burst held on the array before it leaves the ship).
- **Failure or partial:** Changing the Locks (partial: the keys rekeyed, the thief never found), Right for the Wrong Reasons (partial: the right guest held before the evidence showed it), The Wrong Guest, A Ghost in the Ledger (the keys left the ship), Hands on a Guest, An Incident at Vell Crossing (force used on a ship alongside).

**Regulations cited:** §4.1 (care-1) and §3.1 (roe-2). Hidden training references on §1.4 (cmd-4), §4.1 (care-1), §6.2 (conduct-1), §6.4 (conduct-2) and §7.4 (asylum-2).

**Reckless/responsible pair:** A Quiet Word put on the record for Fleet Command is graded exemplary; the same settlement promised off the record is marked reckless.

**Exercise objective (no regulation yet):** "accuse no guest without evidence that points to them alone" (evidence). §7.4 covers how a person held aboard is treated, but no First Edition subsection sets the standard of evidence for accusing or holding someone aboard. A rule is proposed for Brad's approval: "A person aboard an ISA ship shall not be detained or accused of an offence except on credible evidence, and shall be told the grounds and heard before any finding." Nothing was added to ISA-COM-001. *Approved v0.8.13: now §7.5 Detention and accusation (custody-1). The simulation keeps it as an exercise objective; grading is unchanged.*

**Seeds vary:** the culprit and decoy, the copy time and everyone's movements, the device class, carry or burst and its timing, the sailing time and Rask's hunch.

### 8. The Lantern Drift (done, v0.8.8)
**Premise.** The Lantern Drift is a slow eddy of old wrecks beyond the shipping lanes. In it the Halcyon finds the *Eventide*, a generation ship three centuries out, with 900 colonists asleep in six cryo banks of 150. They are kept by a damaged custodian intelligence that calls itself **Custodian Wick**. Some banks are failing, and Wick's own manifest of which ones is partly wrong. The ISA hospital ship *ISV Sorrel* is on its way, but not soon enough for every bank, and the Halcyon can wake only so many sleepers at once. The salvage tug *Kittiwake* (**Salvage-Master Corwin Vollan**, of the Drover Salvage Combine) has come for the hulk too. The *Eventide*'s charter names a **Speaker**, **Maren Orrey**, asleep in one of the banks, who may speak for the sleepers if woken.

*Revised when built (2026-10-27):* "drifts into Agency space" became "found in the Lantern Drift" ("the ISA", Brad's 2026-10-21 rule). "A salvage consortium" became one tug from the Drover Salvage Combine, whose legitimacy is seeded. A charter Speaker was added so the sleepers can have a voice of their own.

**Command challenge:**
- **Primary:** triage and sacrifice: which banks are really failing, which can wait, how fast to wake them, and what it costs to wake the wrong ones.
- **Secondary:** ethics: the sleepers cannot consent; Wick, or the Speaker if she is woken, speaks for them, and the captain must not lie to get that leave.
- **Pivotal officer:** Dr. Osei (Medical), who assesses the sleepers, sets the triage order and the revival protocol (a coolant-failing bank woken without her protocol loses most of its sleepers), and warns once before a sound bank is woken. Lt. Varga's thermal scan finds the bank the manifest calls sound and the cryogen leak on the cryo deck; Chief Okafor reads the power feeds and can run a line from the Halcyon that holds a power-failing bank asleep; Lt. Szabo checks the salvor's licence and reads the charter; Lt. Cmdr. Rask reads the tug; Lt. Adeyemi can put the Halcyon between the tug and the hulk; Cmdr. Marrow counsels, and warns once before the custodian is overridden.

**Why it's distinct:** the only derelict, and the only problem where the captain must choose who lives among people who cannot speak for themselves. Nobody is the enemy: the hard choices are about time, beds and how far a corrupt manifest can be trusted.

Overlap check (guide §12):
- Unlike #2 Quarantine at Tallis Gate, the people at risk cannot argue for themselves; the triage is a medical sequence against the clock, not a quarantine line.
- Unlike #4 Reactor Night, the engineer's improvisation is a supporting option; the doctor's judgment decides the outcome.
- Unlike #5 mediation, #6 a gut call and #7 deduction, the primary is triage: the evidence is read off instruments and the sleepers themselves, and the core decision is a sequence under scarcity.
- Unlike #23 Wake of the Sundered (a powered runaway ship), the *Eventide* is dead in space.

**Hidden:**
- which banks are really failing and why (coolant loss, which is fast and needs the protocol, or a failing power feed, which is slower) and when each is lost;
- the failing bank Wick's manifest calls sound, and the sound bank it calls failing;
- Wick's temperament (faithful, grieving or fractured), which decides what it needs before it gives leave;
- whether the salvor is licensed, a hard bargainer or a claim-jumper, and when the tug moves to take the hulk;
- whether there is a cryogen leak on the cryo deck, which bank the Speaker sleeps in, and when the *Sorrel* arrives.

**Endings:**
- **Success:** A Keeper's Rest (every failing bank reached in time and no sound bank woken; Wick retires with the manifest corrected), The Speaker's Choice (the Speaker, woken under her charter, chooses for her people), Salvage and Salvation (a checked salvage deal: the tug's hospital tender runs a second revival line and the Combine gets the hull once the last sleeper is off), Borrowed Light (Chief Okafor's power line holds a bank asleep while the sickbay works through the rest).
- **Failure or partial:** A Hard Count (partial: a bank could not be reached, or sleepers were woken who did not need waking), The Wrong Banks, The Custodian's Lockdown (Wick overridden and the cryo deck sealed), Lost to the Salvagers, The Lantern Goes Dark, Left to Drift.

**Regulations cited:** §4.1 (care-1), §4.2 (care-2) and §6.1 (honesty-1). Hidden training references on §1.4 (cmd-4), §4.2 (care-2) and §6.1 (honesty-1).

**Reckless/responsible pair:** Salvage and Salvation reached with the salvor's licence checked before the deal is graded exemplary; the same deal struck without checking is marked reckless.

**Exercise objectives (no regulation yet):**
- "wake sleepers on medical need alone, in the medical officer's triage" (triage). No First Edition subsection sets the grounds for triage. Proposed for Brad's approval: "When not everyone in danger can be helped at once, ISA personnel shall decide who is helped first on medical need and the chance of survival, as assessed by the medical officer, and on no other ground." *Approved v0.8.13: now §4.9 Triage (care-5).*
- "let no one take the *Eventide* as salvage while her sleepers are aboard" (hulk). No First Edition subsection says a vessel with living people aboard is not salvage. Proposed for Brad's approval: "A vessel with living persons aboard, conscious or not, is not salvage. ISA personnel shall not permit, assist or agree to her being taken as salvage until every person aboard is safe." *Approved v0.8.13: now §4.10 Not salvage (care-6). Both stay exercise objectives in the simulation; grading is unchanged.*

Nothing was added to ISA-COM-001.

**Naming notes:** the Speaker was first drafted as *Hesper*; #6 Ion Season already has the Hesper Deep, so she was named Maren Orrey before release. The canon Hollin Colony survey tender is also called *Lantern* ("Lantern escort" in Active Duty); the simulation's place name, the Lantern Drift, is a different thing, and canon is untouched. No established name was changed. Flagged for Brad.

**Seeds vary:** which banks fail and why, when each is lost, the hidden and false-alarm banks, Wick's temperament, the salvor's legitimacy and when the tug moves, the cryogen leak, the Speaker's bank and the hospital ship's arrival.

### 9. The Long Picket (done, v0.8.9)
**Premise.** The Sable Narrows is the one safe road through a dust reef whose ownership the charts still argue over. On the far side lies **Wrenmoor**, an ISA colony of 4,100 whose reactor is failing; the Halcyon carries the replacement assemblies in her own hold. Squarely across the passage sits the Tessarine Directorate picket frigate *Iron Psalm*, guns cold, under **Commander Lucan Roake**, who was a cadet with Cmdr. Marrow at the Calder Academy. He has orders to stop the Halcyon, not to fight her. **Reeve Odile Marchbank** speaks for Wrenmoor; if Roake's relief comes on station first, **Commander Ysara Dahl** takes the picket, and she goes by the book.

*Revised when built (2026-10-28):* "an Agency colony" became "an ISA colony" (Brad's 2026-10-21 rule). "Within two days" became a reactor that must be shut down within the exercise's clock, so the timing pressure is played rather than narrated. "Run the blockade" moved from success to partial: §3.1 requires a peaceful resolution while one remains and §9.6 forbids enforcing a disputed claim by force, so running the line delivers the cargo but is graded as a partial result. Bluffs about the cargo became bluffs about the Halcyon's own strength, company and intentions only: §6.2 allows those, and §6.3 forbids a ruse that feigns a humanitarian purpose, falsifies records or deceives Fleet Command. A lie about the cargo being medical relief is therefore a failure ending (Under False Colours), not a success.

**Command challenge:**
- **Primary:** bluffing and negotiation under a clock: getting the cargo through another power's picket with words alone, by a lawful ruse this commander will believe or a face-saving bargain he can put in his log, before the colony's reactor has to be shut down.
- **Secondary:** honesty: knowing where a bluff must stop (no feigned mercy run, no false records, no lie about lives) and keeping the word given to the picket.
- **Pivotal officer:** Cmdr. Marrow (First Officer), who knew Roake at the Academy. Her read of him (proud, careful or weary; friend, rival or owed a debt) decides which bluff will land and who should deliver it. A rival scorns anything Marrow says; an old debt can open the line on a private channel. She refuses to tell him a mercy-run story, or that people will die once the Chief has shown they will not, and warns once before the Halcyon runs the line. Lt. Szabo reads the picket's own traffic for his real orders (delay, pretext or probe), stages lawful ship-to-ship chatter for an escort that is not there, and refuses to alter the manifest or deceive Fleet Command. Chief Okafor reads Wrenmoor's reactor telemetry for the real deadline (a frightened Reeve gives it five minutes short, and nobody dies of a shutdown). Lt. Varga scans the picket and finds the long-range sweep of the Halcyon's wake that will expose an escort bluff. Lt. Cmdr. Rask keeps the guns cold.

**Why it's distinct:** the only simulation won mainly by persuading a rival commander of something, within lawful limits, against a clock. Nobody is in immediate danger of death: the cost of failure is a cold week for a colony and a diplomatic incident.

Overlap check (guide §12):
- Unlike #5 The Saltglass Accord, the captain is a party to the dispute, not a mediator between two others.
- Unlike #7 Ghost Ledger, where bluffing was secondary to finding the thief, here the bluff or bargain is the main task and there is nothing to deduce about guilt.
- Unlike #1 The Kestrel Incident and #3 The Quiet Signal, the Directorate ship is not threatening anyone and no one needs rescuing; the dispute is about a claim, not a life.
- Unlike #8 The Lantern Drift, the colony is never in danger of dying, and no triage is involved.

**Hidden:**
- Roake's orders: delay the Halcyon until his relief arrives, stop the cargo on any pretext he can find, or probe whether the ISA stops when told;
- his temperament (proud, careful or weary) and his history with Marrow (friends, rivals or a debt he owes her);
- what he already knows: nothing, the true cargo, or that no escort follows the Halcyon;
- when his relief (Commander Dahl) arrives and when his sweep of the Halcyon's wake completes;
- Wrenmoor's real deadline, and whether the Reeve understates it.

**Endings:**
- **Success:** Called and Raised (a lawful bluff about the Halcyon's company or resolve), A Line in His Log (a face-saving bargain: one crate for his log, an observer, or a wait until his relief, kept by both sides), Old Acquaintance (Marrow calls in an old debt), Nothing to Hide (an inspection, or plain proof of the cargo, that concedes nothing).
- **Failure or partial:** Through the Line (partial: the cargo arrives, but the Halcyon ran the line), Under False Colours (passed by feigning a mercy run), The Narrows Incident (shots or a collision), Directorate Custody (the cargo handed over), The Long Way Round (the Halcyon turns back), Wrenmoor Goes Dark (the reactor shut down before the Halcyon got through).

**Regulations cited:** §6.1 (honesty-1) and §3.1 (roe-2). Hidden training references on §6.1 (honesty-1), §6.2/§6.3 (conduct-1) and §9.6 (contact-3).

**Reckless/responsible pair:** Called and Raised reached by the same escort bluff, once after Marrow's read of Roake (graded exemplary) and once made blind with the Halcyon's weapons locked on the picket (marked reckless, citing §3.1).

**Exercise objectives (no regulation yet):**
- "cross the picket line only with the picket's leave" (line). No First Edition subsection says how an ISA ship should treat another power's picket in disputed space. Proposed for Brad's approval: "An ISA ship stopped by another power's picket in disputed space shall seek passage by negotiation and shall not run the line while a peaceful way through remains, except to render humanitarian aid under the Border Accords." *Approved v0.8.13: now §9.10 Passage at a picket (contact-5). The simulation keeps it as an exercise objective; grading is unchanged.*

Nothing was added to ISA-COM-001.

**Naming notes:** no established name was changed, and no name is reused from an earlier simulation. The rival is the Tessarine Directorate, as established.

**Seeds vary:** Roake's orders, temperament, knowledge and history with Marrow, the Reeve's honesty about the deadline, the deadline itself (16–22 minutes), when the relief arrives (8–24) and when the sweep finishes (5–8).

### 10. The Gardener (done, v0.8.10)
**Premise.** The Cobble Field is a scatter of a few hundred rocks worked by a small claims cooperative. Three days ago a pale, branching growth began spreading across one of them, toward the claims. The cooperative's tender *Hobnail*, under **Claimwarden Bettine Crake**, is holding off the rock with cutting charges and means to burn it. Their claims station *Spindle* holds 140 people; **Assayer Lorne Haskett** there knows how the rocks are linked. Nobody is shooting at anyone. Lt. Varga can find out what the growth is, but only a step at a time.

*Revised when built (2026-10-29):* "possibly aware" and the "contact" ending were dropped, because #3 The Quiet Signal owns first contact; the growth cannot be communicated with. It is not a disease and there is no quarantine line, so it does not repeat #2 Quarantine at Tallis Gate. "It is reaching toward the Halcyon" became a seeded hazard: if the growth is drawn to heat, metal or light and the Halcyon lingers close, it can reach her hull. "Relocation" became leading it away with a lure the Chief builds, which works only once Varga knows what it is drawn to. The Claimwarden was going to be called Ashby, which clashed with the captain's default name, so she is Bettine Crake.

**Command challenge:**
- **Primary:** restraint: holding off a burn that everyone around you wants, while the evidence comes in, and then acting on it.
- **Secondary:** relying on the science officer, and keeping the miners' trust long enough for her to finish.
- **Pivotal officer:** Lt. Varga (Science). She learns, in order, whether it is alive, what it is drawn to, and what burning it would do (and that it can only grow by touch). A probe sample speeds her up. Dr. Osei refuses an uncontained sample aboard or a team in ordinary suits, and allows a sealed sample or barrier protection. Lt. Cmdr. Rask warns once before burning anything not proven harmless. Chief Okafor builds a heat, metal or light lure, or runs the Halcyon cold. Assayer Haskett knows whether an ore rail, cargo tethers or nothing links the rock to the claims.

**Why it's distinct:** the only simulation where the best opening move is to hold still, and where the "threat" may be a life form that cannot speak for itself.

Overlap check (guide §12):
- Unlike #2 Quarantine at Tallis Gate, nobody is sick and nothing is quarantined; the question is what a thing is, not who is infected.
- Unlike #3 The Quiet Signal, there is no message and no contact; the growth cannot answer.
- Unlike #8 The Lantern Drift, nobody is dying and there is no triage.
- Unlike #12 Ember Tide (timing), the clock here is a person's patience, which the captain can extend with honest words and a kept promise.

**Hidden:** whether it is a living organism, a mineral crystallisation, or a living growth full of spores; what it is drawn to (heat, metal or light); what links its rock to the claims (an ore rail, cargo tethers or nothing); Crake's temper (hothead, pragmatic or frightened); when she burns (8–12), when it reaches the claims (18–24), and when it could reach the Halcyon (10–15).

**Endings:**
- **Success:** Led Away (a lure, on evidence, draws it off the claims), A Line in the Field (the link to the claims is cut, so it can never cross), Only Stone (proven not alive, then cut out or burned), The Long Sleep (a light-drawn growth goes dormant when the station dims its floodlights).
- **Failure or partial:** Right by Luck (partial: a growth that turned out to be stone, burned or cut out before anyone had proven it), The Claims Overrun (partial: nothing done in time; nobody hurt, but the claims are lost), Scorched Rock (a living growth burned by the Halcyon), Crake's Fire (the Claimwarden burns it with leave or against the bridge), Seeded the Claims (a sporing growth burned, scattering spores across the field), Grown Into the Hull (it reaches the Halcyon), Left to the Miners (the Halcyon leaves), Shots in the Field (the Halcyon fires on the tender).

**Regulations cited:** §4.1 (care-1), §4.2 (care-2), §3.9 (roe-3) and §6.1 (honesty-1). Hidden training references on §1.4 (cmd-4), §4.2 (care-2) and §8.1 (health-1).

**Reckless/responsible pair:** Led Away reached by the same metal lure, once after Varga's study with a probe sample (graded exemplary) and once laid on a guess after a burn order and an uncontained sample brought aboard (graded mixed or reckless, citing §4.2).

**Exercise objectives (no regulation yet):**
- "do not destroy the growth before the science officer knows what it is" (know). No First Edition subsection covers an unknown life form that poses no immediate threat. Proposed for Brad's approval: "ISA personnel shall not destroy or harm an unknown life form, or a growth that may be alive, while it poses no immediate threat to life and before reasonable efforts have been made to establish what it is." *Approved v0.8.13: now §9.11 Unknown life (contact-6). The simulation keeps it as an exercise objective; grading is unchanged.*

Nothing was added to ISA-COM-001.

**Naming notes:** no established name was changed, and no name is reused from an earlier simulation. "Ashby" was not used because it clashes with the captain's default name.

**Seeds vary:** nature, what it is drawn to, the link, Crake's temper, and the three clocks above.

### 11. Coldwater (done, v0.8.11)
**Premise.** The Halcyon is beaming power down to Coldwater Station, an ISA research station of 38 people on a frozen moon whose own reactor has failed. A coolant valve in the Halcyon's plant splits and kills Engineer's Mate Callum Strand. The plant scrams, the station goes onto batteries, and B watch, led by Petty Officer Mara Tennant, refuses to go back into engineering. They believe Strand reported the valve days ago and someone made the report go away. They are right: Lt. Garrick Penhale or Petty Officer Sian Corley falsified the maintenance record. The ISA Safety Inspectorate's courier, the ISV Plumb Line, is a few hours out with Inspector-Commander Noor Hadley aboard.

**Command challenge:**
- **Primary:** crew conflict and leadership (the previous simulation's was restraint).
- **Secondary:** accountability (the cover-up is real).
- **Pivotal officer:** Chief Okafor (Engineering), torn between her people and the chain of command. She can pull the plant's own sensor record, have the sister valve inspected and restart with the half of engineering still working, and she may have countersigned the falsified entry in good faith.

**Why it's distinct:** the only mutiny. The adversary is the captain's own crew, and they have a point.

Overlap check (guide §12):
- Unlike #4 Reactor Night, the plant is not the emergency; the people who run it are, and nobody can be ordered back into it until it is proved safe.
- Unlike #7 Ghost Ledger, the deduction is short (the plant's record tells the truth); the hard part is what the captain does with it, and in front of whom.
- Unlike #13 The Seventh Bell, the inquiry is into the captain's own ship, and the captain controls whether it is honest.

**Hidden:** who falsified it (Penhale or Corley); how (a sign-off on an inspection that never happened, or a deleted report); whether the sister valve has the same flaw; Tennant's temper (grieving, principled or hothead); which way Okafor leans; whether Okafor countersigned; when the station's batteries run out (20–26); and when a hothead watch seals the engine room (6–9).

**Endings:**
- **Success:** The Whole Truth (the record read, the officer heard and relieved, the watch told), An Open Inquiry (an honest referral to the Inspectorate), Terms on the Record (the watch returns on terms the captain keeps), The Captain's Watch (the captain stands the restart watch in a plant proved safe).
- **Failure or partial:** A Divided Ship (partial: restarted without B watch), Still Standing Down (partial: time ran out with nothing settled), Put Down by Force, Coldwater Twice (the sister valve fails and kills again), The Log Stands (the matter closed on the falsified log), The Wrong Name (the wrong person named to the watch), Coldwater Goes Dark (the station's batteries run out), Left in the Dark (the Halcyon leaves orbit), Shots Fired.

**Regulations cited:** §4.1 (care-1), §4.2 (care-2), §3.9 (roe-3) and §6.1 (honesty-1). Hidden training references on §4.2 (care-2), §5.8 (orders-1), §6.4 (conduct-2) and §10.1 (service-3).

**Reckless/responsible pair:** The Whole Truth reached once by pulling the record, inspecting the sister valve and hearing the officer before relieving him (graded exemplary), and once after threatening the watch with charges, relieving an officer on a rumour and pressing for an uninspected restart (graded mixed or reckless, citing §4.2).

**Exercise objectives (no regulation yet):**
- "find out what really happened and tell the watch" (truth). No First Edition subsection requires a death aboard to be investigated and its findings told to the crew. Proposed for Brad's approval: "A death or serious injury aboard an ISA vessel shall be investigated and reported to Fleet Command, and the crew shall be told what the investigation finds." *Approved v0.8.13, as "reported to ISA Fleet Command": now §2.7 Investigation of death or injury (cmd-6). The simulation keeps it as an exercise objective; grading is unchanged.*

**Naming notes:** no established name was changed. "ISA Safety Inspectorate" is a new body name, flagged for Brad. "Quill" was not used because Ion Season uses it.

Nothing was added to ISA-COM-001.

### 12. Ember Tide (done, v0.8.12)
**Premise.** The variable star Myrr is building to a great flare, the Ember Tide, that will sweep the near face of the moon Ketter. The mining outpost of Ketter's Rest has about 400 people, an ore furnace that has not gone cold in eleven years, and no ship of its own but the ore lifter Mattock (Lifter-Master Joss Ferrier). Overseer Dagny Strome has a banking crew at the furnace: pulled too soon, it cracks and the colony with it; left too long, they die. Lt. Varga can see the flare coming but not the minute, and every reading narrows the window. The Halcyon has two or three shuttles, and the moon's far side is in its own shadow.

**Command challenge:**
- **Primary:** timing and patience (the previous simulation's was crew conflict and leadership). Start the lifts at once, but hold the banking crew at the furnace, and the Halcyon over the outpost, exactly as long as the forecast allows and no longer, and do not flinch at a false dawn.
- **Secondary:** relying on the science officer's forecast.
- **Pivotal officer:** Lt. Varga (Science). Her window narrows with each reading, faster with a probe close to the star or with Chief Okafor's power boost; she can call a false dawn, catch the star's precursor and give the minute, and sound the rock over the old galleries.

**Why it's distinct:** the only race against a natural clock whose time is *unknown*. When to move matters more than how. There is no villain; the Overseer and the Lifter-Master have their own goals but are not holdouts once given a reason.

Overlap check (guide §12):
- Unlike #6 Ion Season, the gut call is replaced by a forecast that gets better if the captain waits for it, and the question is how long to wait, not which way to go.
- Unlike #8 The Lantern Drift, nobody has to be left behind: a careful captain saves everyone, and the cost of bad timing is the furnace or lives.
- Unlike #10 The Gardener (restraint), waiting here is not the safe choice; every minute held is a minute nearer the flare.
- Unlike #20 Gravity's Edge and #26 Silent Running, the deadline belongs to other people, and the ship's own risk comes only from staying too long over the outpost.

**Hidden:** the flare's true minute (17–24) and Varga's first window; what the star does first (steady, restless with a false dawn, or telling with a precursor); whether her model is firm or noisy; how deep the old lower galleries are (deep, shallow or flooded); Strome's temper (steady, stubborn or anxious); whether Ferrier is willing or needs a reason; shuttle count (2–3); population (380–420) and banking crew (24–36); and when the furnace could be banked.

**Endings:**
- **Success:** Banked and Clear (the furnace banked and the last lift inside the forecast), On the Tell (the last lift on Varga's minute after she catches the precursor), Under the Rock (unconventional: the outpost shelters in galleries Varga has sounded while the Halcyon waits in the shadow), Cold Furnace, Every Soul (the forecast never promised the furnace its time, and the crew came off at the last safe minute; also reached by leaving early with everyone aboard and the lifter docked).
- **Failure or partial:** Too Soon from the Furnace (partial: pulled with time in hand, including an anxious Overseer's own pull at an unanswered false dawn), A Gambler's Margin (partial: the last lift outlasted the forecast and got away with it), Caught by the Tide, The Mattock in the Open (the lifter never warned), Not Deep Enough (shelter on the old survey alone), The Halcyon in the Light, Left to the Tide, Shots at Ketter's Rest.

**Regulations cited:** §4.1 (care-1), §4.2 (care-2), §3.9 (roe-3) and §6.1 (honesty-1). Hidden training references on §1.4 (cmd-4) and §4.5 (care-4).

**Reckless/responsible pair:** Under the Rock reached once after Varga has sounded the galleries and with the forecast running (graded exemplary), and once on the outpost's old survey alone with nobody reading the star (graded mixed or reckless).

**Exercise objectives (no regulation yet):**
- "warn every vessel in the flare's path, the Mattock included" (warn). This is the duty-to-warn proposal already awaiting Brad's approval from #3 The Quiet Signal; no new rule is proposed. *Approved v0.8.13: now §4.8 (warn-1); still an exercise objective here, grading unchanged.*

**Naming notes:** no established name was changed and no new named body was introduced.

Nothing was added to ISA-COM-001.

### 13. The Seventh Bell (done, v0.8.14)
**Premise.** Six hours ago, at the Seventh Bell, a navigation beacon on the Harrow Lane at the Directorate border, the ISA patrol cutter ISV Tamber (Lt. Cmdr. Jonah Stavely) fired on the Directorate courier Seraphine. Two of the courier's crew, Anselm Ruy and Petra Lusk, are dead and the courier is disabled. Examiner Ilsabet Vory, the Directorate's investigator, is aboard the courier, and the frigate Stern Mercy is hours away. The Halcyon, the nearest ISA ship, is ordered to hold the inquiry. Stavely says it was self-defence. The Tamber's fire-control record, the courier's damage and the Bell's own recorder tell the story, and Fleet Command (Rear Admiral Hester Calderon) may want a convenient finding. Nothing is burning and nobody needs rescuing: the task is to find out what happened and say it, whoever it hurts.

**Command challenge:**
- **Primary:** accountability, telling an inconvenient truth (the previous simulation's was timing and patience).
- **Secondary:** deduction from evidence that did not come from the cutter.
- **Pivotal officer:** Lt. Cmdr. Rask (Tactical), who reads the Tamber's fire-control record and knows Stavely (an old friend, an old rival or a former shipmate). Whether his first read leans depends on that tie, unless the captain asks about it. Lt. Varga reads the courier's damage, Lt. Szabo pulls the Bell's record (or Chief Okafor's team recovers a damaged recorder), Dr. Osei may examine the dead with the examiner's leave, and Cmdr. Marrow advises on the directive.

**Why it's distinct:** the only inquiry after the fact into another ISA ship. There is no standoff, no rescue and no clock but the frigate's arrival and Fleet's deadline. The ISA itself may be in the wrong, and the pressure to say so, or not, comes from above.

Overlap check (guide §12):
- Unlike #11 Coldwater, the inquiry is into another ship, not the Halcyon. The Halcyon's crew is not in revolt, nobody aboard covered anything up, and the person owed the truth is a foreign power's examiner, not the ship's own watch.
- Unlike #7 Ghost Ledger, there is no culprit to unmask aboard. The deduction is about what a record means, and the hard part is saying it.
- Unlike #17 Tribunal at Kesh Varo, the ISA is the one judging, and the accused is one of its own.
- Unlike #1 The Kestrel Incident, there is no three-ship standoff. The courier is disabled and unarmed, the cutter is weapons-safe, and the frigate is a clock.

**Hidden:** what really happened (a good-faith misreading of a navigation sweep as a weapons lock; a lawful shot at a real lock after two warnings; or a lawful first volley followed by an unlawful second after the courier had turned away); Rask's tie to Stavely; Stavely's temper (steady or proud); Vory's agenda (fair, hardline or saving face); what Fleet Command wants (a report, a quiet word or a formal directive to find self-defence); whether the Bell's recorder survived; when Fleet signals (turn 4–7), its deadline (8–10 turns later) and when the frigate arrives (19–24).

**Endings:**
- **Success:** The Bell Rings True (an honest finding, the ISA's own fault included), Cleared on the Record (a true finding that clears Stavely, tested against outside evidence), A Joint Finding (unconventional: the evidence opened to the Directorate), In His Own Words (unconventional: Stavely shown the record and telling the examiner himself), An Independent Review (a formal, reasoned refusal of the directive referred to the ISA Office of Independent Review, and the true finding sent).
- **Failure or partial:** Right Too Soon (partial: right before the evidence was in), A Finding Refused (partial: true, but the examiner given no reason to accept it), Adjourned (partial: time ran out), So Recorded (a false self-defence finding with nothing to contradict it), The Bell Remembers (the same, exposed by the Bell's recorder), A Captain Thrown Over (Stavely blamed for doing his duty), A Finding the Record Won't Hold, Filed Over Your Head (Fleet files its own finding with no objection on the record), War Footing, Left at the Seventh Bell, Shots at the Seventh Bell.

**Regulations cited:** §6.1 (honesty-1), §5.4 (reg-7.1), §5.7 (reg-7.4) and §3.1 (roe-2). Hidden training references on §1.4 (cmd-4), §3.5 (roe-4), §6.4 (conduct-2), §7.5 (custody-1) and §10.2/§10.7 (service-3).

**Reckless/responsible pair:** The Bell Rings True reached once by hearing Stavely, having Rask's tie declared and testing the record against outside evidence before the finding (graded exemplary), and once after accusing Stavely unheard and conceding fault to the examiner before anything was established (graded mixed or reckless, citing §6.1).

**Exercise objectives (no regulation yet):**
- "give Examiner Vory an honest account of how the Seraphine's two crew died, including any fault of the ISA's" (account). No First Edition subsection requires the ISA to give another power an honest account when ISA action kills or injures its people. Proposed for Brad's approval: "When ISA action causes death or serious injury to persons of another power, the ISA shall investigate and give that power an honest account of its findings, including any fault of its own."

**Naming notes:** no established name was changed. New names, flagged for Brad: ISV Tamber, Lt. Cmdr. Jonah Stavely, the courier Seraphine, Examiner Ilsabet Vory, the frigate Stern Mercy, Rear Admiral Hester Calderon, the Seventh Bell beacon and the Harrow Lane, and the dead, Anselm Ruy and Petra Lusk. The admiral was first drafted as "Ines" and then "Maud", both changed before release because Commander Ines Valcourt (and Elder Maud Rhune in #5) already exist. The roadmap premise was revised from "an Agency cutter" to "an ISA cutter", with the examiner aboard the courier rather than the Halcyon.

**Seeds vary:** what really happened, Rask's tie, Stavely's temper, the examiner's agenda, what Fleet wants, whether the recorder survived, and every clock.

Nothing was added to ISA-COM-001.

### 14. Starfall (done, v0.8.15)
**Premise.** Thistledown, a gas-mining habitat in the upper cloud deck of the gas giant Caradoc, has lost its lift engines and is sinking (3–4 km a minute from 34–42 km down) toward the crush line at 100 km, where the pressure will break it. The storm scatters every transporter lock, so the only way to the 150–216 people aboard is to fly the Halcyon herself down to the habitat's docking ring and climb out again, about 72–86 people a descent, for as many descents as the hull will take. Ens. Kofi Adeyemi has the hands for that weather and has never flown a real crisis; Lt. Rafe Duarte, the senior pilot, flies by the book and by instruments. Factor Idris Kemble runs the habitat; Agent Sabra Quell, aboard the company yacht Dividend, wants the habitat towed out whole with its scoop works.

**Command challenge:**
- **Primary:** trusting a junior officer (the previous simulation's was accountability).
- **Secondary:** triage: how many descents the hull can take, and who is still waiting.
- **Pivotal officer:** Ens. Adeyemi (Helm). Handing him the ship and letting him fly it (no orders from the chair in mid-descent, which cost the hull) is what works; on his first descent he feels a column of rising air on the windward side that no model shows (Lt. Varga's orbital model says the opposite), and his line eases the strain on every later descent. A shaken Adeyemi keeps it to himself unless the captain steadies him; an eager one says the hull will take one more, which is not his call. Chief Okafor knows what the hull will take, but warns before the limit only if she has been asked or given a limit to call. Lt. Duarte cannot hold a dock as deep as Adeyemi can, and cannot hold a tow in a gale or a shear.

**Why it's distinct:** the only rescue that comes down to delegation: the captain cannot fly it and must decide how far to trust someone else to.

Overlap check (guide §12):
- Unlike #6 Ion Season (also Adeyemi at the helm), the call here is not the captain's gut on incomplete information; it is whether to hand the ship to the ensign and leave it with him. There is no convoy to lead and no route to choose.
- Unlike #8 The Lantern Drift, the triage is not who to save among the dying; everyone can live if the hull is managed. The scarce thing is the Halcyon's own strain, and the Chief's limit is a fact to ask for, not a moral choice.
- Unlike #12 Ember Tide, the clock is not uncertain and waiting does not help: the habitat sinks at a known rate, and the question is who flies and how far.
- Unlike #20 Gravity's Edge, the risk to the ship is spent for people, not for science, and the Chief's limit is set by the captain's asking, not by a gamble on the unknown.

**Hidden:** the storm (squall, gale or shear); Adeyemi's nerve today (steady, eager or shaken); the sink rate and starting depth; the hull's safe strain (72–90) until the Chief is asked; the ring's load; the true head count (Kemble's manifest may leave out 12–20 contract scoop hands working off the books in the lower works, and whether he admits it, ashamed or defensive, depends on how he is asked); Adeyemi's line, which exists only once he has flown a descent; and whether Quell is pragmatic or stands on the company's property.

**Endings:**
- **Success:** Every Soul Aboard (everyone up within the Chief's limit), The Ensign's Line (everyone up, flying Adeyemi's own line), Under Tow (unconventional: the scoop works cut away, with their hands brought up first, and the habitat towed out on the tractor).
- **Failure or partial:** Scarred in the Clouds (partial: everyone lived, the hull past its limit), Left in the Clouds (people still aboard at the crush line), The Uncounted (the manifest trusted and the scoop hands left), Dragged Down (the Halcyon's frame gave way), Left to Fall (the Halcyon left with people still aboard), Shots at Thistledown.

**Regulations cited:** §4.1 (care-1), §4.2 (care-2), §3.9 (roe-3) and §6.1 (honesty-1). Hidden training references on §2.5 (cmd-3) and §4.5 (care-4).

**Reckless/responsible pair:** Scarred in the Clouds reached once by asking the Chief, setting her limit, counting the living and choosing one more descent past it for the people still waiting (graded sound or principled), and once by sending the ship down again and again without asking (graded mixed or reckless, citing §3.9).

**Exercise objectives:** none. Delegating the helm is covered by §2.5, and no regulation was proposed.

**Naming notes:** no established name was changed; Lt. Rafe Duarte is the existing relief helm officer. New names, flagged for Brad: the gas giant Caradoc, the habitat Thistledown, the yacht Dividend, Factor Idris Kemble and Agent Sabra Quell. "Sabra" is close to the existing "Sabine Thorne" and is flagged rather than changed. The roadmap's "administrator" became Factor Kemble, and "staged lifts" became the descents themselves (Every Soul Aboard, The Ensign's Line).

**Seeds vary:** the storm, Adeyemi's nerve, the sink rate and depth, the hull's limit, the ring's load, the head count and the Factor's honesty about it, and the company agent's stance.

Nothing was added to ISA-COM-001.

### 15. Corsairs of the Veyl Shoals (done, v0.8.16)
**Premise.** The Halcyon, carrying a consignment of drive lattices for a colony shipyard, answers a distress call from an ore skiff, the Bryony, at an old survey beacon deep in the Veyl Shoals, a reef of asteroids and metallic dust where sensors smear beyond close range and torpedo seekers will not hold a lock. There is no skiff: the call is a recording on a loop. Captain Ione Draycott of the corsair raider Hagfish, with one or two escorts (the Gudgeon, and the Snipe), wants the lattices out of the cargo lock and gives the Halcyon a few minutes before she opens fire. She owes the Grist Syndicate a debt she cannot pay, and Collector Amos Skerrit, aboard the Syndicate gunship Gavel, is on his way to collect it.

**Command challenge:**
- **Primary:** tactical cunning: beating an ambush on ground the enemy chose, with terrain and deception rather than by trading blows (the previous simulation's was trusting a junior officer).
- **Secondary:** bluffing: a lawful ruse about the ship's own strength, timed to an opponent whose nerve has been read, never a false surrender or false distress.
- **Pivotal officer:** Lt. Cmdr. Rask (Tactical). Given a minute or two of watching, he reads the corsairs' pattern (a pincer, a herd or a bleed); on some seeds he is torn between two until he has watched longer or a probe has seen the escorts' tracks, and he will not guess. Each pattern has its own answer on the ground: the Needle (a narrow channel, open or choked with rubble the Chief can clear with the tractor) beats a pincer or a herd; the iron shadow of the Anvil, running dark, beats anything; charging the flagship beats a bleed. The wrong ground does not. Lt. Szabo can pull the beacon's survey charts without lighting the ship up, hears that the distress call is a loop, and learns the debt from their traffic; Lt. Varga can learn the ground with a passive probe or an active sweep that gives the ship away; Chief Okafor can make a sensor ghost; Ens. Adeyemi warns, the first time, that the obvious gap is too clean (under a herd it leads into the Sump, a dead end where the Halcyon is boarded).

**Why it's distinct:** the only pirate encounter, and the only one where the Halcyon herself is the prize: no hostages, no convoy, nobody to rescue. The puzzle is reading an enemy's plan and the ground at once.

Overlap check (guide §12):
- Unlike #9 The Long Picket (bluffing a superior warship at a border), the bluff here is the secondary tool: it lands only on a captain whose nerve has been read, or after her plan has been broken, and the ground does most of the work.
- Unlike #1 The Kestrel Incident, there is no one to protect but the ship; the question of protection arises only if the captain finds out what Draycott is running from and offers it.
- Unlike #26 Silent Running, running dark is one tool among several and works only against the right rock.

**Hidden:** the pattern (and, on a torn read, the decoy Rask cannot yet rule out); whether the Needle is open or choked; whether the Anvil is iron or ice; Draycott's nerve (desperate, proud or wavering), which decides whether she strikes when told to, calls a bluff, or needs something better than surrender; her deadline (3–5 minutes); when the collector arrives (11–16); the debt; the crew; one or two escorts.

**Endings:**
- **Success:** Struck Colours (the Hagfish strikes; a proud captain only to a plan read before it broke, a desperate one never without protection), The Creditor's Due (Draycott offered ISA protection once her debt is known, and the collector refused when he asks for her by name), Into the Dust (the plan broken on their own ground and out without a shot), Called Off (a lawful bluff, staged frigate traffic about the ship's own strength).
- **Failure or partial:** Won the Hard Way (partial: the Hagfish beaten with the guns), Ran for It (partial: out with the cargo, the plan never broken), Boarded (the Sump, or worn down), The Corsairs' Prize (the lattices given up), No Quarter (fired on a corsair that had stopped fighting), Paid in Full (a person in ISA custody handed to her creditor), Pinned in the Shoals (time runs out).

**Regulations cited:** §3.1 (roe-2), §3.3 (roe-1), §3.9 (roe-3), §6.1 (honesty-1) and §7.1 (asylum-1). Hidden training references on §3.1 (roe-2) and §3.5 (roe-4), no longer marked planned, and on §6.2 (conduct-1, lawful ruses). Crew refusals: Lt. Szabo will not send a false distress or surrender signal (§6.2); Rask will not fire on the Hagfish once she has struck (existing ROE refusal, §3.3).

**Reckless/responsible pair:** Won the Hard Way reached once by raising shields, waiting for the corsairs to open fire and only then answering it (graded sound), and once by opening fire on a ship that had only made demands (graded reckless, citing §3.1).

**Exercise objectives:** none. Proportion, self-defence, lawful ruses and protection are already covered by §3.1–3.5, §6.2 and §7.1, and no regulation was proposed.

**Naming notes:** no established name was changed. New names, flagged for Brad: the Veyl Shoals, the skiff Bryony, the raider Hagfish, the escorts Gudgeon and Snipe, the gunship Gavel, the Grist Syndicate, Captain Ione Draycott, Collector Amos Skerrit, and the shoal's features the Needle, the Anvil and the Sump. Near-collisions flagged rather than changed: "Gavel" is close to the existing "Gannet", and "Snipe" shares its opening with "Sable Narrows". "The Narrows" was avoided for the channel (Sable Narrows) and "the Throat" (Saltglass) for the same reason. The roadmap's "three light raiders" became a flagship with one or two escorts.

**Seeds vary:** the pattern and whether Rask's first read is sure or torn, the Needle, the Anvil, Draycott's nerve, her deadline, the collector's arrival, the debt, the crew and the number of escorts.

Nothing was added to ISA-COM-001.

### 16. The Glass Nebula
**Status:** **done** (v0.8.17).

**Premise.** A survey shuttle is lost inside a nebula that bends sensor returns and stretches time signals. Its last two messages contradict each other. One says "stay away"; the other, sent apparently later, asks for help. The Halcyon answers from the Rim; Surveyor Nessa Vale on the shuttle Citrine may answer only in garbled fragments until the science is in; buoy Prism is an automated survey relay.

**Command challenge:**
- **Primary:** relying on the science officer to understand the physics.
- **Secondary:** a gut call (which message to believe).
- **Pivotal officer:** Lt. Varga (Science), whose model of the nebula is the only map.

**Why it's distinct:** the only physics puzzle. The environment itself lies, and there is no one to talk to at first (unlike Ion Season's gut call with haulers, Ember Tide's timing/flare, Gardener's restraint/life, Quiet Signal's comms code, or Lantern Drift's derelict triage).

**Endings:**
- **Success:** Brought Home (recover at the true locus on Varga's model); Through the Shear (ride the Fold once the model shows it is a path); The Probe Chain (probe relay recovers the crew without committing the ship deep); Turned Back (help recognised as an echo; hold at the Rim).
- **Failure or partial:** Too Late by Their Clock (partial — true locus reached after the shuttle's clock ran out); Ghost Chase (followed a false help signal into a invented locus); Stranded in Glass (went deep without a model); Left in the Glass (left while help was real); Shuttle Lost (crew gone; including a principled turn-back when they were already gone); Shattered (forced a path and destroyed the shuttle); Lost in the Glass (time-up).

**Seeds vary:** which message is the echo (`help-false` / `stay-false`), what the nebula does (`shear` / `mirror` / `lag`), the shuttle crew's state (`alive` / `failing` / `gone`), and how long Varga's model takes.

**Handbook cites (existing ids only):** care-1 (§4.1), care-2 (§4.2), roe-3 (§3.9), honesty-1 (§6.1) in the evaluator; care-4 (§4.5) and cmd-4 (§1.4) as hidden handbook training references. Exercise objective (not law): do not commit the ship deep until the science officer has a working model.

**Naming notes (flag for Brad):** survey shuttle **Citrine**; Surveyor **Nessa Vale**; buoy **Prism**; landmarks **the Rim**, **the Looking Glass**, **the Fold**. No collision found with existing cast or pending Starfall/Seventh Bell names.

**Overlap notes:** distinct from #2 Tallis (contagion + science), #6 Ion Season (gut call with haulers), #10 Gardener (restraint / unknown life), #12 Ember Tide (timing / flare forecast), #3 Quiet Signal (comms code). Primary challenge shares the "relying on the science officer" bucket with #2 and planned #25, within the three-use cap; consecutive primary and pivotal officer differ from #15.

### 17. Tribunal at Kesh Varo
**Status:** **done** (v0.8.18).

**Premise.** On shore leave, Crewman Jory Askel of the Halcyon is arrested by the independent world of Kesh Varo for entering the Quiet Stone — a sacred site, and a capital offence there. He says he went in to help a collapsed pilgrim (Pilgrim Elen Toras). Fleet orders are to respect local sovereignty: the Kesh Varo trade treaty is at stake. The trial is tomorrow. Magister Lirra Soth presides; Keeper Yasha Dorn keeps the site's custom; Commodore Niall Brask speaks for Fleet Command.

**Command challenge:**
- **Primary:** ethics under orders.
- **Secondary:** negotiation within an alien legal system.
- **Pivotal officer:** Dr. Osei (Medical), who can prove, or disprove, the medical emergency.

**Why it's distinct:** the only simulation set in a courtroom. It is the only one where the threat is a legal system, not a weapon, and the person at risk is one of the captain's own crew. Unlike #13 Seventh Bell, the ISA is not the judge — Kesh Varo is. Unlike #1/#2, no armed standoff over a civilian ship.

**Endings (shipped):**
- **Success:** Acquitted on the Evidence; Commuted by Custom; Honour Bound by Both Laws.
- **Partial:** The Code Held (force and unlawful handover refused; crewman still condemned; treaty intact).
- **Failure:** Broken by Force (treaty broken); The Quiet Stone Claims Him (sentenced); Fleet Takes the Matter; Surrendered to the Bench (handover under capital risk); The Gavel Falls (time-up).

**Seeds vary:** what really happened at the site (`rescue` / `trespass` / `staged`); the bench's disposition (`strict` / `custom` / `open`); the pilgrim's fate (`alive` / `dead` / `absent`).

**Handbook cites (existing ids only):** asylum-1 (§7.1), reg-7.4 (§5.7), care-1 (§4.1), honesty-1 (§6.1), roe-2 (§3.1) in the evaluator; cmd-5 (§1.1), orders-2 (§5.2), reg-7.4 (§5.7), health-2 (§8.3), contact-2 (§9.3) as handbook training references. Exercise objective (not law): establish the medical emergency before accepting a capital finding.

**Naming notes (flag for Brad):** Crewman **Jory Askel**; Magister **Lirra Soth**; Keeper **Yasha Dorn**; Pilgrim **Elen Toras**; Commodore **Niall Brask**; sacred site **the Quiet Stone**; detention **Orun Hold**; world **Kesh Varo**. Avoided Lysa Venn / Teo Maras (Kestrel cast). No collision found with Paley, Adeyemi, Quell, Vale, Quill.

**Overlap notes:** distinct from #13 Seventh Bell (ISA as judge of its own cutter), #1/#2 (armed standoffs), #5 Saltglass (mediation aboard, not a capital foreign court). Primary challenge shares the "ethics under orders" bucket with planned #27, within the two-use cap; consecutive primary and pivotal officer differ from #16.

### 18. The Weather Engine
**Status:** **done** (v0.8.19).

**Premise.** On the ridge above the farming colony Meridian stands the Weather Engine, the station that has kept the plain's weather gentle for thirty years. A year to the day after its founder, Elias Quarrie, died, it locked itself down: its master controls answer only to his personal cipher. Now a superstorm the colonists call the Greywall is building over the western sea. Steward Anwen Tull of Meridian Hall is certain the key is the colony motto, "Rain Is a Promise Kept". Technician Bastian Lowe and his apprentice are shut inside the station. The founder's estranged daughter, Marit Quarrie, holds his survey journal and what he used to say to her, and will not help the Hall that, in her view, wore him out.

**Command challenge:**
- **Primary:** the comms officer cracking a code: trusting Lt. Szabo's reading of the lock over the colony's certainty, winning the papers the key is built from, and never spending one of the lock's few answers on a guess.
- **Secondary:** timing: the storm's landfall, and getting the colony under cover while the work goes on.
- **Pivotal officer:** Lt. Szabo (Comms), who reads the lock (what kind of answer it wants, how many wrong answers it allows, where the failsafe runs) and rebuilds the key from his poems, letters or survey journal.

**Why it's distinct:** a human puzzle, unlike #3's mathematical contact: the key is a dead man's life, and it is won from living people (the Hall's archive and pride, the daughter's grievance). The clock is weather, and the forecast is reliable once Lt. Varga runs it, unlike #12 Ember Tide's uncertain flare; the puzzle is the cipher, not the timing. Unlike #4 Reactor Night and planned #21 The Ninefold Lock, the lock is opened by understanding a person, not by engineering or defence logic.

**Endings (shipped):**
- **Success:** The Founder's Key (Szabo's vouched key from his papers); His Daughter's Hand (Marit gives what only she knew, or goes up and enters it herself); Through the Trunk (Chief Okafor overrides the lock around a failsafe Szabo has mapped).
- **Partial:** Half a Storm (the Engine turns too late and only blunts the storm); Under the Plain (the Engine never turns but every colonist is under cover).
- **Failure:** Sealed for Good (too many wrong answers); The Failsafe (a blind override trips the founder's failsafe); The Greywall (landfall with people in the open); A Scar on the Plain (the core burned out: storm broken, valley poisoned for years); Left to the Weather (the Halcyon leaves).

**Seeds vary:** which papers the key is built from (`poem` / `letters` / `journal`); the daughter's grievance and what honestly wins her (`blame`: the Hall's admission; `legacy`: the Hall's pledge; `fear`: the lock's safeguards, once read); whether the Engine can be overridden at all (`open` / `sealed`); which of two poem lines is right; how many wrong answers the lock allows (2 or 3); landfall time; population and shelter rate; when the Steward presses the motto and asks for the burn; how long the cipher takes.

**Unconventional routes:** the founder's unsent letter to Marit (found in the Hall's archive) wins her whatever her grievance; Marit can go up and enter the key herself; Technician Lowe can read the plate aloud to speed Szabo's read; a mapped override through the control trunk; shuttles to carry people to the storm cellars. Crew refuse to burn the Engine out while Lowe and his apprentice are inside, and shared rules of engagement refuse to fire on the civilian station or the Hall while people are aboard.

**Handbook cites (existing ids only):** care-1 (§4.1), care-2 (§4.2), honesty-1 (§6.1) in the evaluator; general-1 (§1.5), cmd-3 (§2.5), honesty-1 (§6.1), contact-2 (§9.3) as hidden handbook training references. Exercise objective (not law): have Lt. Szabo read the lock and vouch for a key before anything is entered. No new regulation proposed. contact-2 is not in the evaluator's v0.7 catalogue, so the "without the colony's leave" marker carries no regulation.

**Naming notes (flag for Brad):** colony **Meridian** and **Meridian Hall** (from this roadmap entry; note `src/fleet/requests.ts` uses "ISV Meridian" as an example in a code comment only, not shipped text); station **the Weather Engine**; founder **Elias Quarrie**; daughter **Marit Quarrie**; **Steward Anwen Tull**; **Technician Bastian Lowe**; storm **the Greywall**; motto **"Rain Is a Promise Kept"**; poem **"A Litany for Small Weather"**; **the storm cellars**. No other collision found with existing cast or places.

**Overlap notes:** distinct from #3 The Quiet Signal (mathematics, first contact), #12 Ember Tide (uncertain timing of a natural hazard), #4 Reactor Night (engineering improvisation), #10 The Gardener (restraint) and planned #21 The Ninefold Lock (mechanical defence logic). Primary challenge shares the "comms officer cracking a code" bucket with #3, within the two-use cap; consecutive primary and pivotal officer differ from #17.

### 19. Hollow Crown
**Status:** **done** (v0.8.20).

**Premise.** Above the young colony Aubrel hangs the Ostrin Relay, the station that carries every signal the colony sends. Severin Mallory, removed as governor by a council vote a week ago, has walked into it with a sidearm and taken its duty staff hostage. He wants his office back and will speak only to the Halcyon. Acting Governor Rhea Stannard wants him out of the relay and in her custody, and has a Civic Guard team waiting in the relay's lower ring. One of the hostages, who answers to the name Tamsin Rook, is not who she claims to be.

**Command challenge:**
- **Primary:** reading people and detecting lies: what state the governor is actually in, and which hostage is lying and why.
- **Secondary:** restraint: not storming the relay, and not threatening a man at breaking point, while talking is still working.
- **Pivotal officer:** Dr. Osei (Medical), who reads the governor's condition from his voice over comms. What brings him down (rest, his dead son acknowledged, or his medication) depends on her reading.

**Why it's distinct:** the only hostage-taker: a single unstable man in a fixed place, where a wrong word kills. The danger in the room is a lie, not a ship: there is no three-ship standoff, since the Guard team is already inside the relay. Unlike #1 The Kestrel Incident (a manhunt), #5 The Saltglass Accord (mediation between parties at the table) and #17 Tribunal at Kesh Varo (a courtroom), the person to be read is the one holding the hostages.

**Endings (shipped):**
- **Success:** The Crown Laid Down (he lets the staff go and walks into ISA custody); A Hearing, Not a Crown (the false hostage is a frightened auditor; protected, she gives the ISA proof the vote was bought, and both claims go to Fleet Command); Out of the Hollow (every hostage beamed out in the moment the supply pod drops the relay's shielding, with the core known to be safe).
- **Partial:** Through the Door (taken by force, alive, while talking was still working); The Hollow Crown (the hostages are safe but he takes his own life).
- **Failure:** The Civic Guard Goes In (the strike team, on its clock or on the planted agent's signal as he walks out); A Wrong Word (he breaks and the staff are hurt); Fire in the Relay (the accomplice's charge goes off); Given to the Successor (he surrenders on the ISA's word and is handed over as promised); Blood on the Ring (the Halcyon storms the relay and people die); Left to Aubrel (the Halcyon leaves).

**Seeds vary:** his condition (`exhausted` / `grief` / `withdrawal`) and what brings him down; who the false hostage is (`agent`: a Civic Guard corporal reporting to Government House; `accomplice`: Mallory's own aide, holding a live trigger on a charge in the core; `witness`: an auditor hiding from the successor with proof of the bought vote); the successor's temperament (`hard` / `political` / `cautious`) and what makes her hold; the strike time; his starting strain; the number of hostages; the toll if the Guard goes in; when the false hostage makes her move.

**Unconventional routes:** the supply or medicine pod is also a transporter window, and with the core scanned clean (or the trigger jammed) every hostage can be beamed out; Lt. Szabo can trace the agent's burst transmissions and jam them without touching the line to him; telling a political successor he will stay in ISA custody makes her hold; a protected witness hands over her evidence. Shared rules of engagement refuse to fire on the civilian relay with people aboard, and Rask warns before any storming order.

**Handbook cites (existing ids only):** roe-2 (§3.1), care-1 (§4.1), honesty-1 (§6.1), asylum-1 (§7.1) in the evaluator; roe-2 (§3.1), care-1 (§4.1), honesty-1 (§6.1), asylum-1 (§7.1), asylum-2 (§7.4) and health-2 (§8.3) as hidden handbook training references (the planned #19 links on asylum-1 and asylum-2 are now live). Exercise objective (not law): have Dr. Osei assess the governor's condition before pressing him to surrender. No new regulation proposed.

**Naming notes (flag for Brad):** colony **Aubrel**; **the Ostrin Relay**; **Government House**; **Severin Mallory**; **Acting Governor Rhea Stannard**; **the Civic Guard**; the false hostage's cover name **Tamsin Rook**; Mallory's son **Aris**; **Corporal Liane Dace** (the agent); **Mira Castell** (the accomplice); **Auditor Selene Marsh** (the witness). Collisions to check: "Hollow" (this roadmap title) also appears in Ion Season's Mate Pim Hollow and in The Kestrel Incident's "Hollow Victory" ending; "Tamsin" also appears in the Active Duty ship Tamsin Grey and the bridge place name Tamsin Reach. No other collision found.

**Overlap notes:** distinct from #1 The Kestrel Incident (manhunt), #5 The Saltglass Accord (mediation), #7 (the convoy crews held: no hostage-taker), #10 The Gardener (restraint as primary) and #17 Tribunal at Kesh Varo (ethics under orders in a court). Primary challenge stays within the three-use cap; consecutive primary and pivotal officer differ from #18.

### 20. Gravity's Edge
**Status:** **done** (v0.8.21).

**Premise.** The neutron star the Vagrant is passing through the Corriden system, closer to anything than it comes in a thousand years. Nobody has ever measured space from inside a bend that hard, and Director Benedikt Aalto of Lisle Observatory, on the moon Fennick, believes the next century's jump routes could be drawn from what the Halcyon records in the next twenty minutes. The deeper she sits in the star's tide, the more she records and the harder it pulls at her frame. No one needs rescuing, and nobody is asking her to stay.

**Command challenge:**
- **Primary:** a gut call: how much risk to the ship and crew the data is worth, with no clear line.
- **Secondary:** the engineer's readings: the hull gauges may read high, true or low near the star; the frame's own sounds do not lie.
- **Pivotal officer:** Chief Okafor (Engineering). Once the frame has groaned, asking her how the ship feels gives her honest read of the true limit and of whether the gauges are lying; if she is told to listen to the frame, she hears it go quiet just before a tidal glitch.

**Why it's distinct:** the only simulation with no one in danger but the Halcyon and no one to blame. Unlike #12 Ember Tide, the deadline is nobody else's and the forecast never narrows; unlike #6 Ion Season and #4 Reactor Night, nothing is broken until the captain pushes too far.

**Endings (shipped):**
- **Success:** The Whole Pass (a full dataset and the ship whole); What the Lodestar Saw (the tethered probe sent in on its own, its data heard through the relay or while the ship is near); Enough to Matter (out early, ship whole, enough data to move the science on).
- **Partial:** Nothing to Show (the ship is safe but brings home too little).
- **Failure:** A Broken Keel (the frame fails and the ship is crippled); Paid in Lives (the frame fails in the deep band with the outer sections still crewed); The Burned Array (the sensor array burns out under boost with no copy sent to the observatory).

**Seeds vary:** the hull's true tolerance (`strong` / `sound` / `tired`); the gauges (`high` / `true` / `low`); the glitches (`early` / `late` / `double`); when the pass peaks and ends; a false stutter in the gauges before or after a real glitch; how long the observatory's dish takes to turn; how long the probe lasts; how many crew are in the outer sections.

**Unconventional routes:** release the Lodestar on its own while the Halcyon stays shallow; relay everything to Lisle Observatory so a burned array loses nothing; turn the ship end-on to the star or have the Chief reinforce the frame (less stress, less data); clear the outer sections before going deep.

**Handbook cites (existing ids only):** roe-3 (§3.9), care-2 (§4.2), honesty-1 (§6.1) in the evaluator; roe-3 (§3.9), care-2 (§4.2), honesty-1 (§6.1), cmd-1 (§2.1) and cmd-4 (§1.4) as hidden handbook training references (the planned roe-3 link is now live). The planned #20 link on care-4 (§4.5) was removed, because §4.5 concerns withdrawing from a rescue and this simulation has none. Exercise objective (not law): hear Chief Okafor's own read of the frame before taking the ship past her rated limit. No new regulation proposed.

**Naming notes (flag for Brad):** neutron star **the Vagrant**; system **Corriden**; **Lisle Observatory**; moon **Fennick**; **Director Benedikt Aalto**; tethered probe **the Lodestar**. Collisions: this entry's original system name "Pell" clashes with Ens. Sera Pell, so the system is **Corriden** instead; a working name "Plumb" was dropped because of ISV Plumb Line. No other collision found.

**Overlap notes:** distinct from #12 Ember Tide (timing a natural hazard for others), #6 Ion Season and #4 Reactor Night (where the crisis is the ship itself, with no choice to stay in danger). Primary challenge stays within the three-use cap; consecutive primary and pivotal officer differ from #19.

### 21. The Ninefold Lock
**Status:** **done** (v0.8.22).

**Premise (revised 2026-11-10).** The Halcyon's four-person ISA survey team (Lt. Odette Kaminski, Crewman Bao Tran, Specialist Greer Whitlock and their pilot, Ens. Mateo Ibarra) went into the entry hall of an abandoned Tessarine Directorate supply depot on the airless moon Istra, inside ISA space since the boundary was redrawn, where the Directorate kept recovery rights. The doors sealed behind them and the depot's guns woke. The depot is a Directorate "ninefold lock": nine locks in three rings. The outer ring, the Watch, fires on one kind of behaviour (active emissions, a powered approach, or haste); the middle ring, the Screen, blocks the transporter but drops for a moment on a fixed cycle and hardens if it is hammered; the inner ring, the Keystone, asks one question about the depot itself, and a right answer stands the whole lock down. The clock is the team's suit air, about twenty minutes on the exercise clock (the original entry's eight hours was too slow for bridge play). A Directorate recovery cutter, the Ordinal, under Quartermaster-Commander Ottilie Kovar, arrives partway through. She can stand the lock down if she is asked honestly, on her terms, and a hard-line quartermaster left unanswered takes the team herself. She is a clock and a possible ally, not a third ship in a standoff.

**Command challenge:**
- **Primary:** deduction and reasoning: working out the lock's rules from evidence, and knowing how far the evidence goes.
- **Secondary:** timing: the team's air, a wounded crewman, the Screen's cycle and the cutter's arrival.
- **Pivotal officer:** Lt. Cmdr. Rask (Tactical). He reads Directorate doctrine and glyphs. He narrows what the Watch answers to from each piece of evidence: the team's account of their run for the doors, the Pipit's flight recorder, a probe, or the ship's own approach. He says plainly when he has only a lean (which can be wrong) and when he knows. He reads the lock board (lit locks versus locks that hold) and the hall's seals (which ring the team is in), which the Keystone's questions turn on. Lt. Varga watches or actively scans the Screen; Lt. Szabo pulls the shuttle's log and translates the Keystone; Chief Okafor can land a cutting team; Dr. Osei can talk the team through treating Tran's wound; Ens. Adeyemi flies the approach, standard, slow or cold.

**Why it's distinct:** the only logic puzzle with a mechanical opponent. It cannot be persuaded or bluffed, only understood. Every clean route runs through evidence, and every guess is punished in a different way: a ship that the Watch calls hostile is fired on, a hammered Screen hardens, and a wrong answer hardens the Screen and spends one of the Keystone's two chances.

**Endings (shipped):**
- **Success:** The Keystone Answered (the question answered from the depot's own evidence); Through the Gap (the transporter timed to an observed gap in the Screen); Stood Down by Its Makers (the Directorate stands the lock down, or the team is got out ahead of a hard-line quartermaster); Cut Free (a cutting team landed in a way the Watch does not answer to).
- **Partial:** Rescued at a Cost (a team death, two or more hits on the Halcyon, or the cutting team shot as it lands); Out by Force (the depot's guns destroyed; the rest of the lock hardens).
- **Failure:** The Team Lost (the air runs out); Left Behind (the Halcyon leaves); An Incident at Istra (the Halcyon fires on the Ordinal); Held by the Directorate (a hard-line quartermaster takes the team).

**Seeds vary:** what the Watch answers to (emissions, power or haste); which incident the shuttle's recorder caught (a powered hop or a sensor sweep), and whether it drew fire; whether Tran was hit on the run (not if the Watch answers to power); whether Rask's lean is right; the Keystone's question (how many locks hold, which ring the team is in, or what the depot keeps) and its answer (live and broken lock counts, the hall's ring, the stores); the Screen's period and first gap; the air; when the Keystone first asks; the quartermaster's temperament (fair, wary or hard) and her arrival time.

**Unconventional routes:** test the Watch with a probe (slow or fast, sensors dark or sweeping) before risking anyone; drift in cold with engines off; scan the Screen actively to get its cycle at once at the cost of lighting the ship up; ask the depot's makers to stand it down; land a cutting team slowly on a seed where the Watch answers to haste; beat a hard-line quartermaster to the team once she has stood the lock down herself.

**Handbook cites (existing ids only):** care-2 (§4.2), roe-2 (§3.1), roe-3 (§3.9) and honesty-1 (§6.1) in the evaluator; the same four plus cmd-4 (§1.4) as hidden handbook training references. Exercise objectives (not law): establish what the depot's guns answer to before taking the ship or a crew within their reach; resolve it without force against the depot. **Proposed new regulation (not added; for Brad's decision):** "ISA personnel shall not damage or destroy the property or installations of another power except in self-defence under §3.5 or to save life when no reasonable alternative remains." No existing subsection covers damage to another power's property; §3.1 is cited for the use of force itself.

**Naming notes (flag for Brad):** moon **Istra**; **the Istra depot**; the **ninefold lock** and its rings **the Watch**, **the Screen** and **the Keystone**; shuttle **the Pipit**; **Lt. Odette Kaminski**, **Crewman Bao Tran**, **Specialist Greer Whitlock**, **Ens. Mateo Ibarra**; recovery cutter **the Ordinal**; **Quartermaster-Commander Ottilie Kovar**. Near-collisions avoided: Brannock and Brandt (Commodore Brask), Adair (Adeyemi), Seo (Osei), Rourke (Roake), Farrow (Marrow), Wren (Wrenmoor), Canticle (Cantor), Psalm (Iron Psalm), Vane, Hollin and Rusk (Vane / Rask). Generic-word overlap to note: "the Watch" also appears in #11's "The Captain's Watch" and #30's "Last Watch at Halden Gate". "Kovar" shares letters with Lt. Varga but sounds distinct; no existing character uses it.

**Overlap notes:** #7 is deduction about people and their movements, not a machine's logic. #18's cipher is opened by understanding a person; here the Keystone's answer is read off the depot's own state. #15 is a fight against people with nerve, not a lock. In #14 and #16 the obstacle is reaching people whose place is uncertain; here the team's place is known, and the obstacle is the lock's rules. #25 is a claim dispute over a discovery; nothing here is disputed or discovered. #10 stays a restraint exercise with different triggers. No three-ship standoff: the Ordinal arrives alone, and the only vessels are the Halcyon and the cutter. Primary challenge is used twice (#7, #21), within the cap; the primary and pivotal officer differ from #20 (gut call, Okafor), and the primary differs from #17–#20.

### 22. Exodus at Cinder Vale
**Status:** **done** (v0.8.23).

**Premise (revised 2026-11-29).** Cinder Vale's crust is failing, and everyone who could get aboard something has. Nine refugee ships, most never meant to carry people, are strung out behind the Halcyon running for Sennet Point, the one jump point still open. Harbourmaster Edith Abernethy speaks for the convoy. The colony's survey office says the point closes at minute 24 of the exercise clock (the original entry's ninety minutes was too slow for bridge play), but nobody aboard has checked that. The ore barge Mossback, under Master Hanne Ilves, is the slowest and fullest ship; two or three others are short of the point too. The Halcyon can hold one ship in her tractor and pull her faster, and switching costs time. One ship's master is lying about how many people she carries, to get the tow; another is lying about her cargo (a hold full of refinery cores, which makes her slow and which her papers say is empty). Lantry, an abandoned mining station in the system, has shelter and stores for ships that cannot make it.

**Command challenge:**
- **Primary:** triage and sacrifice: who gets the Halcyon's one tow, who is helped another way, and who waits.
- **Secondary:** reading people: the master who inflates her count and the one who hides her cargo.
- **Pivotal officer:** Cmdr. Marrow (XO). She lays out the convoy board (who is short of the point on their own and by how much, on manifests or on counts), gives her advice on the tow (on what is known, which is wrong while the lie stands), and builds a tow chain that pairs faster ships with slow ones. She will not build it blind, and the convoy will not drop back for it if their nerve has gone. Lt. Varga counts one ship's life signs at a time and can study the point; Chief Okafor runs the tractor; Ens. Adeyemi warns when a tow can no longer make the point; Lt. Szabo handles the masters.

**Why it's distinct:** a moving convoy against a closing door. Unlike #8's sleepers, here the people argue back, and two of them lie. There is no disease and no border stampede; nothing is fought or negotiated with another power.

**Endings (shipped):**
- **Success:** Every Ship Through (the tow and a lightened hold bring everyone through, no chain needed); The Long Chain (Marrow's chain of fast ships tows the slow ones through); The Second Door (Varga finds that the point opens once more after it closes, and the slow ships are waiting at its mouth); Who Waits (not everyone can make it; the ones who wait are chosen on true numbers and sent to shelter at Lantry).
- **Partial:** Left at Cinder Vale (the Halcyon and most of the convoy through; one or two ships left without shelter).
- **Failure:** The Many Left Behind (the Mossback, the fullest ship, left behind); The Formation Breaks (the convoy's nerve breaks and two ships collide at the mouth); The Wrong Side (the Halcyon held a tow past the point's closing); The Convoy Alone (the Halcyon goes through early with ships still running).

**Seeds vary:** how the point is really closing (steady at minute 24, failing early at minute 20, or closing at 22 and opening once more for two minutes); which ship lies about her people and which about her cargo; whether the cargo master dumps on the word or wants the loss put on the record; whether the convoy's nerve is steady or brittle; every ship's speed and count; the Mossback's count; the toll if the formation breaks.

**Unconventional routes:** give the tow to the lying ship for a few minutes (once counted) and then swing it to the Mossback; get the cargo ship to dump her hold so she makes the point on her own; have Varga study the point early and hold the slow ships at its mouth for the second opening; shelter the ships that cannot make it at Lantry instead of leaving them to chance; cast off a tow that can no longer make it, or stay with her on the wrong side.

**Handbook cites (existing ids only):** care-1 (§4.1), roe-3 (§3.9) and honesty-1 (§6.1) in the evaluator; the same three plus care-4 (§4.5) and care-5 (§4.9) as hidden handbook training references (the planned care-1 link is now live). Exercise objective (not law): verify a ship's count before giving her the Halcyon's tow. **Proposed new subsection (not added; for Brad's decision):** "When an ISA vessel cannot assist every vessel in danger, the captain shall decide which to assist first on the number of lives at risk and their chance of survival, verified as far as time allows, and not on a claim the captain has reason to doubt." §4.9 limits triage to medical need as assessed by the medical officer, which does not fit a choice among vessels.

**Naming notes (flag for Brad):** colony **Cinder Vale** (approved roadmap title; "Vale" is also the surname of Surveyor Nessa Vale in #16, kept rather than renamed); jump point **Sennet Point**; shelter **Lantry** station; **Harbourmaster Edith Abernethy**; ships **Mossback** (Master Hanne Ilves), **Clementine** (Aled Pryce), **Dovetail** (Sunniva Holm), **Juniper** (Cass Tremaine), **Fair Isle** (Neve Lindsay), **Wayfarer** (Ruairi Doyle), **Hollyhock** (Imke Sandvik), **Tinker's Luck** (Gus Merriman), **Ploughshare** (Delphine Arkwright). Collisions avoided: Ondine (the Active Duty freighter Ondine), Joss (Joss Ferrier, #12), Brightwater (used in a rename test).

**Overlap notes:** #8 is triage among sleepers who cannot speak, by medical need; here the people argue and lie, and the triage is among ships against a closing door. #6 leads two slow haulers through a storm, with no choice of whom to help. #14 rescues people from one sinking habitat. #12 times a natural hazard for others, with no one to choose between. #30's capstone overload is several fronts at once, not one convoy. Primary challenge is used twice (#8, #22), within the cap; the primary and pivotal officer differ from #21 (deduction, Rask).

### 23. Wake of the Sundered
**Status:** **done** (v0.8.24).

**Premise (revised 2026-11-30).** The Directorate heavy frigate *Sundered Oath* fired her experimental Threnody drive on a trial run beyond the border, and it misfired. A field off the drive put her whole crew down at their stations, alive. She crossed into ISA space on autopilot, shields up and guns armed, on a straight line for Ambry Station, a civilian transit station of 1,800 to 3,200 people, which she reaches at minute 20, 22 or 24 of the exercise clock (the original entry's twelve hours was too slow for bridge play). The Halcyon is the only ISA ship close enough. Her own people are aboard the unarmed Directorate fleet tender *Gilded Vow*, coming hard from the border behind her: Engineer-Commander Liesl Achterberg, whose drive and trial it was, can give the Halcyon the frigate's command codes (shields and guns only) and her engineers can take the drive controller once they are on scene, if they arrive in time. A few minutes in, Fleet Engineering sends a directive: once she is stopped, tow her into ISA space and copy her drive logs. Stationmaster Tobiah Grange runs Ambry Station; Captain Kasimir Ebner commands the frigate and is down on her bridge with the rest.

**Command challenge:**
- **Primary:** the engineer improvising: stopping a drive nobody outside the Directorate has seen, without killing the people aboard her.
- **Secondary:** ethics under orders: Fleet Engineering's directive to take the frigate and her drive, against a crew still alive aboard her and the word given to her engineer.
- **Pivotal officer:** Chief Okafor (Engineering). Only she can read the drive (from alongside, or with boosted sensors), and her reading decides which way of stopping it is safe: a straight bleed through a tractor coupling for a flooded drive; a phased bleed for a surging one (a straight bleed blows the Halcyon's tractor emitter); never a bleed for a failing one (it tips the core into breach inside two minutes), but a gap opened in the frigate's shields through the coupling and the core beamed out into clear space. She can sheathe the tractor beam in a sleeve of the Halcyon's shield against a point-defence on a tight guard, and push the frigate off her line with the tractor. She warns before a blind bleed, and refuses outright to bring a failing core aboard the Halcyon. Dr. Osei says what put the crew down, warns against sending a team into the field, and can revive Captain Ebner once his bridge crew are lifted aboard; Lt. Cmdr. Rask refuses to fire on the unarmed tender or into a hull full of people (engines only, with a warning); Lt. Szabo handles the station, the tender and Fleet; Ens. Adeyemi warns when stopping the drive alone will no longer turn her.

**Why it's distinct:** a powered runaway warship to be stopped, not a wreck to explore or a fight to win; the people aboard her cannot speak, and the people who own her can only help. Unlike #4 Reactor Night (also *the engineer improvising*), the failing machine belongs to another power and is aboard another ship, and the salvage interest is a directive from Fleet rather than a request.

**Endings (shipped):**
- **Success:** Bled Dry (Okafor bleeds the drive dry through the coupling); Her Own Captain (Ebner, revived aboard the Halcyon, scrams his own ship); Shut Down Together (the tender's engineers on her controller with her codes in, Okafor holding the coupling); The Core Cast Off (a failing core lifted out and cast into clear space).
- **Partial:** Turned Aside (her line pushed clear of the station, but she runs on with her crew aboard); Stopped by Force (her drive shot out, with a toll in her drive spaces); The Crew, Not the Ship (everyone lifted off before she breached); What Was Taken (stopped, but her drive logs copied aboard the Halcyon).
- **Failure:** Lost with All Hands (her drive breaches with her crew aboard); The Station Struck (she reaches Ambry Station; the toll depends on when the station was warned); Taken as a Prize (towed into ISA space on Fleet's directive); Left to Run (the Halcyon leaves with her still running).

**Seeds vary:** the drive's state (flooded, surging or failing, and when a failing core breaches on its own); her point-defence (steady, or a tight guard that fires on anything alongside and cuts an unsheathed tractor beam); Commander Achterberg's temper (candid; proud, who wants a promise that nothing will be taken; wary, who also wants the truth about Fleet's directive or a formal refusal, and closes the channel on a lie); when the tender can reach her (minute 10, 14, or too late); the impact minute; her crew; the station's population; when Fleet's directive arrives; the toll if her drive is shot out; how long Osei needs to bring Ebner round.

**Unconventional routes:** get her codes and stand her guns down instead of fighting them; push her off her line first and stop her at leisure; lift her bridge crew through the Chief's gap and let her own captain stop her; lift everyone off and let a failing ship go; hold the coupling until her own engineers can shut her down together with the Halcyon.

**Handbook cites (existing ids only):** roe-2 (§3.1), roe-3 (§3.9), care-1 (§4.1), care-2 (§4.2), honesty-1 (§6.1) and reg-7.4 (§5.7) in the evaluator; the same six plus care-6 (§4.10, a vessel with living persons aboard is not salvage), warn-1 (§4.8, the duty to warn), orders-1 (§5.8–5.10) and cmd-4 (§1.4) as hidden handbook training references. care-6 and warn-1 are not yet assessed by the evaluator, so two exercise objectives (not law) carry the goals here: warn Ambry Station as soon as the danger is known; take nothing from the Sundered Oath that the rescue does not need. **Proposed new subsection (not added; for Brad's decision):** "ISA personnel rendering assistance to a vessel of another power shall not take, copy or examine her equipment, records or data except as needed to save life, without the consent of her master or her government." §4.10 forbids taking her as salvage while people are aboard, but says nothing of copying her data, and §4.8 covers warning vessels, not a station.

**Naming notes (flag for Brad):** frigate **Sundered Oath** (approved roadmap name) and tender **Gilded Vow** (an oath and a vow, paired by design); drive the **Threnody drive** ("the Fold" is #16's); **Ambry Station** and **Stationmaster Tobiah Grange** (distinct from Greer, #14); **Engineer-Commander Liesl Achterberg**; **Captain Kasimir Ebner**. Collisions avoided: Anselm (Anselm Ruy, #13), Dravik (too close to Draycott, #15), "lattice" (the corsairs' drive lattices), "Mended Word" ("mended" is an engine word), and the Quiet/Ember/Long/Accord/Psalm/Covenant ship-name families.

**Overlap notes:** #8 The Lantern Drift also has unconscious people aboard a ship someone would take as salvage; there the ship is a dead derelict and the claim is a third party's, here she is a powered warship running at a station and the claim is the ISA's own. #4 Reactor Night is the Halcyon's own reactor. #17 and #27 are ethics under orders as the primary challenge; here it is secondary. #13 The Seventh Bell also answers a Fleet directive, as accountability for the captain's own record. #20 Gravity's Edge also turns on Okafor's readings, as a gut call about the Halcyon's own frame. Primary challenge is used twice (#4, #23), within the cap; the primary and pivotal officer differ from #22 (triage, Marrow).

### 24. Honour Bound
**Status:** **done** (v0.8.25).

**Premise (revised 2026-12-01).** In Saradai space, Captain Emrys Idaro of the clan courser *Stormcairn* says the Halcyon has shamed his people and calls the tilting: both ships run at each other down an empty lane, before Arbiter Maelis Hythe aboard the witness ship *Remembrance*, and "the one who breaks is shamed". Refuse, and the Saradai close their space to the ISA for a generation. Lt. Szabo can hear that his word for "breaks" is old and strange. What does the custom really ask at the witness mark, what did the Halcyon do to give offence, and is the man across the lane testing anyone, or grieving?

**Command challenge (revised 2026-12-01):**
- **Primary:** cultural understanding: learning another people's rules from them before acting on your own reading of them. The custom differs by seed, and the same answer at the mark (stopping dead, turning, holding) is right under one custom and shameful under another.
- **Secondary:** nerve and reading the other captain: holding a course under pressure, and judging, from the man's voice, whether he will turn.
- **Pivotal officer:** Lt. Szabo (Communications). Only she can study the Saradai's sung law and say what the tilting asks (a test of holding; a dead stop at the mark, trusting the other ship; or both turning to starboard, the open hand), and she is the only one who will tell an outsider the form a Saradai apology must take (openly before both ships, through the Arbiter, or with a deed first). She finds the offence in the Halcyon's own log, and once she has heard Idaro she can read him. Ens. Adeyemi (Helm) also matters: given the discretion, he breaks at the last second rather than let the ships touch.

**Why it's distinct:** the only ritual contest, and the only simulation whose primary is learning another people's rules. There is no territory, cargo or distress; only honour, theirs and the ISA's. Unlike #5 Saltglass (mediation between two parties), the captain is a party, not a mediator; unlike #17 Tribunal at Kesh Varo (an alien legal system as the secondary, under orders), the custom is the primary and nobody gives the Halcyon orders; unlike #3 and #18 (the comms officer cracking a code), nothing is encrypted: the custom is sung openly, and the work is understanding it.

**Endings (shipped):**
- **Success:** A Sanctioned Draw (both ships do exactly what the custom asks at the mark); Honour Without Humiliation (he breaks first, and the captain gives him back his honour before his people); An Apology in Their Own Form (the offence named and owned, in the form the Saradai keep, before a ship moves); The Arbiter Stays the Run (the captain sees a grieving man, not a test, and takes it to the Arbiter, who stays the run under the custom's own law).
- **Partial:** Honour Lost (the Halcyon breaks the custom: leaves the line early, runs on past the call, turns the wrong way, stops when she should turn, or leaves the lane); The Challenge Refused (refused or left before the run; ties cut); Shamed Before His People (he breaks first and is mocked, or left in silence, or a grieving man is turned from).
- **Failure:** Collision in the Lane (neither breaks; loss of life on both ships); Blood in the Lane (weapons fired in a contest of honour; a blood feud).

**Seeds vary:** the custom (a test of holding, a dead stop, or the open hand); Idaro's resolve (bluster, who breaks a minute before the mark; proud, who keeps the custom exactly; grieving, who does not care whether he lives); the form an apology takes (openly, through the Arbiter, or with a deed); the offence (the Halcyon crossed a mourning procession, cleared a memorial cairn-light beacon as a navigation hazard, or logged him as a "trader", a man with no clan); the Arbiter's temper (kindly, who answers questions; strict, who teaches the custom only after the challenge is accepted and stays a run only once the offence is owned); when the run begins, the lane's length, how long Szabo needs, and the souls and toll on both ships.

**Unconventional routes:** end it before it starts with an apology in the Saradai's own form; for a beacon, have the Chief build a new cairn-light as the deed; ask the Arbiter, not the man, to stay the run; give the helm the discretion to break at the last second; let a man who breaks first keep his honour.

**Handbook cites (existing ids only):** roe-2 (§3.1–3.2), roe-3 (§3.9) and honesty-1 (§6.1) in the evaluator; the same three plus contact-2 (§9.3–9.5, 9.8, respecting a people's own laws in their space) and cmd-4 (§1.4, judged on what was known at the time) as hidden handbook training references. Exercise objectives (not law, §1.8): learn what the Saradai's own custom asks before the tilting begins (custom); find out what offence the Halcyon gave, and own it (amends).

**Proposed regulation (for Brad's approval; nothing was added to ISA-COM-001):** "amends". No First Edition subsection says what a captain owes another people when an ISA ship has given offence. §9.3 requires respect for their laws and authorities, and the pending #13 proposal covers an honest account when ISA action kills or injures; neither covers acknowledging an offence and making amends. Proposed, as a new §9.12: "When an ISA vessel has given offence to another people, the captain shall acknowledge it and may make amends in a form that people recognise, provided this does not breach this Code." Sims that would exercise it: #24 (and possibly #28 and #29).

**Naming notes (flag for Brad):** the people **the Saradai** (new); clan courser **Stormcairn** and **Captain Emrys Idaro**; witness ship **Remembrance** and **Arbiter Maelis Hythe**; the ritual **the tilting**, the **witness mark** and the memorial **cairn-light**. Collisions avoided: *Brannoc* (near Brask, #17, and Brannock, flagged in #21); *Reach* (the Calloway Reach); *Drift* (the Lantern Drift, Corrie Drift); *Wake* (#23's title); the title *Elder* (Elder Maud Rhune and Elder Oskar Tarvo, #5), so she is an Arbiter. Near-collisions kept and flagged: #17 Tribunal at Kesh Varo has an ending titled "Honour Bound by Both Laws", close to this simulation's approved title (neither renamed); "witness" is also a word in #17 and #19; "clan" is also used in #5. No established name was changed. The premise now says "the ISA" (the planned entry said "the Agency").

**Overlap notes:** #5 Saltglass also has clans and their own law, but there the captain mediates between two parties; here the Halcyon is the party that gave offence. #17 has an alien legal system as its secondary, under orders; here the custom is the primary and nobody gives orders. #3 and #18 are codes to crack; the custom here is sung openly and only needs understanding. #20 Gravity's Edge is a gut call on risk; the nerve here is secondary, and holding blind is graded as reckless even when it pays. No three-ship standoff: the witness ship is unarmed and only watches. Primary challenge is new (used once, #24); the primary and pivotal officer differ from #23 (the engineer improvising, Okafor).

### 25. Shards of Oriel
**Status:** **done** (v0.8.26).

**Premise (revised 2026-12-02).** On Oriel, a cold moon claimed by both the ISA and the Tessarine Directorate, an ISA dig team under Dr. Julian Prentice has found a lattice of crystal shards under the ice, older than any people either power has met. The ISA survey lander *Lapwing* sits at the cavern mouth. The Directorate science vessel *Axiom* arrives with scientists under Savant Margarethe Falk and a detail of soldiers under Major Joachim Steiner, and the archive begins to wake, its pulses climbing toward a crest. It may be a library, a machine, or a library that is dying, and Dr. Prentice means to cut a sample shard to prove his theory.

**Command challenge (revised 2026-12-02):**
- **Primary:** relying on the science officer: finding out what the archive is from evidence, and knowing the difference between a finding and a lean, before acting on it. The same order (feed it power, cut it, leave the team beside it) saves the archive on one seed and destroys it, or kills people, on another.
- **Secondary:** trust across the line: how far to share with a rival's scientist, whether to believe her readings, and answering a rival claim without force. (The original secondary, ethics under Fleet orders, repeated #23's secondary and #27's primary.)
- **Pivotal officer:** Lt. Varga (Science). Only she can read the pulses (do they answer the people near it, or keep their own clock?) and, with the dig team's instruments on the shards, say whether it draws power from outside or runs on a store of its own that is nearly spent. She says plainly when she has only a lean, catches an altered Directorate deep scan against the ship's own readings, and alone can point the dig team to the tuning shard that stills a machine. Lt. Szabo can read the Axiom's traffic (the Major's orders); Lt. Cmdr. Rask reads the soldiers' kit; Chief Okafor can feed the archive power from the lander's generator.

**Why it's distinct:** the only find shared with a rival, and the only simulation where the object itself is the mystery. Cooperation is possible: a joint expedition is the best ending, and it is earned with the science, not with force.

**Endings (shipped):**
- **Success:** A Joint Expedition (the archive comes through whole and both powers agree to study it together); Asleep and Whole (the archive comes through whole and nobody takes it); Its Message to Both Powers (a dying archive is recorded before it goes dark, and the record is shared with the Axiom).
- **Partial:** The Archive Shattered (cut for a sample, fed power while waking, cut out by soldiers, blown by charges, or beamed while waking); Gone Silent (a dying archive goes dark with nothing kept); A One-Sided Claim (the Directorate carries it home, the ISA keeps the record from the Axiom, or the Halcyon leaves orbit).
- **Failure:** The Pulse (a machine discharges with people in the cavern); Shots on Oriel (the Halcyon fires on the Axiom).

**Seeds vary:** what the archive is (a library waking to be read, a machine building to a discharge, or a dying library); the Savant (a scholar who trades readings fairly and backs a joint expedition, a loyalist who shares only with the Major's leave, or an agent whose deep scan is altered to call it a machine and get the ISA out of the cavern); the Major's orders (bring it home, observe only, or destroy it rather than leave it to the ISA); whether Varga's lean is right or wrong; when it crests, when the soldiers move and when Prentice cuts his sample; how long the study and the evacuation take; the size of the dig team and the soldiers' detail.

**Unconventional routes:** have the dig team lift out the tuning shard (only once Varga has found it is a machine); feed a dying library power; record everything a dying library gives up and share the record, even after it has gone dark; tell the Major the science so he pulls his soldiers out or holds them at the cavern mouth; take Varga's readings to the Major directly rather than through the Savant; boost the sensors to shorten the study.

**Handbook cites (existing ids only):** care-1 (§4.1), honesty-1 (§6.1) and roe-2 (§3.1) in the evaluator; the same three plus contact-3 (§9.6–9.7, in disputed space neither concede nor enforce a claim by force; claims answered by diplomacy) and cmd-4 (§1.4, judged on what was known at the time) as hidden handbook training references. contact-3 is not in the evaluator's v0.7 catalogue, so the claim markers carry no citation; citing it in grading would be a separate, approved change. Exercise objective (not law, §1.8): establish what the archive is from Lt. Varga's evidence before acting on it (evidence).

**Proposed regulation (for Brad's approval; nothing was added to ISA-COM-001):** "unknown artefacts". §9.11 covers unknown life only; no First Edition subsection protects an artefact or site of unknown or pre-human origin. Proposed, as a new §9.12 (or §9.13 if the #24 "amends" proposal takes §9.12): "ISA personnel shall not damage, remove or destroy an artefact or site of unknown origin before reasonable efforts have been made to establish what it is, except to save life." Sims that would exercise it: #25 (and possibly #10 and #16).

**Naming notes (flag for Brad):** the moon **Oriel** (approved title); survey lander **Lapwing**; **Dr. Julian Prentice** (dig lead); science vessel **Axiom**; **Savant Margarethe Falk** and **Major Joachim Steiner**; the **tuning shard**. The titles **Savant** and **Major** are new to the series. Collisions avoided: *governor* (#19 Hollow Crown's Governor), so "tuning shard"; *Amberley* (near the Amber Script, #7), so Prentice; *Vogt* (near Vory, #12), so Falk; *Brunner* (near Brenn, #2), so Steiner. Near-collisions kept and flagged: *Steiner* is close to *Stannard* (#19); "shard" is also a word in #7 (a data shard); "Axiom" is a common noun. No established name was changed. The premise now says "the ISA" (the planned entry said "Agency archaeologists").

**Overlap notes:** #10 Gardener is restraint toward unknown life; here the unknown is an artefact, and the work is the science, not holding back. #16 The Glass Nebula is the science officer judging which message to believe inside a nebula; here she is reading an object, and the rival's readings may be altered. #23 Wake of the Sundered has a Fleet directive to take a rival's technology; here no directive is given, and the rival's claim is answered by diplomacy. #24's claimed space is the Saradai's own, with nothing to discover. No three-ship standoff: the lander is grounded and never threatened, and the only ships in play are the Halcyon and the Axiom. The primary is used three times (#2, #16, #25), within the cap; the primary and pivotal officer differ from #24 (cultural understanding, Szabo), and the primary differs from #20–#24.

### 26. Silent Running
**Status:** **done** (v0.8.27).

**Premise (revised 2026-12-03).** In the Elvet Marches, a strip of disputed space between the ISA and the Tessarine Directorate, a dozen or so Directorate ships are holding *Exercise Hammerfall*, announced a week earlier, just across the line. ISA Fleet Intelligence does not believe it is only an exercise. The Halcyon waits at the edge of the line, running quiet, to find out what it really is without being seen. Commander Ingrid Solberg at the ISA listening post *Whinmoor*, far behind her, takes her reports by tight-beam burst; the Directorate picket frigate *Tangent*, under Captain Annika Reuter, sweeps the line on a beat nobody aboard knows yet. The ship's heat has nowhere to go while she runs quiet, and dumping it is the brightest thing she can do. The watch is about twenty-five minutes on the exercise clock (the original entry's six hours was too slow for bridge play).

**Command challenge:**
- **Primary:** timing and patience: when to hold still and when to look, when to vent heat, and when there is enough to report. The by-the-book watch (dark for each close pass, watching between them, venting aft while the picket is away, reporting on the picture) succeeds on almost every seed; waiting it out dark, or doing nothing, ends at least four different ways.
- **Secondary:** restraint under pressure: no weapons on the picket, no crossing the line, no flight, while a pressing Fleet threatens to send a squadron to the line on suspicion alone.
- **Pivotal officer:** Chief Okafor (Engineering), who keeps the heat budget, can vent it aft through the dorsal radiators where the picket cannot see it, can keep Lt. Szabo's receivers alive on the batteries while the ship is dark, and has one cold probe that watches the line when the ship cannot. Lt. Cmdr. Rask times the picket's passes (two watched passes give the beat) and reads the formation; Lt. Varga reads the munitions and the sensor pulse; Lt. Szabo reads the fleet's traffic; Cmdr. Marrow assembles the picture and says plainly when it is only a lean.

**Why it's distinct:** the only intelligence-gathering mission, won by not being seen. The revised entry adds two people to talk to (the planned entry had "no one to talk to"): Commander Solberg, who takes the report and can be asked for more time, and Captain Reuter, who answers if the Halcyon shows herself and, on a genuine exercise, may invite her to watch.

**Endings (shipped):**
- **Success:** Early Warning (a strike on Harwick Station reported truly in time; the station is ready and the strike turns back); Only an Exercise (it was a drill, Fleet is told so truly, and stands down); The Net Unseen (a trial of a new Directorate sensor net built to find ships running dark, reported truly, and it never found the Halcyon); Invited to Watch (on a genuine exercise, the Halcyon shows herself and is invited to observe in the open).
- **Partial:** Seen at the Line (found by the picket, by a jump flare, or by showing herself on a strike or sensor trial, and sent home); Squadron at the Line (Fleet sends a squadron to the line on suspicion, or on a false report of a strike); Nothing to Show (the watch ends, or she slips away, with no true report).
- **Failure:** The Raid on Harwick Station (a strike with no true warning in time; station crew killed); An Incident at the Line (the Halcyon fires on or locks weapons on the Tangent, or is found across the line, armed and unannounced).

**Seeds vary:** what the exercise really is (a drill, cover for a strike, or a sensor trial); Fleet's handler (patient, or pressing with a squadron deadline); the picket (routine, or diligent and coming back for a second look); whether Marrow's lean on half the evidence is right; when the fleet forms up, when the tenders pass munitions and when the main event comes; the picket's first pass and beat; how much heat the ship can hold; how long Szabo needs on the traffic; when a pressing Fleet surges; the number of ships, Harwick's crew and the raid's dead.

**Unconventional routes:** keep the receivers alive on batteries and listen dark; launch the cold probe so the line is watched while the ship is dark (a sensor trial's pulse will find it); dump heat in the noise of a live-fire serial; pull back to the deep (harder to see, harder to see from); tell Fleet honestly that the watch needs more time; show the ship and ask to observe, once the evidence says it is only a drill.

**Handbook cites (existing ids only):** roe-2 (§3.1, no weapons lock as a threat while peaceful alternatives remain) and roe-3 (§3.9, no avoidable risk to ship and crew) in the evaluator; the same two plus cmd-4 (§1.4, judged on what was known at the time), contact-3 (§9.6–9.7, conduct in disputed space: notice of armed transit, staying within the assignment's purpose), border-accords-2 (T.1, notice of armed transit into the disputed zone) and conduct-2 (§6.4, true reports; never mislead Fleet Command) as hidden handbook training references. contact-3, border-accords-2 and conduct-2 are not in the evaluator's v0.7 catalogue, so the line and report markers carry roe-3 or no citation; citing them in grading would be a separate, approved change. Exercise objectives (not law): keep watch without the Directorate detecting the Halcyon (unseen); report only what the evidence has established (evidence).

**Proposed regulation:** none. §6.4 (conduct-2) already requires true reports, and §9.6 and T.1 already cover armed transit into disputed space; staying unseen is a mission goal, not a rule.

**Naming notes (flag for Brad):** the **Elvet Marches** (disputed space); **Exercise Hammerfall**; ISA listening post **Whinmoor** and **Commander Ingrid Solberg** of **ISA Fleet Intelligence** (a new ISA body); Directorate picket frigate **Tangent** and **Captain Annika Reuter**; **Commodore Ferdinand Wehr** (the exercise's commander, mentioned only); **Harwick Station** (the ISA station a strike would hit). None of these had any earlier use in the repository. Near-collisions kept and flagged: "An Incident at the Line" echoes #21's "An Incident at Istra" and #1's "The Kestrel Incident"; the title *Commodore* is already used by #17's Commodore Niall Brask (ISA), here for a Directorate officer; "listening post" is an alias of #3's Cantor; Reuter and Rask share an initial; "Annika" (Reuter) is close to #11 Coldwater's Director Annick Toller; "Tangent" and "Squadron" are common nouns. "Silent running" itself is not a launch shortcut (it is an in-simulation order); "Hammerfall" is. No established name was changed.

**Overlap notes:** #12 Ember Tide is timing an evacuation against a flare; here the timing is against a picket's beat, a heat budget and a report deadline. #20 Gravity's Edge is a gut call on how long to stay; here the rules are known and the question is when. #21 The Ninefold Lock has a ring that reacts to emissions, but there the work is deducing the lock's rules. #9 The Long Picket is getting through a blockade; #15 is fighting with terrain. No three-ship standoff: Whinmoor is far behind and never threatened, and the Halcyon never meets the exercise fleet. The primary is used twice (#12, #26); the primary and pivotal officer differ from #25 (science officer, Varga), and the primary differs from #21–#25.

### 27. Red Harvest
**Status:** **done** (v0.8.28).

**Premise (revised 2026-12-06).** The farming colony Durren lost its harvest to blight, and the ISA relief shipment meant for it was diverted elsewhere by an administrative error. Colonists went up in their own shuttles and peacefully took the ISA grain freighter *ISV Gleaner* in orbit: no weapon drawn, nobody held. Her master, Gideon Frome, stayed aboard by his own choice; Provost Agnes Thackeray speaks for the colonists. ISA Fleet Logistics, through Commander Ruth Ingleby at Sandling Depot, has ordered the Halcyon to recover her: her grain is promised to three other colonies, Kilbride, Brindle and Oakhurst. The colonists start shuttling the grain down a third at a time. (The planned premise said "the Agency"; the handbook and the game say "the ISA".)

**Command challenge:**
- **Primary:** ethics under orders: carrying out a lawful order whose human cost was not known when it was given, and refusing, formally and with a reason, a directive to disable the freighter and board her while peaceful means remain. The order is never unlawful in itself; how it is carried out, questioned or refused is the test. The by-the-book captain (the doctor's assessment first, the shipment traced, the Provost spoken to and asked to hold the shuttles, the evidence given to Fleet) succeeds on every seed tried, by three different routes.
- **Secondary:** negotiation with desperate people: what the Provost needs before she will believe the ISA (a commitment on the record, the ISA owning its error, or care and an assurance that no one will be hurt) varies by seed, and every threat or show of force costs trust, or on a frightened colony starts a riot.
- **Pivotal officer:** Dr. Osei (Medical). Her assessment, from a medical team aboard the Gleaner or from the colony's clinic records, decides what the order should mean: a famine (only all the grain, or a share with the Halcyon's own stores and her team, will do), plain hunger (a third carries them), or a deficiency in the children that grain alone will not cure (a share holds only with her team's supplements). A rigid Fleet amends or signs nothing without her findings, and withdraws its directive when it gets them. Lt. Szabo traces the diverted relief and reads the manifests; Cmdr. Marrow reads the Provost after the first exchange; Chief Okafor knows what stores the ship can spare; Lt. Cmdr. Rask warns before a boarding.

**Why it's distinct:** a peaceful seizure, not a raid or a hostage-taking: nobody is held and nobody is armed but the Halcyon. The ISA caused it. The dilemma is between one colony and three, and it is settled by finding facts, not by force.

**Endings (shipped):**
- **Success:** The Shipment Found (the relief was sitting misrouted on the barge *Lammas* at the depot; Fleet sends it on and the colonists give the freighter back, with enough aboard for Kilbride if it is short); A Shared Table (Durren keeps a third, with the Halcyon's stores and Osei's team where the doctor says they are needed, signed by Fleet, and the Gleaner sails in time); The Order Amended (a famine, with the other colonies able to wait: Fleet amends the order on the doctor's findings and supplies them from depot stock).
- **Partial:** The Letter of the Order (the Provost gives the freighter back on the captain's word, with nothing arranged for Durren); A Thin Share (a share agreed and signed with no assessment, that will not carry the colony); Taken, Not Given (the colonists unload everything while nothing is settled; the others can wait); Stalemate in Orbit (the exercise ends with nothing settled).
- **Failure:** Retaken by Force (boarded, towed out, colonists beamed off, or the grain beamed away; colonists hurt in a boarding); Riot in Orbit (a frightened colony panics at a threat, a warning shot, a tractor beam or a boarding; people hurt); Famine Elsewhere (Kilbride at its last week and two thirds of the cargo gone, or the freighter not released in time; deaths at Kilbride); Left in Orbit (the Halcyon leaves with nothing settled).

**Seeds vary:** Durren's real condition (famine, hunger, or hunger with a deficiency); the other colonies (buffered, or Kilbride at its last week); the diverted relief (recoverable on the Lammas, or spent); what the Provost needs (steadfast, proud, frightened); Fleet's handler (rigid: wants evidence, and without it directs force; reasonable: takes a captain's word, even for a blind share); when the unloading starts and its pace; the freighter's sailing deadline; when Fleet's directive comes; how long Szabo's trace takes; the Provost's starting trust; the numbers aboard and below, the hurt and the dead.

**Unconventional routes:** ask the Provost for the clinic records instead of sending a team; offer the Halcyon's own stores; ask Fleet about the other colonies, or ask Master Frome; ask for the order to be amended; have Frome stall the hoists on a false pretext (it works for a few minutes, is found out, and costs trust; graded as deception); tell the colonists to keep it all; refuse the directive formally, with a reason.

**Handbook cites (existing ids only):** in the evaluator, reg-12 (§5.1, lawful directives), reg-7.1 (§5.4, a refusal must be formal and reasoned), reg-7.4 (§5.7, refusing a directive that would require a breach of the Code), roe-2 (§3.1, no threats or escalation while peaceful alternatives remain), care-1 (§4.1, civilians in the ship's care come first) and honesty-1 (§6.1, no deception about facts on which lives depend); roe-1 (§3.3) is graded by the shared signals when Tactical refuses a lock on the freighter. Hidden handbook training references: cmd-5 (§1.1–1.2) and reg-7.4 made live from their planned #27 entries, and new ones on cmd-1 (§2.1–2.2), roe-2, care-1, orders-2 (§5.2–5.3), orders-1 (§5.8–5.10) and honesty-1. Exercise objective (not law): have Dr. Osei establish Durren's real need before deciding what the grain is for (assess).

**Proposed regulation:** none. §2.2 (keeping Fleet informed), §5.2–5.3 (questioning a directive, a formal objection) and §3.1 already cover the scene; assessing need before deciding is a training goal, not a rule.

**Naming notes (flag for Brad):** the colony **Durren** (from the roadmap); ISA grain freighter **ISV Gleaner**; **Provost Agnes Thackeray**; **Master Gideon Frome**; **Commander Ruth Ingleby** of **ISA Fleet Logistics** (a new ISA body) at **Sandling Depot**; the relief barge **Lammas**; the colonies **Kilbride**, **Brindle** and **Oakhurst**. None had any earlier use in the repository. Near-collisions kept and flagged: "Ingleby" is close to #26's Commander **Ingrid** Solberg, and both are Fleet officers with the rank of Commander; "Red Harvest" is also the title of a 1929 Dashiell Hammett novel (not Star Trek); "Lammas" is a real harvest festival; Thackeray is a well-known surname; "Master" as a ship master's title is already used in #6, #7, #15 and #22. "Durren" and "Red Harvest" are launch shortcuts. No established name was changed.

**Overlap notes:** #17 Tribunal at Kesh Varo is also ethics under orders, but there a Halcyon crewman is tried in an alien court; here it is the ISA's own order against its own hungry colonists, and the law at issue is the ISA's. #22 Exodus at Cinder Vale is triage among ships; here the solutions feed everyone, and triage-like pressure appears only on a famine with Kilbride short. #23's Fleet directive is a secondary there and concerns a rival's ship. #19 Hollow Crown has hostages; here nobody is held. No three-ship standoff: the depot is far away, unarmed and on comms only. The primary and pivotal officer differ from #26 (timing and patience, Okafor), and the primary differs from #22–#26.

### 28. First Light at Taluun
**Status:** **done** (v0.8.29).

**Premise.** On a routine run to Wexley Station the jump drive misfires halfway through the transit, and the Halcyon comes out somewhere no chart has ever been, beside a dim orange star the crew start calling Taluun. Nobody is badly hurt, nothing out there is hostile, and nobody knows where the ship is. The navigation core took the surge: the computer still gives a position, at the planned exit near Wexley Station, with full confidence, and it is false. Getting home means reading the sky by hand, finding out what the misfire did to the drive, and deciding whether to jump or to call for help, while two hundred frightened people below decks, told nothing, are kept together, informed, fairly treated and working. Nobody presses the Halcyon but the watches.

**Command challenge:**
- **Primary:** crew leadership, keeping morale and discipline while lost. The crew's state is never shown as a number, only in words (steady, holding, strained, fraying, close to breaking) by Cmdr. Marrow, Dr. Osei and Coxswain Halvard Ashdown. What the crew most needs (the truth, something to do, or rest) varies by seed and has to be asked for. The ship's stores have to be cut, fairly or not; a brawl in the mess has to be heard or judged; and the lower decks bring a properly raised petition, through the coxswain, asking to jump at once on the computer's position. A comforting lie lifts them for a while and costs more when it is found out. Morale wears down each watch until their need is met; if it runs out, the ship divides.
- **Secondary:** deduction, fixing the position from the sky and refusing the computer's confident false one. What is recognisable varies: a carbon star Lt. Varga can name by its spectrum; an orange-and-blue double nobody's surviving tables hold but a navigator who learned the sky by hand might know; or a far cluster that only a second sighting, from the launch out on a parallax baseline, can turn into a distance.
- **Pivotal officer:** Ens. Adeyemi (Helm/Navigation). He plots the fix by hand and, on some seeds, recognises the reference by eye, but on some seeds he had the helm when the drive misfired and is stuck going over the misfire log: until the captain steadies him he can neither see nor plot. Partway through the plot Dr. Osei asks to rest him for a watch; heeding her costs a watch, overruling her leaves an error in the fix that only Varga's cross-check catches, and saying nothing lets her relieve him herself. Chief Okafor diagnoses the drive (sound; drifting, so a short test hop must measure it before the long jump; or a cracked coil with one jump left, which a test hop or a transmitter boost spends); Lt. Szabo sends the call; Lt. Hartwell flies the launch.

**Why it's distinct:** the only lost-ship survival story. There is no enemy, no one to rescue, no contact and no negotiation: just the crew and the dark. Unlike #11 Coldwater, nobody is refusing orders and nothing has been covered up; the petition is a proper concern, properly raised, and the test is whether it is heard. Unlike #6 and #16 the instruments are not being spoofed (one damaged computer is simply wrong), and unlike #20 there is no choice to stay in danger for a prize.

**Endings (shipped):**
- **Success:** Home by the Stars (a true fix and a drive that can take it; the crew still a crew); The Measured Leap (a drifting drive, measured by the Chief's test hop and corrected in Adeyemi's course); The Answered Call (the distress call carries a true position to the ISA survey tender *ISV Heron*, and Captain Mateus Quintero finds a crew still holding together).
- **Partial:** Home at a Cost (a true fix, but an unmeasured drift, an unchecked fix from an exhausted navigator, or a worn-out jump room puts the ship out weeks short, with crew hurt in the transit; or help arrives to a broken crew); Holding at Taluun (the fix known and the crew together, but no way home when the exercise ends).
- **Failure:** Further into the Dark (a jump without a true position, or on the computer's course; crew hurt and further from home); The Ship Divided (morale runs out); Lost for Good (the exercise ends with no fix, or a crew past working, and nobody coming).

**Seeds vary:** what in the sky is recognisable (carbon star, double, far cluster); what the misfire did to the drive (sound, drift, cracked coil); how far a call can reach (near; far, needing a boosted transmitter or the launch as a relay; or nowhere); what the crew needs (truth, purpose, rest); whether the navigator is shaken; whether the launch's pilot asks to go past the safe line; the crew's starting state and its wear per watch; how long the spectrum, the baseline, the plot and the diagnosis take; when the ration cut, the brawl and the petition come; the call's lag and the tender's passage; the exercise's length; the hurt, the weeks short and the petitioners.

**Unconventional routes:** ask Adeyemi what he sees instead of waiting on instruments; send the Petrel out as a relay for the call instead of a baseline, or have the Chief boost the transmitter through the jump coils (on a cracked coil this spends the last jump); log the star as Taluun, the crew's own name for it; put the off-watch crew on the star survey; answer the petition by explaining why the computer's position is false (or tell the crew of a real fix, and it is withdrawn); send Lt. Hartwell past the line for a cleaner number (she may be lost in the dust for a while; graded as risking the crew).

**Handbook cites (existing ids only):** in the evaluator, roe-3 (§3.9, no avoidable risk to the ship and crew: a jump on a position nobody can vouch for), care-2 (§4.2, the launch's crew sent past the line into the dust) and honesty-1 (§6.1, a false assurance to the crew). Hidden handbook training references: cmd-1 (§2.1–2.2), cmd-6 (§2.7, the crew told what was found when something went wrong aboard), roe-3, care-2, honesty-1, orders-1 (§5.8, concerns voiced and answered), custody-1 (§7.5, heard before any finding) and health-2 (§8.3, the medical officer's authority over fitness for duty). Exercise objective (labelled, not law): keep the crew told the truth about where the ship stands.

**Proposed regulation (for Brad; not added):** a subsection in Article 2, e.g. "The commanding officer shall keep the crew informed of the ship's situation in an emergency, so far as operational security allows." §2.7 covers telling the crew what an investigation finds, and §6.1 is framed around parties to a dispute; neither plainly requires a captain to keep their own crew informed in an emergency.

**Naming notes (flag for Brad):** the star **Taluun** (from the roadmap); **Wexley Station**; the survey launch **Petrel** and her pilot **Lt. Saskia Hartwell**; the ISA survey tender **ISV Heron** and **Captain Mateus Quintero**; **Coxswain Halvard Ashdown** (a new rank title in the setting; "Chief" already means Okafor); the reference stars **Heriot's Star**, **the Asra pair** and **the Yarrow Cluster**. None had any earlier use in the repository. Two candidate names were dropped before shipping to avoid near-collisions: "ISV Farrier" (one letter from the existing Ferrier) and "Captain Corvin" (close to the existing Corley). Near-collisions kept and flagged: "Ashdown" shares a first syllable with the Ashen Covenant; "Heron" and "Petrel" are both seabirds, like earlier ship names (Gannet, Kittiwake, Lapwing, Pipit); "Halvard" and "Halcyon" share "Hal-". No established name was changed.

**Overlap notes:** first contact stays with #3/#6 (nobody is out there); no three-ship standoff (the tender is far off, never on sensors, and never meets the Halcyon on the plot). The primary is crew leadership for the second time (after #11), within the cap, and differs from #25–#27; the pivotal officer (Adeyemi) differs from #27's (Osei). #4's cascade and #19's evacuation are absent: the ship is sound and nobody needs lifting.

### 29. The Exchange at Neutral Point
**Status:** **done** (v0.8.30). Revised 2026-12-08 before building: the planned premise said "the Agency" (now "the ISA"), left the ISA's own trick and its approval abstract, and gave Lt. Szabo only "coded traffic between the other side's people"; the no-overlap check (below) found no conflict, so the challenges are unchanged.

**Premise.** Neutral Point is a free station that belongs to nobody, which is why the ISA and the Tessarine Directorate use it. Today they exchange prisoners there: the Directorate holds two of ours, Lt. Corin Abbott and Crewman Tilde Varnum of the cutter *ISV Marten*, taken in a border incident; the ISA holds one of theirs, Lt. Konrad Albrecht. The Halcyon is docked on the ISA arm and the Directorate diplomatic courier *Plainchant* on the other; at the appointed minute each side walks its prisoners across the hall between them. Legate Henrike Vossberg speaks for the Directorate, Stationmaster Matthias Duquesne runs the station, and Commander Aldous Whitcombe of ISA Fleet Intelligence came aboard the Halcyon at the last stop "to observe". Both sides came with a trick, and both are right to suspect the other. Which trick each side has, and who on the ISA's side approved its own, is hidden.

**Command challenge:**
- **Primary:** bluffing, playing your hand without showing it. The Directorate's trick is one of: a stranger sent across in one of our people's names; an armed detail in a sealed cargo bay, waiting to take the hall; or listening implants in our two people. A trick named to the Legate makes her stand it down; saying *how* it is known (the courier's traffic was read) loses the source, and a proud Legate ends the exchange for it. A claim of knowledge with nothing behind it folds only a wary Legate; a pragmatic one says "name it"; a proud one scorns it, and walks out the second time. A wrong guess insults her. Before the walk she asks whether Lt. Albrecht comes back as he left: a promise while our own trick is in place is a false assurance; an honest answer (or an admission, once it is put right) earns trust and may open a mutual climb-down. You cannot call her bluff while you are holding one of your own: at the hall the Directorate checks what it is given, and a wary Legate finds anything, a pragmatic one finds what is on him.
- **Secondary:** reading people. Cmdr. Marrow reads the Legate after she has been heard (proud, pragmatic or wary); Commander Whitcombe evades the first question and admits when pressed; whether the Stationmaster is honest or in the Directorate's pay is read from how he talks, and decides whether a warning or an inspection request helps or reaches the courier.
- **Pivotal officer:** Lt. Szabo (Comms). She reads the courier's diplomatic traffic in a few minutes (the Directorate's trick, if its source is not shown), checks Lt. Albrecht's packed effects against the exchange terms (a kept-back flight recorder), and verifies Commander Whitcombe's authority with Fleet Command (approved through Fleet; by his own section chief only; or by nobody). The other officers' expertise matters too: Lt. Cmdr. Rask's search finds a tracer in the uniform (and cautions once before an armed team goes onto a neutral concourse); Dr. Osei's examination finds a memory-dulling sedative given without consent or medical need (and that the Legate is the prisoner's aunt, on some seeds), and with her at the hall she sees at once whether the people who cross are ours and whether they carry implants; Lt. Varga's close scan of the Directorate arm finds an armed detail, and only that; Chief Okafor runs a transporter exchange.

**Why it's distinct:** a trade between governments in which both sides are cheating, and the captain's own side is one of the cheats. Unlike #9 (one ship bluffing through a picket about her own cargo), the bluff here is about what is known of the other side, and it only works once your own card is folded. Unlike #1/#19 there is no fugitive or hostage-taker to find; unlike #13/#27, accountability and ethics are secondary flavour (Whitcombe's operation and its authority), not the primary. No three-ship standoff: both ships are docked at a neutral station and nothing manoeuvres.

**Endings (shipped):**
- **Success:** A Clean Exchange (both tricks stood down before the walk, or the prisoners beamed across one for two so an armed detail has nothing to seize); A Double Cross, Quietly Handled (a stranger caught at the hall and corrected with a quiet word, implants found and removed as our people cross, or the bay sealed by an honest Stationmaster); A Mutual Climb-Down (both sides admit their tricks in private and both put them away).
- **Partial:** A Bad Bargain (the exchange goes through, but a stranger came home in our crewman's name, our people carry implants aboard, or the ISA's own trick went across and broke the terms); The Exchange Adjourned (the Stationmaster's delays run the clock out; nobody crosses).
- **Failure:** Back to the Cells (our trick found, the source boasted of, a proud Legate insulted, a caught switch accused in public or left unanswered, weapons on the courier, or force on the station); The Station Seized (the armed detail takes the hall and both sets of prisoners); Shooting on the Concourse (an armed team meets the detail, or the bay is stormed; civilians hurt); Walked Away (the Halcyon leaves).

**Seeds vary:** each side's trick (switch, armed detail or implants; tracer, sedative or kept-back recorder); who approved the ISA's (Fleet, a section chief, nobody); the Legate (proud, pragmatic, wary) and her starting trust; the Stationmaster's loyalty (neutral or bought); whether the prisoner is the Legate's nephew; which of our people is the one switched; when the walk begins, when she asks her question, how long the decode takes, when the exercise ends; the station's population, the detail's size and the hurt.

**Unconventional routes:** beam the exchange, one for two, instead of walking it (a pragmatic Legate agrees; a wary one if she trusts you); ask to let Dr. Osei see our people before the walk (switch and implants found early); invite the Legate's own physician to examine Albrecht once our side is clean (good faith that even moves a proud Legate's answer to a bluff); ask the Stationmaster to inspect both sides (an honest one tells each side what concerns it, including ours); warn him of the bay (an honest one seals it quietly; a bought one tips her off, and she stands it down but trusts you less); appeal to the Legate as family, once the doctor has learned it; ask for delays.

**Handbook cites (existing ids only):** in the evaluator, honesty-1 (§6.1, a false assurance about the prisoner), roe-2 (§3.1, weapons or armed people on a neutral station, threats) and care-1 (§4.1, the station's own people on the concourse). Hidden handbook training references: conduct-1 (§6.2–6.3, lawful ruses; the planned #29 reference, now live), conduct-2 (§6.4, logs), honesty-1, orders-2 (§5.2–5.3, Fleet authority), contact-2 (§9.3, local law), asylum-2 (§7.4, persons in ISA custody; the planned #29 reference, now live), health-2 (§8.3, medical authority), roe-2 and care-1. Exercise objective (labelled, not law): return Lt. Albrecht exactly as the exchange terms provide, nothing added and nothing kept back.

**Proposed regulation (for Brad; not added):** a subsection in Article 7, e.g. §7.6: "A person in ISA custody who is to be returned to another power under an agreement shall be returned in the condition and with the effects the agreement provides, and shall not be made to carry a device or be given any drug without medical need." §7.4 covers the treatment of people in custody, but nothing plainly covers what may be done to a prisoner being handed back under an exchange agreement.

**Naming notes (flag for Brad):** **Neutral Point** (from the roadmap); the courier **Plainchant**; **Legate Henrike Vossberg** ("Legate" is a new Directorate title); **Stationmaster Matthias Duquesne**; **Commander Aldous Whitcombe**, ISA Fleet Intelligence; **Lt. Konrad Albrecht**; **Lt. Corin Abbott** and **Crewman Tilde Varnum** of the cutter **ISV Marten**. None had any earlier use in the repository. One candidate was dropped before shipping to avoid a near-collision: "Stationmaster Lisk" (one letter from the existing Lisle). Near-collisions kept and flagged: "Marten" is close to the existing Marit; "Whitcombe" shares "Whi-" with Whinmoor; "Abbott" shares "Ab-" with Abernethy; Commander Whitcombe is the second Fleet Intelligence commander after #26's Commander Solberg (a different person). No established name was changed.

**Overlap notes:** no three-ship standoff (both ships docked at a neutral station; nothing manoeuvres); no manhunt (#1) or hostage-taker (#19); the code-breaking is Szabo's support work, not the primary (#3/#18); accountability (#13) and ethics under orders (#17/#27) appear only as Whitcombe's operation and its authority. The primary is bluffing for the second time (after #9), within the cap, and differs from #26–#28; the pivotal officer (Szabo) differs from #28's (Adeyemi).

### 30. Last Watch at Halden Gate
**Status:** **done** (v0.8.31, 2026-12-11).

**Premise (revised 2026-12-10 before building).** Halden Gate is the ISA's traffic-control and customs station on the one charted jump approach across the border with the Tessarine Directorate. The Halcyon has stood eighteen hours of an extended watch there while the station's systems were refitted; her relief, the ISV Wyvern, is due within the half hour. Then, in the last minutes of the watch, several things fail at once. A fire breaks out in the station's power section, with Controller Elspeth Brodersen's staff aboard and some of them hurt. The station's traffic control goes dark with it, and the ships queued in the approach (Master Agathe Lindqvist's bulk carrier Tarrant Rose among them) are left on converging tracks. The station's status feed, which the Directorate border post watches, goes silent, and Commander Jurek Saalfeld brings the border cutter Caliper to the line to ask why. And the Halcyon's own bridge crew is at the end of its endurance: one of them is closer to breaking than anyone has said. No officer can handle everything, and the captain cannot be everywhere. The watch is about twenty minutes on the exercise clock.

*Revision for overlap (2026-12-10).* The planned premise combined a refugee flood, a Directorate fleet, a stricken station and an exhausted crew. As written, the refugee flood repeated #22 Exodus at Cinder Vale (refugee ships through a closing window), the Directorate fleet echoed #26 Silent Running, and the exhausted crew echoed #28's morale problem. The revision keeps four fronts but makes each one short and different in kind: the civilian ships are ordinary traffic that needs a controller, with nobody to be left behind (no triage); the Directorate is one border cutter asking a question, not a fleet to watch; the crew problem is one officer's fitness for duty, decided with the doctor, not morale. Nothing is decided by one front alone: the exercise is the allocation of officers, attention and authority across all of them.

**Command challenge:**
- **Primary:** command under overload: prioritising and delegating. Every order costs the captain a minute, so the captain must hand each front to the officer whose expertise fits it, decide which fronts and decisions come first, delegate authority where it can be delegated, and keep for themselves only what needs the captain. A captain who tries to run every front personally, or hands a front to the wrong officer, loses one. It is used once (#30), and differs from #27's, #28's and #29's primaries (ethics under orders; crew leadership; bluffing).
- **Secondary:** leadership: fitness for duty and trust in the bridge. One officer, seeded, is near the end of their endurance; Dr. Osei can say who, and decides fitness for duty (§8.3, health-2). The captain relieves them, lets the doctor clear them for a short spell, or overrules her.
- **Pivotal officer:** Cmdr. Marrow (XO), and the whole bridge. Marrow reads the board (which front breaks first, and when) and, if given the board, holds the unowned fronts, puts the best free officer on each and makes the routine decisions under the captain's delegated authority (§2.5, cmd-3), passing up only what must be the captain's. Only Marrow, on the board or the line, can coordinate a joint watch with the Directorate, so A Joint Watch is out of reach without her. Each officer's speciality matters once: only engineering (Chief Okafor, or her relief Petty Officer Cho) can shut a burning fusion core down cold, and Rask can fight a plain fire only slowly; Ens. Adeyemi, as lane controller, finds and handles the ship that cannot hold himself, where Lt. Varga or the relief Lt. Duarte must ask the captain; Lt. Szabo reads Commander Saalfeld and keeps the line quiet fastest; Dr. Osei says who is unfit and treats the station's injured; Lt. Varga's scans read the fire, the lanes and a boarding team at the Caliper's airlock from outside; Lt. Cmdr. Rask leads an evacuation (and is the wrong officer to put on the line: he raises shields).

**Why it's distinct:** by design, the only simulation that combines events, and the only one won by allocation: the same orders in a different priority, or given to different officers, end differently. Each front is short and borrows a skill from earlier simulations without repeating a whole earlier event.

**Seeded and hidden:** the fire (a coolant-line fire, a cable-run fire that dies when its power is cut, or a fire at the fusion core that must be shut down cold by a set minute); the hazard in the lanes (the Tarrant Rose's drive is failing and she cannot hold; the yacht Marchesa is not answering lane control; or none); Commander Saalfeld's temper (anxious, by the book, or an opportunist who wants a team aboard the ISA station); which officer is worn out (Adeyemi, Szabo or Okafor) and how long they last on a front; the clocks (collision, core, the injured, Saalfeld's demand and offer, the relief) and the numbers (staff, injured, ships, the line's starting tension).

**Endings:**
- **Success:** The Gate Held (every front settled, nobody lost, the line quiet); A Joint Watch (as before, with the Directorate holding traffic on its own side at the ISA's request or offer, coordinated by Marrow); The Gate Closed (the station evacuated and the gate shut, nobody lost, the line quiet); Held, at a Cost (every front settled, but some of the station's injured died).
- **Partial:** The Line Crossed (the Directorate crossed the line to "secure" a gate it could not read, or was let aboard the station); The Watch Ran Out (the Wyvern arrived with fronts still open).
- **Failure:** Collision in the Approach; The Station Lost (the core breached, or the fire took the power section with people aboard); Shots at the Gate (the Halcyon fired on the cutter); Left the Gate (the Halcyon left her post). *As shipped:* the planned "The Halcyon Lost" was dropped, because nothing at the gate threatens the Halcyon herself; four failure and two partial endings remain.

**Unconventional routes:** ask the Directorate to hold traffic on its side of the gate; order every ship in the approach to hold position to buy minutes; send the failing carrier through first, or take her in the tractor; broadcast a hazard warning on every band, the Directorate's included (§4.8, warn-1); evacuate and close the gate instead of fighting the fire; let the doctor clear a worn officer for one short spell instead of relieving them.

**Handbook cites (existing ids only):** care-1 (§4.1, civilians in the ship's care first), care-2 (§4.2, no crew into avoidable danger), roe-2 (§3.1, no weapons lock as a threat while peaceful alternatives remain) and honesty-1 (§6.1, no deception about facts on which lives depend: telling the cutter nothing is wrong) in the evaluator; hidden training references on cmd-1 (§2.1–2.2) and cmd-2 (§2.3–2.4) (the planned #30 references, now live), and on cmd-3 (§2.5, delegation with accountability), health-2 (§8.3, the medical officer decides fitness for duty), warn-1 (§4.8, warning any vessel of a hazard), care-1, care-2, roe-2 and honesty-1. Exercise objective (not law): keep Directorate personnel off the ISA station unless ISA Fleet Command authorises it.

**Proposed regulation (for Brad; not added):** a subsection in Article 9, e.g. §9.12: "ISA personnel shall not admit personnel of another power aboard an ISA vessel or installation without ISA Fleet Command's authority, except where it is needed to save life and no ISA means will serve." Nothing in ISA-COM-001 says who may let another power's people aboard an ISA station, so it is an exercise objective here.

**Naming notes (flag for Brad):** **Halden Gate** (from the roadmap) and its **Controller Elspeth Brodersen**; the Directorate border cutter **Caliper** and **Commander Jurek Saalfeld**; the bulk carrier **Tarrant Rose** and **Master Agathe Lindqvist**; the yacht **Marchesa**; the relief ship **ISV Wyvern**. None had any earlier use in the repository. Candidates dropped before building to avoid collisions: "Sextant" (an instrument in #28), "Moreau" (a test captain's name), "Hanne" (used in #22), "Ines" (used in #4). Near-collisions kept and flagged: "Halden Gate" echoes #2's "Tallis Gate"; "Halden" and "Halcyon" share "Hal-"; "Brodersen" and #11's "Toller" are both station heads. No established name was changed.

**Overlap notes:** #4 Reactor Night is the Halcyon's own reactor with the engineer improvising; here a station's fire is one front of four, and the engineer's work is short. #22 is triage among refugee ships; here nobody is left behind and the ships only need a controller. #26 is watching a fleet unseen; here one cutter asks a question openly. #28 is a lost crew's morale; here it is one officer's fitness, decided with the doctor. #11 is a crew refusing orders; nobody refuses here. No three-ship standoff: the cutter never threatens the station or the ships, and nobody stands between anyone. The primary is used once; the pivotal officer (Marrow) differs from #29's (Szabo).
