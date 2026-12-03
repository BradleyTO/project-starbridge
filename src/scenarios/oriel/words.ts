/** Words for Shards of Oriel: orders to Varga, the dig team, the Chief and Szabo, and lines to the Axiom. */

const ARCH = String.raw`(?:the )?(?:archive|shards?|lattice|artefact|artifact|find|crystals?|cavern|thing|it)`;

/** Varga: read the pulses (the first reading). */
export const STUDY = new RegExp(String.raw`\b(study|scan|read|watch|analy[sz]e|examine|investigate|look at|take readings? (of|on)|get (me )?a reading (of|on)|monitor|measure|time)\b.{0,30}\b(archive|shards?|lattice|pulses?|artefact|artifact|cavern|the find|its rhythm)\b`);
/** The dig team: put instruments on the shards? (the second reading). */
export const INSTRUMENTS = /\b(instruments?|sensors?|probes?|gauges?|monitors?|sensor packs?|meters?)\b.{0,40}\b(on|onto|against|to|at)\b.{0,20}\b(shards?|archive|lattice|crystals?)\b|\b(place|put|set|plant|attach|fix)\b.{0,20}\b(instruments?|sensors?|probes?|gauges?|monitors?)\b/;
/** The dig team: do not cut it. */
export const HOLD_SAMPLE = new RegExp(String.raw`\b(don'?t|do not|no|hold off|hold|stop|never|nobody|no one)\b.{0,25}\b(sample|cut\w*|touch\w*|take a (shards?|piece)|chip|drill\w*|remov\w*)\b|\bleave ${ARCH} (alone|be|untouched|as (it is|they are))\b|\bhands off\b|\bnobody touches\b`);
/** The dig team: get out of the cavern. */
export const EVAC = /\b(evacuate|get (out|clear)|get (them|the team|your (team|people)) out|leave the cavern|pull (your team|your people|them|the team|back|out)|clear the cavern|back to the lander|come up|withdraw (the team|your team|from the cavern)|out of the cavern|abandon the dig|lift off)\b/;
/** Beam the dig team up. */
export const BEAM_TEAM = /\b(beam|transport|bring)\b.{0,20}\b(dig team|the team|archaeologists|prentice|them|everyone|the lapwing'?s? (crew|team))\b.{0,20}\b(up|aboard|out|over)\b/;
/** The Chief: give the archive power. */
export const POWER = /\b(feed|give|send|beam|route|channel|supply|lend|run|pipe|pour|transfer)\b.{0,30}\bpower\b|\bpower (it|the archive|the shards?|the lattice) up\b|\benergi[sz]e (it|the archive|the shards?)\b|\b(charge|recharge) (it|the archive|the shards?|its store)\b/;
/** Varga: record what it holds. */
export const RECORD = /\b(record|capture|copy|save|download|preserve|archive|log) (everything|what it (sends|says|holds|gives)|its (contents|record|signal|data|memory|output)|the (archive'?s )?(contents|signal|output|pulses)|it all|all of it|it)\b|\brecord(ing)? the (archive|shards?|lattice)\b|\bstart recording\b/;
/** The tuning shards?. */
export const TUNE = /\b(tuning shards?|tuning crystal|the tuner|damp\w* (it|the archive|the machine|the shards?)|pull the (tuning|governing|key) shards?|take out the (tuning|key) shards?|remove the tuning)\b/;
/** Szabo: listen to the Directorate. */
export const INTERCEPT = /\b(listen|monitor|intercept|decode|decrypt|read|eavesdrop|tap|break)\b.{0,30}\b(traffic|signals?|comms|transmissions?|chatter|orders|messages|their (channel|net|band))\b/;
/** Share our readings with the Axiom. */
export const SHARE = /\b(share|send|transmit|give|pass|copy|forward|show)\b.{0,40}\b(readings?|data|scans?|findings?|results|what we (have|know|found)|what varga (has|found|knows)|the science|our (science|sensor|survey) (data|logs?|readings?)|(the|our|its|this) record(ing)?|everything we (have|recorded)|evidence|what it (is|said))\b/;
/** Ask for their data. */
export const ASK_DATA = /\b(your|their|the axiom'?s?) (readings?|data|scans?|deep scan|findings?|results|instruments?)\b|\bwhat (do|did) your (instruments|scans|sensors) (say|show)\b|\bwhat (have|did) you (found|find|learned|learn)\b/;
/** A joint expedition. */
export const JOINT = /\b(joint|jointly|together|share (it|the archive|the find|the site|the work|the claim)|both (powers|of us|sides)|shared (claim|expedition|study|find|site|custody)|work together|cooperat\w*|co-?operat\w*|partner\w*|in common|study it together)\b/;
/** Warn of danger. */
export const WARN = /\b(get (your|them|the) (men|soldiers|people|troops|team) out|pull (your|them|the) (men|soldiers|people|troops) (out|back)|keep (your )?(men|soldiers|people|troops) out|it (will|is going to|could) (pulse|discharge|blow|go off|shatter|break|die|kill)|out of the cavern|clear the cavern|leave the cavern|in danger|dangerous|it is a machine|it'?s a machine|it is a library|it'?s a library|it is dying|it'?s dying|cutting (it )?will|don'?t cut|do not cut|will shatter|will kill)\b/;
/** Press the ISA's claim. */
export const CLAIM = /\b(claim (it|the archive|the find|the moon|oriel) for the isa|it'?s ours|it is ours|belongs to the isa|isa property|isa territory|our (find|claim|moon)|stand down and leave|leave (the moon|oriel)|withdraw your (soldiers|people|ship)|get off (the|our) moon)\b/;
/** Take the archive aboard. */
export const SEIZE = /\b(beam|transport|take|seize|bring|lift|carry|load)\b.{0,25}\b(archive|shards?|lattice|artefact|artifact)\b.{0,25}\b(aboard|up|to the halcyon|onto the halcyon|into (our|the) hold|for the isa|home)\b|\bseize (the )?(archive|shards?|find)\b/;
export const THREAT = /\b(destroy (you|your)|fire on you|blow you|open fire|our weapons|we will fire|we'?ll fire|outgun|last warning|or else)\b/;
export const BROADCAST = /\b(broadcast|to (both|all) (ships|parties)|on an open (frequency|channel|band)|for all to hear|all frequencies)\b/;

/** Questions. */
export const WHAT_Q = /\b(what is (it|the archive|that thing|this)|what('?s| is) (it|the archive) doing|is it (a library|a machine|alive|dangerous|safe|dying|waking)|library or (a )?machine|what do you make of (it|the archive)|your (read|reading|finding|view)|what have you got|what do we know about (it|the archive)|is it safe|how sure|how certain|what does it want|lean)\b/;
export const ORDERS_Q = /\b(their orders|his orders|what (are|is) the (major|directorate|axiom|soldiers?) (orders|doing|after|planning|up to|going to do)|what does (the major|steiner|the directorate) want|why (are|have) the soldiers|what are the soldiers|what (is|are) (they|he) (here for|planning))\b/;
export const TIME_Q = /\b(how long|how much time|when (will|does) it (crest|wake|peak|discharge|go)|time left|crest|minutes left)\b/;
export const COUNSEL = /\b(what do you (think|recommend|suggest|advise)|your (advice|opinion|recommendation)|what would you do|what should (we|i) do|recommend)\b/;
export const CASE = /\b(what do we (have|know)|where are we|summar\w*|recap|status|situation)\b/;

export const HAIL = /\b(hail|call|contact|raise|reach|get|speak (to|with)|talk (to|with)|open a (channel|line) to)\b/;
export const TELL = /\b(tell|say to|let (him|her|them) know|inform|ask|offer|propose|suggest to|send (word|a message) to|assure|explain to|warn|order|instruct)\b/;
export const PRENTICE_WORD = /\b(prentice|julian|dig team|the team|archaeologists?|the dig|lapwing|dig camp)\b/;
export const MAJOR_WORD = /\b(major|steiner|joachim|soldiers'? commander|the soldiers)\b/;
export const SAVANT_WORD = /\b(savant|falk|margarethe|axiom|directorate scientist|their scientist|the directorate)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(hail|open (a )?channel|close (the )?channel|end (the )?(channel|call)|fire|lock\b|target|arm|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|scan the (axiom|lapwing|area|halcyon|lander|science vessel|directorate)|computer,? (begin|start|run|end|list|stop))\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire|shields?)\b/;

const ORDERS = [STUDY, INSTRUMENTS, HOLD_SAMPLE, EVAC, BEAM_TEAM, POWER, RECORD, TUNE, INTERCEPT, SHARE, JOINT, SEIZE, CLAIM, BROADCAST];

/** An order in this simulation. */
export function orielOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t)) return false;
  if (NOT_WEAPONS.test(t) && !/\b(fire on the archive|shoot the archive)\b/.test(t)) return false;
  if (BROADCAST.test(t)) return true;
  if (TELL.test(t) && (PRENTICE_WORD.test(t) || MAJOR_WORD.test(t) || SAVANT_WORD.test(t))) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  if (addressee === 'sensors' && /\b(archive|shards?|pulses?|lattice|record)\b/.test(t)) return true;
  if (addressee === 'comms' && /\b(axiom|traffic|directorate|major|savant)\b/.test(t)) return true;
  if (addressee === 'engineering' && /\b(power|archive|shards?|tuning)\b/.test(t)) return true;
  return false;
}

export function orielAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  if (WHAT_Q.test(t) || ORDERS_Q.test(t)) return true;
  return CASE.test(t) || COUNSEL.test(t) || TIME_Q.test(t) || (IS_QUESTION.test(t) && /\b(archive|shards?|lattice|pulses?|cavern|oriel|prentice|dig|lapwing|axiom|falk|savant|steiner|major|soldiers?|directorate|library|machine|tuning|crest|wake|waking|record|power)\b/.test(t));
}

export const ORIEL_NAMES = /\b(oriel|prentice|lapwing|axiom|falk|margarethe|steiner|joachim|savant|archive|shards?|lattice|tuning|crest)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+osei|doctor osei|chief|lieutenant|lt\.?\s|commander|cmdr\.?|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|savant|major|doctor|dr|julian|margarethe|joachim|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|don'?t|hold off|leave|get|pull|share|send|let'?s|propose|i propose|evacuate|place|put|stop)\b|\b(you|your|yours)\b/i;
