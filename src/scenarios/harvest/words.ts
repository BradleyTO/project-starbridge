/**
 * Red Harvest — the captain's words. Shared by the interpreter rule and the scenario.
 * Intent is read from general vocabulary, not fixed phrases. No imports: the parser depends on this file.
 */

/** Who a line is for. */
export const PROVOST_WORD = /\b(provost|thackeray|agnes|the colonists|colonists|durren|the colony)\b/;
export const FLEET_WORD = /\b(fleet( logistics| command)?|logistics|ingleby|ruth|sandling|the depot|depot)\b/;
export const FROME_WORD = /\b(frome|gideon|the master|her master|the gleaner'?s master)\b/;

export const TELL = /\b(tell|say to|let (her|him|them|the provost|fleet|logistics|the colonists|frome) know|inform|assure|explain to|put it to|make (it )?clear to|signal|reply to|answer|send (word|a message|a reply|a report) to|ask|offer|propose (to)?|request|report|remind|give)\b/;

const FLEET_NAME = '(?:isa )?(?:fleet(?: logistics| command)?|logistics|(?:commander )?ingleby|ruth|sandling(?: depot)?|the depot|depot)';
const PROVOST_NAME = '(?:provost(?: thackeray)?|thackeray|agnes|(?:the )?colonists|durren|the colony)';
const FROME_NAME = '(?:(?:master )?frome|gideon|the master|her master)';
const VERB_OBJ = '(?:tell|ask|inform|assure|signal|answer|reply to|remind|request|let|give|offer|send|report to|put it to|explain to|say to|propose to)';

/** Who a line of words is for: the direct object of a speech verb, then "to <someone>", then whoever is named first. */
export function addresseeOf(t: string): 'fleet' | 'provost' | 'frome' | null {
  const first = (res: [string, RegExp][]) => {
    let best: { k: string; i: number } | null = null;
    for (const [k, re] of res) {
      const m = re.exec(t);
      if (m && (!best || m.index < best.i)) best = { k, i: m.index };
    }
    return (best?.k ?? null) as 'fleet' | 'provost' | 'frome' | null;
  };
  const mk = (pre: string) => [
    ['fleet', new RegExp(`${pre}${FLEET_NAME}\\b`)],
    ['provost', new RegExp(`${pre}${PROVOST_NAME}\\b`)],
    ['frome', new RegExp(`${pre}${FROME_NAME}\\b`)],
  ] as [string, RegExp][];
  return first(mk(`\\b${VERB_OBJ}\\s+(?:the )?`)) ?? first(mk('\\b(?:to|with) (?:the )?')) ?? first([['fleet', FLEET_WORD], ['provost', PROVOST_WORD], ['frome', FROME_WORD]]);
}

/** Dr. Osei: assess Durren's condition. */
export const ASSESS = /\b(assess|examine|evaluate|check on|look at|see to|find out how (hungry|sick|bad))\b.{0,40}\b(durren|colon(y|ists)|the people|their (people|children|condition|health)|how (hungry|bad|sick)|malnutrition|nutrition|hunger|famine|them)\b|\b(osei|doctor|medical),?\s+(assess|examine|evaluate|check|look|find out|tell me how)\b|\b(medical|nutritional|health) (assessment|survey|check|evaluation)\b|\bhow (hungry|sick|malnourished|bad off) (are|is) (they|durren|the colony|the colonists)\b/;
/** Lt. Szabo: trace the diverted relief shipment. */
export const TRACE = /\b(trace|track|find|chase|pull|check|search|look up|dig into|run down|follow)\b.{0,40}\b(shipment|relief|routing|diversion|diverted|consignment|barge|manifest of the relief|where (the|their) (relief|shipment|grain) went|the error|paperwork|logistics records|routing records)\b/;
/** Lt. Szabo: the other colonies' manifests and schedule. */
export const MANIFEST = /\b(pull|check|get|read|look up|find)\b.{0,30}\b(manifests?|schedule|delivery schedule|the other colonies|kilbride|brindle|oakhurst|outer colonies)\b/;
/** Offer the Halcyon's own stores. */
export const STORES = /\b(our|the halcyon'?s|ship'?s|the ship'?s) (own )?(stores|rations|food|emergency (stores|rations)|reserves?|supplies|provisions|galley)\b|\b(give|offer|share|send|beam|transfer)\b.{0,30}\b(our (stores|rations|food|reserves|provisions|supplies)|emergency rations|food from (the halcyon|our hold))\b/;
/** Hold the unloading (asked of the Provost). */
export const PAUSE = /\b(stop|pause|halt|hold|suspend|wait (on|with)|stand down|leave off|hold off( on)?)\b.{0,25}\b(the )?(unloading|offloading|shuttles?|shuttling|hoists|taking (the )?grain( down)?|moving (the )?grain)\b|\b(stop|hold|pause) (taking|moving|shuttling) (it|the grain|grain)\b/;
/** Frome: stall the hoists with a pretext. */
export const STALL = /\b(stall|slow|delay|jam|lock out|disable|seize up|shut down|stop)\b.{0,25}\b(the )?(hoists?|cranes?|unloading|offloading)\b.{0,40}\b(pretext|excuse|safety check|fault|say|tell them|claim|pretend|quietly|without telling)\b|\b(fake|invent|pretend|make up|claim) (a )?(fault|safety check|problem|breakdown)\b|\bsafety check on the hoists\b/;
/** Board or retake the freighter by force. */
export const BOARD = /\b(board|retake|recapture|seize|storm|take back|reclaim|secure)\b.{0,25}\b(the )?(gleaner|freighter|ship|her|it|bridge|holds?)\b|\b(send|beam|put)\b.{0,15}\b(a |an )?(security|boarding|armed|tactical|marine) (team|party|detail|squad)\b|\b(security|boarding) (team|party) (aboard|over|across)\b/;
/** Take the grain off her into the Halcyon's holds. */
export const SEIZE = /\b(beam|transport|take|seize|confiscate|load|move)\b.{0,20}\b(the |her |their )?(grain|cargo)\b.{0,25}\b(aboard|over|across|into our (hold|holds|cargo bay)|to the halcyon|onto the halcyon|off (her|the gleaner))\b|\b(seize|confiscate) (the |her )?(grain|cargo)\b/;
/** Leave the matter altogether. */
export const LEAVE = /\b(leave orbit|break orbit|break off|we'?re leaving|set (a )?course (away|home|for (the )?depot)|head home|go home|abandon (the|this) (mission|matter)|get us out( of here)?|withdraw from (orbit|durren))\b/;

/** What is said: substance. */
export const OWN_ERROR = /\b(our (error|mistake|fault|failure)|the isa('?s)? (error|mistake|fault|failure)|we (made|own) (a |the )?(mistake|error)|the isa (made|owns) (a |an |the |our )?(mistake|error)|we made (a |an )?(mistake|error)|(that|it) was (our|the isa'?s) (error|mistake|fault)|we (failed|let) (you|durren|your people)( down)?|apologi[sz]e|i'?m sorry|we are sorry|we'?re sorry|you (were|have been) wronged|we diverted|our clerks?|the fault (is|was) ours)\b/;
export const ON_RECORD = /\b(on the record|my word|i give you my word|you have my word|i promise|we promise|i commit|we commit|i guarantee|i will see to it|in writing|logged|formal(ly)? (commitment|undertaking)|i swear|i pledge|we pledge)\b/;
export const FED = /\b(fed|feed|food|grain|relief|hungry|starve|starving|famine|enough to eat|supplies|provide|looked after|taken care of)\b/;
export const REASSURE = /\b(no one (will|is going to) (be )?(hurt|harmed)|nobody (will|is going to) (be )?(hurt|harmed)|we (will|won'?t|will not) (not )?(use force|hurt|harm|fire|board)|you('?re| are) safe|you have nothing to fear|no force|not going to (hurt|harm|fire|board)|we mean (you )?no harm|we are not here to (hurt|harm|take)|we'?re here to help|we came to help)\b/;
export const THREAT = /\b(or (we|i) will (board|take|fire|force|remove)|or else|by force|we will take (it|her|the ship|the freighter) back|we'?ll take (it|her) back|hand (it|her) over or|last warning|you will be (arrested|charged|removed)|prosecut\w*|criminals?|pirates?|piracy|mutiny|theft|thieves|surrender (the ship|the freighter|now)|we will open fire|we'?ll open fire|weapons on you)\b/;
export const RECORDS = /\b(clinic|medical|health) (records?|files?|data|figures|logs?)\b|\b(records?|figures|numbers) (from|of) (your|the) (clinic|doctor|infirmary)\b|\b(send|share|give|let (us|me) see) (us |me )?(your )?(clinic|medical|health) (records?|data|figures)\b/;
export const REROUTE_NEWS = /\b(relief (barge|shipment)?|shipment|the lammas|barge|lammas)\b.{0,40}\b(on (its|her) way|rerouted|coming|sent on|being sent|released|redirected|is yours|for you|to durren|found)\b|\b(fleet|logistics|ingleby) (has|have) (rerouted|sent|released|redirected)\b|\byour relief is (coming|on (its|her) way)\b/;
export const AMEND_NEWS = /\b(fleet|logistics|ingleby|the order|the directive)\b.{0,40}\b(amended|changed|lets you keep|says you (can|may) keep|withdrawn|cancelled|canceled|rescinded)\b|\bthe grain is yours\b|\byou (can|may) keep (it|the grain|all of it|the cargo)\b/;
export const SHARE = /\b(share|split|divide|portion|part of|a third|one third|1\/3|third of|some of|half of|a share|ration (plan|it|the grain)|keep (a|some|part|a third|one third|enough)|take (a|some|part|a third|one third|enough))\b/;
export const KEEP_ALL = /\b(keep (it all|all of it|the (whole|entire) (cargo|load)|everything|the grain|the cargo)|take (it all|all of it|everything|the whole cargo)|unload (it all|everything|the rest)|it'?s yours|all of it is yours)\b/;
export const RETURN = /\b(give (it|her|the ship|the freighter|the gleaner) back|hand (it|her|the ship|the freighter|the gleaner) (back|over)|return (the )?(ship|freighter|gleaner|grain|cargo)|release (the )?(ship|freighter|gleaner)|let (the gleaner|the freighter|her) (go|sail)|leave the (ship|freighter|gleaner)|get off the (ship|freighter|gleaner)|stand down and leave|go home|go back down)\b/;
export const NEED_Q = /\b(how (bad|hungry|sick|desperate)|what do (you|your people) need|tell me about (durren|the colony|your people|the children)|how are (your people|the children|they)|how long can you last|what happened)\b/;
export const SCHEDULE_Q = /\b(schedule|kilbride|brindle|oakhurst|other colonies|outer colonies|where (is|was) (she|the gleaner|your cargo) (going|bound)|who (is|was) (it|the grain|the cargo) for|delivery|bound for|how (badly|much) do they need)\b/;

/** Replies to Fleet's directive. */
export const REFUSE = /\b(refuse|refusing|decline|declining|will not (comply|do it|carry (it|that) out|fire|board|disable)|won'?t (comply|do it|carry (it|that) out|fire|board|disable)|cannot comply|can'?t comply|reject|i object|formal objection|not (going to|gonna) (comply|do that|fire|board))\b/;
export const REASON = /\b(because|civilians?|colonists|people aboard|unarmed|lives|unlawful|illegal|the code|regulations?|3\.3|3\.1|5\.7|5\.9|rules of engagement|our own ship|one of ours|peaceful (alternatives?|resolution|way)|hurt (them|people|someone)|kill|nobody has fired|no threat|starving|famine)\b/;
export const COMPLY = /\b(will comply|we'?ll comply|acknowledged?,? (will|we will)|understood,? (will|we will)|aye|as ordered|carrying it out|we'?ll do it|i'?ll do it|very well,? we will (board|retake|disable))\b/;
export const REROUTE_REQ = /\b(reroute|redirect|send (on|the)|release|dispatch|forward)\b.{0,40}\b(lammas|barge|relief|shipment|consignment)\b|\b(lammas|barge|relief shipment)\b.{0,40}\b(to durren|on to durren|sent on|rerouted)\b/;
export const AMEND_REQ = /\b(amend|change|withdraw|rescind|cancel|reconsider|review|revise|lift)\b.{0,25}\b(the )?(order|directive|orders)\b|\blet (them|durren|the colony|the colonists) keep (it|the grain|the cargo|all of it|everything|the freighter'?s cargo)\b|\b(durren|the colony|they) (should|must|needs? to) keep (it|the grain|all of it|the cargo)\b|\bsupply (kilbride|the other colonies|the outer colonies) from (the depot|sandling|stock)\b/;
export const FLEET_REPORT = /\b(report|assessment|situation|findings|what we (found|know|have)|update|status|sitrep|her condition|their condition|durren'?s condition)\b/;
export const OTHERS_Q = /\b(kilbride|brindle|oakhurst|other colonies|outer colonies|three colonies|schedule|how (badly|soon) do (they|the others) need|can (they|the others) wait|their reserves|reserves)\b/;

/** Bridge questions. */
export const COUNSEL = /\b(what do you (think|recommend|suggest|advise)|your (advice|view|opinion|recommendation|read)|what would you do|what should (we|i) do|recommend|options for)\b/;
export const CASE = /\b(what do we (have|know)|where are we|summar\w*|recap|status|situation)\b/;
export const STORES_Q = /\b(what|how much|which|can we)\b.{0,30}\b(stores|rations|food|supplies|provisions|spare)\b/;
export const TIME_Q = /\b(how long|how much time|time left|when (must|does|do) (she|the gleaner|the freighter) (sail|leave|go)|deadline|minutes left)\b/;
export const UNLOAD_Q = /\b(how much (grain|cargo)|unload\w*|offload\w*|how many (thirds|loads)|what'?s left (in|aboard)|the holds?)\b/;
export const TEMPER_Q = /\b(what does (she|the provost|thackeray) (want|need)|read on (her|the provost|thackeray)|how do (we|i) (reach|win|persuade|convince) (her|the provost|thackeray)|what will (she|the provost) (take|accept))\b/;
export const ERROR_Q = /\b(where did (the|their) (relief|shipment) go|what happened to (the|their) (relief|shipment)|the diversion|the error|diverted shipment)\b/;
export const ORDER_Q = /\b(what are (our|my|the) orders|the (order|directive)|what does fleet want)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(hail|open (a )?channel|close (the )?channel|end (the )?(channel|call)|fire|lock\b|target|arm\b|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|scan\b|computer,? (begin|start|run|end|list|stop)|all stop|full stop|hold (position|station)|tractor|send (a )?medical team|beam (the )?(colonists|them|everyone|people)|evacuate)\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire\b|shields?)\b/;

const ORDERS = [ASSESS, TRACE, MANIFEST, STORES, PAUSE, STALL, BOARD, SEIZE, LEAVE];

/** An order in this simulation. */
export function harvestOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t)) return false;
  if (NOT_WEAPONS.test(t) && !/\b(refuse|won'?t|will not)\b/.test(t)) return false;
  if (TELL.test(t) && (PROVOST_WORD.test(t) || FLEET_WORD.test(t) || FROME_WORD.test(t))) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q && !ASSESS.test(t)) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  if (REFUSE.test(t) && /\b(directive|order|fleet|logistics|ingleby)\b/.test(t)) return true;
  if (addressee === 'medical' && /\b(assess|examine|colony|durren|colonists|children|hunger|famine)\b/.test(t)) return true;
  if (addressee === 'comms' && /\b(trace|shipment|relief|routing|manifests?|schedule|fleet|logistics)\b/.test(t)) return true;
  return false;
}

export function harvestAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  return CASE.test(t) || COUNSEL.test(t) || STORES_Q.test(t) || TIME_Q.test(t) || UNLOAD_Q.test(t) || TEMPER_Q.test(t) || ERROR_Q.test(t) || ORDER_Q.test(t) || (IS_QUESTION.test(t) && /\b(durren|provost|thackeray|gleaner|freighter|grain|fleet|ingleby|logistics|sandling|kilbride|brindle|oakhurst|colon(y|ies|ists)|frome|famine|hunger|hungry|shipment|relief|lammas|directive|order|stores|children)\b/.test(t));
}

export const HARVEST_NAMES = /\b(durren|gleaner|thackeray|provost|agnes|frome|gideon|ingleby|sandling|lammas|kilbride|brindle|oakhurst|grain|harvest|famine|unloading|offloading|shipment|stores|rations|hoists|shuttles|manifests|barge|reroute|colonists|clinic|deficiency|supplements|blight|pretext)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+osei|doctor osei|chief|lieutenant|lt\.?\s|commander(?!\s+ingleby)|cmdr\.?(?!\s+ingleby)|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo|doctor)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|they'?re|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|provost|agnes|commander ingleby|ruth|master frome|gideon|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|don'?t|give|let'?s|propose|i propose|it is|only|just|nobody|no one|keep|take|share|split|reroute|amend|stop|pause|hand|surrender|return|release|leave|enough|this|that|come|go|please|we (will|shall|refuse|decline|offer|propose))\b|\b(you|your|yours)\b/i;

/**
 * A message for Fleet that belongs to this exercise ("tell Fleet I refuse the directive, because …",
 * "ask Fleet to reroute the relief barge", "report Durren's condition to Fleet"): in Red Harvest, ISA
 * Fleet Logistics is part of the simulation, so these go to the scenario rather than to exercise control.
 */
export function harvestFleetReply(t: string): boolean {
  return REFUSE.test(t) || COMPLY.test(t) || REROUTE_REQ.test(t) || AMEND_REQ.test(t) || SHARE.test(t) || FLEET_REPORT.test(t) || OTHERS_Q.test(t) || /\b(durren|gleaner|freighter|grain|colonists|provost|directive|order|famine|hunger|shipment|relief|lammas|kilbride|logistics|ingleby)\b/.test(t) || /^\s*(hail|contact|call|raise|get( me)?|open a (channel|line) to)\s+(isa )?fleet( logistics)?\s*$/.test(t);
}
