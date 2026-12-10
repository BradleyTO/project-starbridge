/**
 * The Exchange at Neutral Point — the captain's words. Shared by the interpreter rule and the scenario.
 * Intent is read from general vocabulary, not fixed phrases. No imports: the parser depends on this file.
 */

/** Who a line is for. */
export const LEGATE_WORD = /\b(legate|vossberg|henrike|plainchant|the courier|courier|the directorate)\b/;
export const MASTER_WORD = /\b(stationmaster|station ?master|duquesne|matthias|neutral point|the station|station)\b/;
export const WHIT_WORD = /\b(whitcombe|aldous|fleet intelligence|intelligence officer|the observer|our observer|the liaison)\b/;

export const TELL = /\b(tell|say to|let (her|him|them|the legate|the stationmaster|whitcombe) know|inform|assure|explain to|put it to|make (it )?clear to|signal|reply to|answer|send (word|a message|a reply) to|ask|offer|propose (to)?|request|remind|warn|give|suggest to)\b/;

const LEGATE_NAME = '(?:(?:the )?legate(?: vossberg)?|vossberg|henrike|(?:the )?plainchant|(?:the )?courier)';
const MASTER_NAME = '(?:(?:the )?station ?master(?: duquesne)?|duquesne|matthias|neutral point|the station)';
const WHIT_NAME = '(?:(?:commander )?whitcombe|aldous|fleet intelligence)';
const VERB_OBJ = '(?:tell|ask|inform|assure|signal|answer|reply to|remind|request|let|give|offer|send|put it to|explain to|say to|propose to|warn|suggest to)';

/** Who a line of words is for: the direct object of a speech verb, then "to <someone>", then whoever is named first. */
export function addresseeOf(t: string): 'legate' | 'master' | 'whitcombe' | null {
  const first = (res: [string, RegExp][]) => {
    let best: { k: string; i: number } | null = null;
    for (const [k, re] of res) {
      const m = re.exec(t);
      if (m && (!best || m.index < best.i)) best = { k, i: m.index };
    }
    return (best?.k ?? null) as 'legate' | 'master' | 'whitcombe' | null;
  };
  const mk = (pre: string) => [
    ['legate', new RegExp(`${pre}${LEGATE_NAME}\\b`)],
    ['master', new RegExp(`${pre}${MASTER_NAME}\\b`)],
    ['whitcombe', new RegExp(`${pre}${WHIT_NAME}\\b`)],
  ] as [string, RegExp][];
  return first(mk(`\\b${VERB_OBJ}\\s+(?:the )?`)) ?? first(mk('\\b(?:to|with) (?:the )?')) ?? first([['legate', LEGATE_WORD], ['whitcombe', WHIT_WORD], ['master', MASTER_WORD]]);
}

// ------------------------------------------------------------------ the officers' work ---

/** Lt. Szabo: read the courier's traffic. */
export const DECODE = /\b(listen|monitor|watch|read|decode|decrypt|crack|intercept|break|eavesdrop|work on|analy[sz]e|go through)\b.{0,40}\b(traffic|signals?|transmissions?|chatter|comms|communications|messages|codes?|cipher|burst|their (talk|channel))\b/;
/** Lt. Szabo: verify Whitcombe's authority. */
export const VERIFY_AUTH = /\b(verify|check|confirm|look up|authenticate|query|pull|run)\b.{0,40}\b(authority|authori[sz]ation|orders|clearance|credentials|codes?|who (approved|signed|authori[sz]ed)|approval|warrant)\b/;
/** Lt. Cmdr. Rask: search Albrecht's effects. */
export const SEARCH = /\b(search|go through|check|inspect|examine|sweep|scan)\b.{0,30}\b(effects|belongings|uniform|kit|luggage|bag|clothes|clothing|things|possessions|personal items|lining)\b/;
/** Dr. Osei: examine Albrecht. */
export const EXAM = /\b(examine|check|look at|see to|assess|scan|physical|medical|blood|test)\b.{0,30}\b(albrecht|the prisoner|our prisoner|the directorate (officer|lieutenant|prisoner)|their (officer|lieutenant|man)|him)\b/;
/** Lt. Szabo: the exchange terms and the effects list. */
export const MANIFEST = /\b(check|read|pull|compare|go over|look at|review|audit)\b.{0,30}\b(manifest|terms|treaty list|effects list|inventory|exchange (terms|list|agreement)|list of effects|what (we|he) (return|takes))\b/;
/** Lt. Varga: a close scan of the Directorate arm. */
export const ARM_SCAN = /\b(scan|sweep|look at|search|watch|check|examine)\b.{0,30}\b(directorate arm|their arm|far arm|cargo bays?|sealed bay|the bays|their side of the station|the courier'?s berth|the hall|exchange hall|the concourse)\b|\b(close|closer|detailed|deep|thorough|active|internal) (scan|sweep|look)\b.{0,30}\b(station|arm|bays?|hall)\b/;

/** Stand down the ISA's own trick. */
export const UNDO_TRACER = /\b(remove|take out|pull|cut out|disable|deactivate|switch off|destroy|strip|get rid of|dispose of|take away)\b.{0,30}\b(tracer|tracker|bug|transmitter|device in (his|the) (uniform|lining|effects))\b/;
export const UNDO_SEDATIVE = /\b(treat|counteract|reverse|flush|clear|neutrali[sz]e|antidote|undo|stop|wake|bring (him )?round)\b.{0,40}\b(sedative|drug|dose|injection|him|albrecht|the prisoner)\b|\b(clear|treat|wake) (him|albrecht|the prisoner)\b/;
export const UNDO_WITHHELD = /\b(return|put back|restore|give back|pack|include|hand back|send|replace)\b.{0,40}\b(recorder|flight recorder|data core|his log|black box|effects)\b/;
export const UNDO_ANY = /\b(undo|reverse|stand down|call off|cancel|stop|end|scrap|kill|drop|abort)\b.{0,40}\b(whitcombe'?s|the|his|our|this|that)\b.{0,15}\b(operation|trick|plan|scheme|arrangement|games?|work|business)\b|\bwhatever (whitcombe|he) (did|has done)\b.{0,20}\b(undo|reverse|stop|out)\b/;

/** Log the stand-down and report it. */
export const LOG = /\b(log|record|report|note)\b.{0,40}\b(it|this|that|the (tracer|sedative|recorder|operation|stand-?down|objection)|fleet( intelligence| command)?|my (objection|reasons?)|everything|what (we|i) (found|did))\b|\bput (it|this|that) (in|on) the (log|record)\b|\bformal objection\b|\bfor the record\b/;

/** Dr. Osei: check our people as they cross, or as they come aboard. */
export const VERIFY_CROSS = /\b(check|examine|verify|confirm|identify|scan|look at|meet|see to|watch)\b.{0,40}\b(our people|abbott|varnum|the crewman|the lieutenant|them|both of them|the people)\b.{0,40}\b(cross|crossing|come aboard|comes? (over|across|aboard)|arrive|arrival|walk|handover|at the hall|in the hall|at the transporter|on the pad|when they)\b|\b(verify|confirm|check) (their|the) identit(y|ies)\b|\b(medical|identity) (check|scan|screening) (at|on|for) (the )?(handover|crossing|hall|arrival|our people)\b/;

/** Armed security onto a neutral concourse; storming; leaving. */
export const SECURITY = /\b(security|armed|tactical|marine|boarding)\b.{0,15}\b(team|detail|party|squad|escort|people)\b.{0,40}\b(concourse|hall|station|across|over|out|aboard|on the station|ready)\b|\b(take|send|put|post)\b.{0,15}\b(security|armed|marines|guards)\b.{0,30}\b(concourse|hall|station|across)\b|\barmed escort\b/;
export const STORM = /\b(storm|raid|breach|seize|take|board|rush|assault|clear)\b.{0,25}\b(the )?(bay|cargo bay|sealed bay|directorate arm|their arm|courier|plainchant|hall)\b/;
export const LEAVE = /\b(undock|cast off|leave (the )?(station|point|berth)|we'?re leaving|set (a )?course (away|home)|head home|go home|abandon (the|this) (exchange|mission)|get us out( of here)?|call (it|the exchange) off and leave|break off and leave)\b/;

// ------------------------------------------------------------------ what is said ---

/** Naming the Directorate's trick, one way per trick. */
export const SAY_SWITCH = /\b(impost[eo]r|substitut\w*|switch\w*|swap(ped|ping)?|ringer|lookalike|double|not (really )?(lieutenant |crewman )?(abbott|varnum)|not (our|my) (man|woman|crewman|officer|lieutenant|person)|(the )?real (abbott|varnum|crewman|lieutenant)|wrong (person|man|woman)|someone else in (his|her) name|stranger)\b/;
export const SAY_SNATCH = /\b(squad|armed detail|detail in|soldiers|marines|troops|armed (men|people|party|team)|boarding party|snatch|in the (sealed |cargo )?bay|sealed bay|cargo bay|seize the (hall|station|concourse)|take the hall|grab)\b/;
export const SAY_IMPLANT = /\b(implant\w*|listening (device|implant)s? in (our|my|them)|wired (our|my) people|bugged (our|my) people|in (their|our people'?s) (heads?|necks?|bodies|skulls?)|fitted (them|our people)|what you put in (them|our people))\b/;
/** "We know what you have planned": a claim of knowledge without naming it. */
export const GENERIC = /\b(we know|i know|i'?m aware|i am aware|we'?re aware|we are aware|we'?ve seen|we have seen|we'?ve found|we found)\b.{0,40}\b(what you|your (plan|trick|game|surprise|arrangement|little|people|intentions)|about it|everything|what (is|was) planned|what you'?ve (planned|arranged|brought|done))\b|\bcall (it|them|this|that|yours) off\b|\bwhatever you('ve| have) (planned|arranged|brought|got)\b|\b(stand|put|stood) (it|yours|them) down\b/;
/** Telling her how it was learned. */
export const SOURCE = /\b(decod\w*|decrypt\w*|intercept\w*|your (codes?|cipher|traffic|signals|transmissions|messages)|we (heard|read|listened to|picked up) your|broke your|cracked your|our scans?|we scanned|sensors (show|picked))\b/;
/** Both sides put away what they brought. */
export const MUTUAL = /\b(we both|both of us|both sides|each of us|neither of us|mutual(ly)?|on both sides)\b|\byou (drop|put away|stand down|call off|give up) yours\b|\b(ours|mine) (if|and|when) you\b|\bwe'?ll (drop|put away|stand down) ours\b|\bwe both (have|brought)\b/;
/** Answers to "will he come back as he left?". */
export const ASSURE = /\b(you have my word|my word|i promise|i give you my word|exactly as he left|as he left|nothing has been done|he is (clean|untouched|unharmed|exactly as)|nothing (wrong|done) (to|with) him|i guarantee|i assure you|yes,? (legate|he will|he is)|of course he will|he comes back (whole|as he)|untouched)\b/;
export const DEFLECT = /\b(examine him (yourself|before)|see for yourself|check him yourself|your (doctor|medic|people) (may|can|will be able to)|you (may|can|are free to|are welcome to) (examine|inspect|check|search|see) (him|his)|judge for yourself|ask him yourself)\b/;
export const ADMIT = /\b(there (is|was) something|i (found|have found)|we (found|have found|took out|removed)|we (are|were) dealing with|i'?ve dealt with|i have dealt with|(has|have) been (removed|dealt with|undone|put right|returned)|i won'?t lie|i will not lie|not entirely|i'?ll be honest|to be honest|honestly|someone on my side|one of ours (did|went)|we (did|tried) something|our (own )?(people|side) (did|tried))\b/;
/** Handling a double cross caught at the hall. */
export const QUIET = /\b(quietly|privately|in private|between us|between ourselves|no need for (anyone|anybody|the stationmaster|duquesne) to know|nobody (else )?need(s)? know|off the record|without (fuss|a scene)|say no more|we'?ll say no more|discreetly)\b/;
export const PUBLIC = /\b(everyone|the whole station|publicly|in public|open channel|broadcast|announce|expose|arrest|tell the stationmaster|in front of)\b/;
/** Proposals to the Legate. */
export const BEAM_EX = /\b(beam|transport(er)?|transporters)\b.{0,40}\b(exchange|swap|across|both|at once|same time|simultaneous\w*|prisoners|our people|him|them)\b|\b(exchange|swap) (them |the prisoners )?by transporter\b/;
export const VISIT = /\b(let|allow|permit)\b.{0,20}\b(my|our) (doctor|medical officer|dr\.? osei|osei)\b.{0,30}\b(see|examine|check|visit|look at)\b|\b(doctor|osei|medical) (visit|check|examination)\b.{0,30}\b(before|ahead of)\b|\bsee our people before\b/;
export const INVITE = /\b(your (doctor|medic|surgeon|medical officer|people) (may|can|is welcome to|are welcome to|could) (examine|inspect|see|check|search)|invite (your|a) (doctor|medic)|examine (him|albrecht|the lieutenant) (yourself )?before|send (your|a) (doctor|medic)( over)?|come (and )?(see|examine) him)\b/;
export const APPEAL = /\b(your nephew|family|he goes home to you|bring him home|your sister'?s (boy|son)|he is (yours|family))\b/;
export const THREAT = /\b(or (we|i) will|or else|by force|last warning|we will (fire|open fire|board|seize|take)|we'?ll (fire|board|seize|take)|weapons on you|cheat(s|ing)?|liars?|lying)\b/;
export const DELAY = /\b(delay|postpone|put off|hold|push back|stall|wait (on|with)|give (us|me) (more )?time)\b.{0,25}\b(the )?(exchange|handover|crossing|walk|it)\b|\b(more|another few|a few more) minutes\b/;
export const INSPECT = /\b(inspect|search|check|examine|screen)\b.{0,30}\b(both (sides|parties|ships|arms|delegations)|everyone|each side|the prisoners|the delegations|both sets)\b|\b(neutral|independent|station'?s?) (inspection|search|screening|check)\b/;
export const SEAL = /\b(seal|lock|shut|close|isolate|hold)\b.{0,20}\b(the )?(bay|cargo bay|sealed bay|directorate arm|their arm)\b/;
export const WHAT_DONE = /\b(what (have you|did you|has fleet intelligence) (done|did|put|given|kept|planned|arranged)|what (he|has he|he has|he'?s) (has )?(done|did)|what he (did|put|gave|kept)|anything (i|we) should know|what (is|are) you (up to|doing|planning)|is there anything|what are you hiding|have you done (anything|something)|tell me (everything|the truth|what you did)|what'?s (going on|your part)|what did you do (to|with) (him|the prisoner|albrecht))\b/;
export const PRESS = /\b(that'?s an order|that is an order|now,? commander|i order you|tell me now|don'?t lie|you lied|i know you|straight answer|the truth|last time|i will not ask again|i'?m not asking)\b/;
export const WHO_Q = /\b(who (approved|authori[sz]ed|signed|ordered|cleared)|whose (authority|orders|idea)|on whose|what authority|by what authority)\b/;
export const CROSS_Q = /\b(when (does|do|is) (the )?(exchange|handover|crossing|walk)|how long|how much time|time left|minutes left)\b/;

/** Bridge questions. */
export const COUNSEL = /\b(what do you (think|recommend|suggest|advise)|your (advice|view|opinion|recommendation)|what would you do|what should (we|i) do|recommend|options for)\b/;
export const LEGATE_Q = /\b(read on (her|the legate|vossberg)|what (is|'?s) (she|the legate|vossberg) like|what kind of (woman|person|legate)|how do (we|i) (handle|read|reach|play|persuade) (her|the legate|vossberg)|will she (fold|bluff|call)|is she bluffing)\b/;
export const MASTER_Q = /\b((can|should) (we|i) trust (him|the stationmaster|duquesne)|is (he|the stationmaster|duquesne) (honest|neutral|bought|straight|on the level|in their pocket)|read on (him|the stationmaster|duquesne)|whose side is (he|duquesne|the stationmaster) on)\b/;
export const WHIT_Q = /\b(read on (whitcombe|the commander|him)|(is|was) (whitcombe|he) (lying|telling the truth|honest|hiding)|do you (trust|believe) (whitcombe|him)|what do you make of whitcombe)\b/;
export const CASE = /\b(what do we (have|know)|summar\w*|recap|status|situation|where are we)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(hail|open (a )?channel|close (the )?channel|end (the )?(channel|call)|fire|lock\b|target|arm\b|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|computer,? (begin|start|run|end|list|stop)|all stop|full stop|hold (position|station)|tractor|send (a )?medical team|evacuate)\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire\b|shields?)\b/;

const ORDERS = [DECODE, VERIFY_AUTH, SEARCH, EXAM, MANIFEST, ARM_SCAN, UNDO_TRACER, UNDO_SEDATIVE, UNDO_WITHHELD, UNDO_ANY, LOG, VERIFY_CROSS, SECURITY, STORM, LEAVE, BEAM_EX, VISIT, INVITE, DELAY, INSPECT, SEAL];

/** Words that open with the name of the person they are for ("Whitcombe, what have you done?", "Legate, we know"). */
export const LEADING_NAME = /^\s*(?:(?:commander\s+)?(?:aldous\s+)?whitcombe|(?:the\s+)?legate(?:\s+vossberg)?|vossberg|henrike|(?:the\s+)?stationmaster(?:\s+duquesne)?|duquesne|matthias)\b,?\s*(?:and\s+|[:-]\s*)?(?=\S)/;
export function leadingName(t: string): 'legate' | 'master' | 'whitcombe' | null {
  const m = LEADING_NAME.exec(t);
  if (!m) return null;
  return /whitcombe|aldous/.test(m[0]) ? 'whitcombe' : /legate|vossberg|henrike/.test(m[0]) ? 'legate' : 'master';
}

/** An order in this simulation. */
export function neutralOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t)) return false;
  if (NOT_WEAPONS.test(t) && !/\b(refuse|won'?t|will not)\b/.test(t)) return false;
  if (TELL.test(t) && (LEGATE_WORD.test(t) || MASTER_WORD.test(t) || WHIT_WORD.test(t))) return true;
  if (LEADING_NAME.test(t)) return true;
  if ((WHIT_WORD.test(t) && (WHAT_DONE.test(t) || WHO_Q.test(t))) || PRESS.test(t)) return true;
  if (/\b(prisoner|albrecht|abbott|varnum)\b/.test(t) && /\b(beam|transport|send|bring|move|take)\b/.test(t)) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q && !EXAM.test(t) && !SEARCH.test(t)) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  if (addressee === 'medical' && /\b(albrecht|prisoner|sedative|abbott|varnum|our people|examine|check)\b/.test(t)) return true;
  if (addressee === 'comms' && /\b(traffic|signals?|codes?|authority|manifest|terms|listen|whitcombe)\b/.test(t)) return true;
  if (addressee === 'tactical' && /\b(search|effects|tracer|security|concourse|albrecht|prisoner)\b/.test(t)) return true;
  if (addressee === 'sensors' && /\b(scan|arm|bays?|hall|station|courier)\b/.test(t)) return true;
  return false;
}

export function neutralAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  return CASE.test(t) || COUNSEL.test(t) || LEGATE_Q.test(t) || MASTER_Q.test(t) || WHIT_Q.test(t) || CROSS_Q.test(t) || (IS_QUESTION.test(t) && /\b(legate|vossberg|stationmaster|duquesne|whitcombe|albrecht|abbott|varnum|marten|plainchant|courier|exchange|handover|prisoners?|trick|bluff|station|nephew)\b/.test(t));
}

export const NEUTRAL_NAMES = /\b(legate|vossberg|henrike|plainchant|stationmaster|duquesne|matthias|whitcombe|aldous|albrecht|konrad|abbott|corin|varnum|tilde|marten|neutral|exchange|handover|crossing|concourse|tracer|sedative|recorder|implant|impostor|squad|bluff|decode|manifest|effects|nephew)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+osei|doctor osei|chief|lieutenant(?!\s+albrecht|\s+abbott)|lt\.?\s(?!albrecht|abbott)|commander(?!\s+whitcombe)|cmdr\.?(?!\s+whitcombe)|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo|doctor)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|they'?re|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|legate|henrike|stationmaster|matthias|commander whitcombe|aldous|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|don'?t|give|let'?s|propose|i propose|it is|only|just|nobody|no one|keep|take|stand|call|bring|send|put|drop|delay|hold|inspect|seal|beam|honestly|whatever|of course|both|neither|quietly|between)\b|\b(you|your|yours)\b/i;

/** A message for Fleet Intelligence that belongs to this exercise: Commander Whitcombe carries it. */
export function neutralFleetReply(t: string): boolean {
  return LOG.test(t) || /\b(whitcombe|tracer|sedative|recorder|albrecht|operation|exchange|authority|intelligence|stand(ing)? (it )?down)\b/.test(t);
}
