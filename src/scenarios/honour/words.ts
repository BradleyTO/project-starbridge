/** Words for Honour Bound: orders to the helm and to Szabo, and lines to Captain Idaro and the Arbiter. */

/** Helm: stay on the line. */
export const HOLD = /\b(hold (our |your |the |her )?(course|line|lane|steady|heading)|steady as she goes|stay the course|stay on (the |our )?(line|course|lane)|keep (her |us )?(coming|steady|on (the )?(line|lane|course))|hold her steady|don'?t (turn|break|flinch|veer)|do not (turn|break|flinch|veer)|maintain (course|heading|speed)|straight at (him|them|the stormcairn)|hold fast|run the lane|take (us|her) (down|into) the lane|ahead full)\b/;
/** Helm: break off the line (to port, away from the witness ship, unless a side is given). */
export const BREAK = /\b(break (off|away|now|left|right|to (port|starboard)|the line)|break\b(?! (the )?(news|silence|custom))|turn (away|aside|off|out)|veer( off| away)?|evasive|pull (up|away|off|out)|bank away|sheer off|get (us )?out of (his|their|the) (way|path|line)|abort the (run|tilting))\b/;
export const STARBOARD = /\b(starboard|to the right|turn right|right rudder|show (him |them )?(our |the )?flank|open (the |our )?hand)\b/;
export const PORT = /\b(port|to the left|turn left|left rudder)\b/;
export const TURN = /\b(turn|come about|hard (a)?|bear away|swing|break|bank)\b/;
/** Helm: a dead stop. */
export const STOP = /\b(all stop|full stop|dead stop|come to (a )?(full |dead |complete )?(stop|halt)|stop (the |our )?(ship|engines|her|dead)|cut (the |our )?engines|kill (our |the )?(speed|engines|drive|momentum)|heave to|stop where we are|bring (us|her) to a (stop|halt))\b/;
/** Helm: the ensign's discretion to break at the last moment rather than collide. */
export const DISCRETION = /\b(last (second|moment|possible moment|instant)|your (call|judgement|judgment|discretion)|use your (judgement|judgment|discretion)|if (he|they) (doesn'?t|don'?t|won'?t|will not) (turn|break|stop|give way)|if you (must|have to)|don'?t let (us|them|the ships?) (hit|collide|touch)|do not let (us|them) (hit|collide)|avoid (a |any )?collision|no collision|fly it|break only if)\b/;

/** Szabo: read the custom. */
export const STUDY = /\b(study|research|look into|dig into|read up on|find out( about| what)?|go through|look up|pull up|check|translate|learn)\b.{0,40}\b(custom|tilting|rules?|tradition|ritual|sagas?|records|their ways|apolog\w*|the test)\b/;
export const RULES_Q = /\b(rules?|custom|tradition|ritual|how does (the |this )?(tilting|contest|test|run) work|what counts|what does (it|the custom|the tilting) (require|ask)|what (must|should|do) we do at the (mark|end)|apolog\w* (properly|correctly|in their)|how (do|would|should) (we|i) apologi[sz]e|what does (he|idaro) mean by)\b/;
export const OFFENCE_Q = /\b(what did we do|what did (our ship|the halcyon|my ship|i) do|what have we done|how did we (offend|wrong|shame)|offen[cs]es?|offended|insult(ed|ing)?|grievance|why is he (angry|so angry|doing this)|what('?s| is) he angry about|check (the |our )?log|what set (him|this) off)\b/;
export const READ_Q = /\b(bluff\w*|does he mean it|mean it|read (him|on him|of him)|your read|what do you make of (him|idaro)|is he serious|would he (really )?(hold|ram|turn|die|break|stop)|will he (turn|break|stop|hold)|his nerve|is he (sane|well|fit|grieving|bluffing|lying)|what('?s| is) (he|idaro) (like|thinking|feeling))\b/;
export const COUNSEL = /\b(what do you (think|recommend|suggest|advise)|your (advice|view|opinion|recommendation)|what would you do|what should (we|i) do|recommend)\b/;
export const CASE = /\b(what do we (have|know)|where are we|summar\w*|recap|how long|how much time|time left|status|range|how far)\b/;

/** Lines to the clan captain or the Arbiter. */
export const ACCEPT = /\b(we accept|i accept|accept (the |your )?(challenge|tilting|test)|we'?ll run|we will run|we'?ll meet you|challenge accepted|we take the lane|we'?ll take the lane|so be it|we'?ll tilt|we will tilt|the halcyon will run)\b/;
export const REFUSE = /\b(decline|refuse|won'?t (run|tilt|do this|take part|play)|will not (run|tilt|take part|play)|no tilting|not going to (run|tilt|play)|we'?re not doing this)\b.{0,30}\b(challenge|tilting|test|run|lane|this|it)?\b/;
export const APOLOGY = /\b(apologi[sz]\w*|sorry|regret|forgive|beg your pardon|our fault|my fault|we were wrong|we wronged|wrong we did|amends|ask your pardon)\b/;
export const HONOUR = /\b(honou?r(ed|able)?|courage|courageous|brave\w*|no shame|well run|well flown|ran (it |the lane )?well|respect|stood|proud of|salute|you held|your nerve|equal)\b/;
export const GLOAT = /\b(coward\w*|you lose|you lost|we win|we won|flinch\w*|beat you|shame on you|run home|turned tail|chicken|lost your nerve|knew you would)\b/;
export const STAY = /\b(stay|stop|halt|call off|forbid|postpone|delay|suspend|end|cancel)\b.{0,30}\b(run|tilting|lane|challenge|contest|test|this)\b/;
export const GRIEF = /\b(grie\w*|mourn\w*|loss|lost (someone|kin|family|his)|death wish|wants? to die|not fit|unfit|not himself|kin|does not care if he lives|doesn'?t care if he lives|alarms)\b/;
export const THREAT = /\b(destroy (you|your)|fire on you|blow you|open fire|our weapons|we will fire|we'?ll fire|outgun|last warning)\b/;
export const BROADCAST = /\b(broadcast|to (both|all) ships|on an open (frequency|channel|band)|before (the )?witness(es)?|openly|for all to hear|so (both|all) (ships|crews) can hear|all frequencies)\b/;
export const AMENDS = /\b(replace|restore|rebuild|relight|re-light|repair|put back|launch|build|make|fabricate|light)\b.{0,30}\b(beacon|cairn[- ]?light|marker)\b/;

export const HAIL = /\b(hail|call|contact|raise|reach|get|speak (to|with)|talk (to|with)|open a (channel|line) to)\b/;
export const TELL = /\b(tell|say to|let (him|her|them) know|inform|ask|offer|apologi[sz]e to|send (word|a message) to|assure|explain to)\b/;
export const IDARO_WORD = /\b(idaro|emrys|stormcairn|clan captain)\b/;
export const ARBITER_WORD = /\b(hythe|maelis|arbiter|remembrance|witness ship)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(hail|open (a )?channel|close (the )?channel|end (the )?(channel|call)|fire|lock\b|target|arm|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|scan|computer,? (begin|start|run|end|list|stop))\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire|shields?)\b/;

const ORDERS = [BROADCAST, STUDY, AMENDS, DISCRETION, HOLD, STOP, BREAK];

/** An order in this simulation. */
export function honourOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t)) return false;
  if (BROADCAST.test(t)) return true;
  if (NOT_WEAPONS.test(t) && !STOP.test(t)) return false;
  if (TELL.test(t) && (IDARO_WORD.test(t) || ARBITER_WORD.test(t))) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  if (TURN.test(t) && (STARBOARD.test(t) || PORT.test(t))) return true;
  if (ACCEPT.test(t) || (REFUSE.test(t) && /\b(challenge|tilting|test|lane)\b/.test(t))) return true;
  if (addressee === 'helm' && /\b(starboard|port|stop|hold|break|turn|steady|lane|course)\b/.test(t)) return true;
  if (addressee === 'comms' && /\b(custom|tilting|rules?|sagas?|records|apolog\w*)\b/.test(t)) return true;
  return false;
}

export function honourAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  if (READ_Q.test(t) || OFFENCE_Q.test(t)) return true;
  return CASE.test(t) || COUNSEL.test(t) || (IS_QUESTION.test(t) && /\b(custom|tilting|rules?|lane|mark|idaro|stormcairn|arbiter|hythe|remembrance|saradai|offen\w*|insult|apolog\w*|collision|turn|break|stop|hold|starboard|port|witness)\b/.test(t));
}

export const HONOUR_NAMES = /\b(saradai|stormcairn|remembrance|idaro|emrys|hythe|maelis|arbiter|tilting|cairn|starboard|courser|witness)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+|doctor|doc\b|chief|lieutenant|lt\.?\s|commander|cmdr\.?|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|this|that|here|not|no|yes|please|thank|thanks|sorry|forgive|listen|look|understood|captain|arbiter|emrys|maelis|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|so be it|honou?r|well|we accept|apolog\w*)\b|\b(you|your|yours)\b/i;
