/**
 * Last Watch at Halden Gate — the captain's words. Shared by the interpreter rule and the scenario.
 * Intent is read from general vocabulary, not fixed phrases. No imports: the parser depends on this file.
 */

// ------------------------------------------------------------------ the fronts ---

/** The station's fire (and the station itself). */
export const STATION_FRONT = /\b(fire|fires|blaze|burning|flames|station fire|halden( gate)?( station)?|the station|power section|core fire|the core|damage control|firefight\w*)\b/;
/** The ships in the approach. */
export const LANES_FRONT = /\b(lanes?|traffic|approach|queue|traffic control|lane control|the ships|civilian ships|ships in the approach|controller'?s? (job|desk|post)|controlling)\b/;
/** Commander Saalfeld and the line. */
export const LINE_FRONT = /\b(directorate|the line|caliper|saalfeld|jurek|the cutter|border cutter|the border|border post|the commander|their commander)\b/;
/** The station's injured. */
export const CASUALTIES = /\b(injured|casualties|wounded|hurt|burns?|burned)\b/;

/** Handing a front to someone. */
export const ASSIGN = /\b(take|takes|taking|handle|handles|run|runs|manage|you have|you'?ve got|is yours|are yours|deal with|work|fight|get on|see to|look after|take charge of|take over|own|i want you on|put|give|assign|on the|on it|has the|have the|keep (the )?(line|lanes) quiet|talk to|work the|you'?re on)\b/;
/** The captain keeping a front for themself. */
export const MYSELF = /\b(i'?ll|i will|let me|i'?m taking|i am taking|leave (it|that|the \w+) to me|myself|i'?ll handle|i'?ll take|i take)\b/;

/** Officers by name or post, first mention wins. */
export const OFFICER_NAMES: [string, RegExp][] = [
  ['xo', /\b(marrow|number one|first officer|xo|the exec)\b/],
  ['tactical', /\b(rask|tactical|security)\b/],
  ['sensors', /\b(varga|science officer|sensors officer)\b/],
  ['helm', /\b(adeyemi|helmsman|the helm|ensign)\b/],
  ['comms', /\b(szabo|comms officer|communications officer|signals officer)\b/],
  ['engineering', /\b(okafor|the chief|chief engineer|engineering)\b/],
  ['medical', /\b(osei|the doctor|doctor|medical officer)\b/],
  ['relief_helm', /\b(duarte)\b/],
  ['relief_comms', /\b(kerr)\b/],
  ['relief_engineering', /\b(cho|petty officer cho)\b/],
];

/** Marrow takes the board. */
export const BOARD = /\b(take|have|you have|run|hold|watch|mind|keep)\b.{0,15}\b(the board|the whole board|the bridge|everything else|the rest|the picture|coordination|the conn of the response)\b|\bcoordinate\b.{0,30}\b(response|fronts|everything|the bridge|it all|the rest)\b|\byou have (my )?authority\b.{0,40}\b(routine|decisions|calls|the board|the rest)\b/;

// ------------------------------------------------------------------ decisions ---

export const AUTHORISE = /\b(authori[sz]e|authori[sz]ed|approve|approved|go ahead|do it|permission granted|you have my authority|granted|make it so|carry on|proceed)\b/;
export const SHUTDOWN = /\b(scram|cold shutdown|shut (it|the core|down the core|the core down|her down|down)|shutting down|core shutdown|shutdown)\b/;
export const BROADCAST = /\b(broadcast|transmit|send|issue|put out|sound)\b.{0,40}\b(hazard|warning|navigation warning|all ships|every ship|every band|all bands|all frequencies|general warning|all channels)\b|\bwarn (all|every|the) (ships?|vessels?|traffic)\b|\bhazard warning\b|\bwarning on (all|every) (bands?|frequenc\w+|channels?)\b/;
export const HOLD_ALL = /\b(all|every|the) (ships?|vessels?|traffic)\b.{0,30}\b(hold|stop|halt|heave to|stand still|hold position|hold station|stay put)\b|\b(hold|stop|halt|freeze)\b.{0,20}\b(all|the|every) (traffic|ships|lanes|approach|queue|vessels?)\b/;
export const DRIVE_FIRST = /\b(send|let|clear|wave|put|move|bring|take|pass)\b.{0,30}\b(tarrant rose|tarrant|the carrier|bulk carrier|lindqvist'?s? ship|her ship)\b.{0,30}\b(first|through|ahead|priority|front)\b|\b(tarrant rose|tarrant|the carrier|bulk carrier)\b.{0,30}\b(goes?|go) (first|through)\b|\b(priority|first) (to|for) (the )?(tarrant rose|tarrant|carrier)\b/;
export const TRACTOR_ROSE = /\btractor\b.{0,40}\b(tarrant|rose|carrier|lindqvist)\b|\b(tow|take|catch|hold|grab)\b.{0,25}\b(tarrant rose|tarrant|the carrier)\b.{0,25}\btractor\b/;
export const RELIEVE = /\b(relieve|relieved|stand (him|her|them)? ?down|stood down|send (him|her|them) (to rest|off watch|below|to bed)|get some (rest|sleep)|go (and )?rest|off (the )?watch|take over from|replace|swap out|step down|rest (him|her))\b/;
export const RELIEF_TAKES = /\b(duarte|kerr|cho|petty officer cho)\b.{0,25}\b(take|takes|has|on|relieve|relieves|over)\b/;
export const CLEAR = /\b(keep (him|her|them) going|clear (him|her|them)( for duty)?|fit (him|her) for|something to keep|stimulant|stim\b|give (him|her) something|can (he|she) (go on|carry on|continue|manage|last)|one more (hour|spell)|cleared for duty)\b/;
export const OVERRULE = /\b(stays?( on| at)?( (his|her) post)?|i need (him|her)|keep (him|her) on|overrule|overruled|(he|she) stays|no relief|not now,? doctor|can'?t spare (him|her))\b/;

export const EVAC = /\b(evacuate|evacuation|abandon (the )?station|get (everyone|them|the staff|the people|her people|the station'?s people) (off|out|over|aboard)|take (everyone|the staff|them) off|beam (everyone|the staff|them|the people|the station crew|the station staff|the crew|her people) (off|aboard|over)|close the gate|shut the gate|close halden)\b/;
export const MEDICS = /\b(medical team|medics|corpsm[ae]n|med team|medical party)\b|\b(treat|see to|help|tend|take care of|take)\b.{0,15}\b(the )?(injured|casualties|wounded|hurt)\b|\b(doctor|osei)\b.{0,30}\b(station|injured|casualties|wounded|over|across)\b/;
export const CUT_POWER = /\b(cut|kill|isolate|shut off|switch off|de-?energi[sz]e|pull)\b.{0,30}\b(power|the run|cable|cables|circuit|feed|breaker)\b/;
export const VENT = /\bvent\b.{0,30}\b(section|compartment|it|the fire|atmosphere|power section)\b/;
export const LANE_SCAN = /\b(scan|sweep|look at|check|watch|track|plot)\b.{0,30}\b(lanes?|approach|traffic|the ships|queue|every ship|all ships)\b/;

// ------------------------------------------------------------------ what is said ---

export const TELL = /\b(tell|say to|let (him|her|them|the commander|saalfeld|the controller|brodersen|lindqvist) know|inform|assure|explain to|put it to|make (it )?clear to|signal|reply to|answer|send (word|a message|a reply) to|ask|offer|propose (to)?|request|remind|warn|give|suggest to)\b/;
export const SAALFELD_WORD = /\b(saalfeld|jurek|caliper|the cutter|the directorate|directorate commander|the commander|border post)\b/;
export const BRODERSEN_WORD = /\b(brodersen|elspeth|the controller|controller|the station|halden)\b/;
export const LINDQVIST_WORD = /\b(lindqvist|agathe|tarrant rose|tarrant|the carrier|master lindqvist)\b/;
export const HAIL_LINDQVIST = /^\s*(hail|call|contact|raise|get|open (a )?(channel|line|comms) (to|with))\b.{0,20}\b(lindqvist|agathe|tarrant rose|tarrant|the carrier|bulk carrier)\b/;

export const TRUTH = /\b(fire|fires|accident|emergency|traffic control (is )?(down|dark|out)|not closing|no operation|power (fault|failure)|casualties|injured|we have a fire|nothing to do with you|not (an? )?(operation|attack|exercise)|it'?s an emergency|station is burning|the truth)\b/;
export const LIE = /\b(routine|maintenance|a drill|just a drill|nothing (is )?wrong|all is well|everything is (fine|normal)|nothing to (see|report)|scheduled (outage|shutdown)|testing)\b/;
export const THREAT = /\b(or (else|we('ll| will) fire)|we will fire|we'?ll fire|open fire|destroy you|warn you off|back off or|turn back or|stay back or|you will regret|threat)\b/;
export const HOLD_THEIRS = /\b(hold|stop|halt|keep|manage|control|take|handle)\b.{0,30}\b(traffic|ships|vessels|queue)\b.{0,30}\b(their side|your side|his side|on (their|your|his) side|their end|your end|his end|the directorate side|that side)\b|\b(their|your|his) side of the (gate|line|approach)\b.{0,40}\b(hold|traffic|ships)\b/;
export const ACCEPT_OFFER = /\b(accept|accepted|take (him|them|you) up on|yes to|agree to|welcome|we'?d welcome|gladly|come aboard|send (your|his|their) (team|people))\b/;
export const DECLINE = /\b(decline|declined|refuse|turn (it )?down|no,? thank|thank (him|you|them),? but|not necessary|we (don'?t|do not) need|keep (his|your|their) (people|team|teams)|no (one|directorate (personnel|team|people)) (boards|comes aboard)|stay on (your|their|his) side|we have it in hand|we can manage|say no|no boarding|not aboard)\b/;
export const OFFER_WORD = /\b(offer|help|assistance|team|teams)\b/;

/** Questions to the bridge. */
export const PRIORITY_Q = /\b(priorit(y|ies)|most urgent|what first|what comes first|comes first|first things|which first|what breaks first|the picture|sitrep|where are we|the board|how long|how much time|what'?s urgent|what do you think|your read|thoughts|recommend\w*|advice)\b/;
export const CREW_Q = /\b(how is the crew|how'?s the crew|how is the bridge|who is (tired|worn|exhausted)|anyone (unfit|tired|struggling)|fit for duty|fatigue|tired|exhausted|worn out|how are (they|we|the officers) holding|the watch holding|on (their|his|her) feet|endurance)\b/;
export const CMDR_Q = /\b(what does (he|saalfeld) want|read (on )?(him|saalfeld|the commander)|what kind of (man|officer)|is he (bluffing|lying|serious)|what is saalfeld)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|why|how|who|where|when|is|are|do|does|did|can|could|would|will|should)\b/;

export const LEAVE = /\b(leave (the )?(gate|station|post|border|halden)|abandon (our|the|this) (post|watch)|set (a )?course (away|home)|head home|go home|get us out( of here)?|we'?re leaving)\b/;

/** Words that belong to the shared engine (weapons, shields, hails, scans of a ship), not to this rule. */
const NOT_OURS = /^\s*(hail|open (a )?(channel|hailing)|on screen|close (the )?channel|end (the )?(transmission|channel)|red alert|yellow alert|raise shields|lower shields|shields (up|down)|arm |fire\b|target|lock|scan the (station|caliper|cutter|halden)|scan (halden|caliper)|status|report|options|objectives|help|wait|computer\b)/;

/** An order in this simulation. */
export function haldenOrder(t: string, addressee?: string | null): boolean {
  if (HAIL_LINDQVIST.test(t)) return true;
  if (NOT_OURS.test(t)) return false;
  if (/\b(open fire|torpedo(es)?|phasers?|weapons)\b|^\s*(fire|shoot)\b|\b(fire|shoot) (on|at) (the )?(caliper|cutter|directorate|saalfeld|her|them)\b/.test(t)) return false;
  if (TELL.test(t) && (SAALFELD_WORD.test(t) || BRODERSEN_WORD.test(t) || LINDQVIST_WORD.test(t)) && !ASSIGN_ROLE(t)) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q) return false;
  if (BOARD.test(t) || BROADCAST.test(t) || HOLD_ALL.test(t) || DRIVE_FIRST.test(t) || TRACTOR_ROSE.test(t) || EVAC.test(t) || MEDICS.test(t) || LANE_SCAN.test(t) || LEAVE.test(t) || HOLD_THEIRS.test(t)) return true;
  if (RELIEF_TAKES.test(t) || (RELIEVE.test(t) && officerIn(t))) return true;
  if (CLEAR.test(t) || OVERRULE.test(t)) return true;
  if ((AUTHORISE.test(t) || SHUTDOWN.test(t)) && !/\bjump\b/.test(t)) return true;
  if (CUT_POWER.test(t) || VENT.test(t)) return true;
  if ((ACCEPT_OFFER.test(t) || DECLINE.test(t)) && (OFFER_WORD.test(t) || SAALFELD_WORD.test(t))) return true;
  if (ASSIGN.test(t) && (STATION_FRONT.test(t) || LANES_FRONT.test(t) || LINE_FRONT.test(t) || CASUALTIES.test(t))) return true;
  if (MYSELF.test(t) && LINE_FRONT.test(t)) return true;
  if (addressee && addressee !== 'computer' && (STATION_FRONT.test(t) || LANES_FRONT.test(t) || LINE_FRONT.test(t))) return true;
  return false;
}
const ASSIGN_ROLE = (t: string) => ASSIGN.test(t) && !!officerIn(t) && !/\b(tell|ask|inform|say to)\b/.test(t);

/** The first officer named in a line of words. */
export function officerIn(t: string): string | null {
  let best: { k: string; i: number } | null = null;
  for (const [k, re] of OFFICER_NAMES) {
    const m = re.exec(t);
    if (m && (!best || m.index < best.i)) best = { k, i: m.index };
  }
  return best?.k ?? null;
}

/** A question for the bridge in this simulation. */
export function haldenAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  return PRIORITY_Q.test(t) || CREW_Q.test(t) || CMDR_Q.test(t) || (IS_QUESTION.test(t) && /\b(saalfeld|caliper|brodersen|lindqvist|tarrant|marchesa|wyvern|fire|core|lanes?|traffic|line|injured|relief|halden|gate|station|approach)\b/.test(t));
}

/** Who a line of words is for: Saalfeld, Brodersen or Lindqvist. */
export function addresseeOf(t: string): 'saalfeld' | 'brodersen' | 'lindqvist' | null {
  const hits: [string, number][] = [];
  for (const [k, re] of [['saalfeld', SAALFELD_WORD], ['brodersen', BRODERSEN_WORD], ['lindqvist', LINDQVIST_WORD]] as [string, RegExp][]) {
    const m = re.exec(t);
    if (m) hits.push([k, m.index]);
  }
  if (!hits.length) return null;
  hits.sort((a, b) => a[1] - b[1]);
  return hits[0][0] as 'saalfeld' | 'brodersen' | 'lindqvist';
}

export const HALDEN_NAMES = /\b(halden|brodersen|elspeth|caliper|saalfeld|jurek|tarrant|lindqvist|agathe|marchesa|wyvern|scram|lanes|approach|evacuate|broadcast|relieve|duarte|kerr|cho)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+osei|doctor osei|chief|lieutenant|lt\.?\s|commander(?!\s+saalfeld)|cmdr\.?(?!\s+saalfeld)|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|duarte|kerr|cho|tactical|sensors|science|engineering|medical|comms|xo|doctor)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|they'?re|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|commander|jurek|controller|elspeth|master|agathe|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|don'?t|give|let'?s|propose|it is|only|just|nobody|no one|keep|take|stand|stay|hold|send|accept|decline|we have|a fire|there'?s)\b|\b(you|your|yours)\b/i;

/** A message for Fleet that belongs to this exercise (the relief, the gate). */
export function haldenFleetReply(t: string): boolean {
  return /\b(halden|wyvern|relief|the gate|caliper|saalfeld)\b/.test(t);
}
