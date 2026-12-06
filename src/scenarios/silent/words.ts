/** Words for Silent Running: orders to the Chief, Szabo, the helm and the bridge, reports to Fleet, and lines to the picket. */

/** The Chief: power states. */
export const DARK = /\b(go dark|run(ning)? dark|take us dark|black ?out|rig (the ship )?for (silent|ultra[- ]?quiet) running|begin silent running|(go to |rig for )?silent running|run(ning)? silent|minimum power|(all )?non[- ]?essential (power|systems) (off|down)|cut (all )?(non[- ]?essential )?power|power (everything|it all|us) down|kill (the |our )?(power|emissions)|go cold|run cold|full dark|dark ship|dark mode|everything dark|lights out)\b/;
export const QUIET = /\b(bring (up )?(the )?passives?( sensors| systems| array)?( back)?( up| online)?|passive (sensors|systems|array) (up|on|online|back)|quiet running|back to quiet|run(ning)? quiet|restore (the )?passives?|sensors back (up|on)|passive only|passives? (back )?up|bring (the )?sensors back)\b/;
export const NORMAL = /\b(restore (full|normal|all) power|normal power|power (us |everything |it |the ship )?(back )?up|bring (everything|all systems|the ship) (back )?(up|online)|normal running|end silent running|stand down from silent running|all systems (back )?online)\b/;
/** Szabo: their traffic. */
export const LISTEN = /\b(listen|monitor|intercept|eavesdrop|tap|read|decode|decrypt|break|copy|work)\b.{0,30}\b(traffic|signals?|comms|transmissions?|chatter|messages|their (channel|net|band)|the fleet'?s? (comms|traffic))\b/;
/** The Chief: keep the receivers on the batteries while the ship is dark. */
export const DARK_LISTEN = /\b(listen\w*|receiv\w*|hear\w*)\b.{0,40}\b(while (we'?re|we are|we'?re running|running) (dark|cold)|on (the )?batter(y|ies)|in the dark|when we'?re dark|dark)\b|\b(patch|rig|wire|hook|run)\b.{0,30}\b(comms|receivers?|array|listening|szabo)\b.{0,30}\b(batter(y|ies)|cold|dark)\b/;
/** The Chief: dump the heat. */
export const VENT = /\b(vent|dump|purge|shed|bleed( off)?|blow off|radiate|get rid of)\b.{0,20}\b(the |our )?(heat|excess heat|heat ?sinks?|sinks?|thermal load|waste heat)\b/;
export const AFT = /\b(aft|astern|away from (them|the fleet|the picket|the tangent|the line|the exercise|the directorate)|behind us|dorsal|toward (isa space|home|whinmoor)|the far side|our side)\b/;
/** A cold probe. */
export const PROBE = /\b(launch|drop|release|push( out)?|deploy|eject|send out|put out|float)\b.{0,25}\b(probe|sensor buoy|listening buoy|drone)s?\b/;
/** The helm: stations. */
export const PULL_BACK = /\b(pull back|fall back|back off|open the range|move (us )?(back|away from the line)|ease (us )?back|withdraw to the deep|drop back|back to the deep|into the deep|further back|out of (their )?(sensor )?range|get (us )?back from the line|step back|retire to the deep)\b/;
export const CROSS = /\b(cross (the|over the) line|across the line|into the (zone|marches)|over the line|enter the (zone|marches)|go in closer across)\b/;
export const CLOSER = /\b(move closer|drift (us )?(closer|up|in|forward)|move (us )?(up|in)\b|close (the range|in)|take us (closer|in|forward)|creep (closer|in|forward)|edge (closer|in|forward)|get (us )?closer|nearer|ease (us )?(forward|in|closer)|back to the edge|up to the (line|edge)|to the edge)\b/;
export const DRIFT = /\b(drift|coast|cold thrusters|thrusters only|on thrusters|ballistic|no drive|without (the )?drive|quietly|gently)\b/;
/** Leave the watch altogether. */
export const LEAVE = /\b(slip away|slip out|withdraw( from the (watch|mission|line|area))?|leave (the area|the line|station|the marches|the watch|now)|break off( the watch)?|abort the (watch|mission)|head home|go home|coast (out|away|home)|return to (base|whinmoor|isa space)|end the watch|get us out( of here)?|bug out)\b/;
/** Varga: an active sweep. */
export const PING = /\b(active (scan|sweep|ping|sensors)|ping (them|the picket|the fleet|the tangent|her)|go active|light (them|her) up)\b/;

/** Reports to Fleet. */
export const POST_WORD = /\b(fleet|whinmoor|solberg|the post|listening post|intelligence|ingrid)\b/;
export const REPORT = /\b(report|send|signal|burst|transmit|tell|inform|warn|alert|notify|message|let)\b.{0,40}\b(fleet|whinmoor|solberg|the post|listening post|intelligence)\b|\b(send|transmit|burst|file|make)\b.{0,20}\b(the |our |a )?(report|findings|assessment|picture|what we (have|know))\b/;
const NEG = /\b(not|isn'?t|no|nothing like|rather than|instead of) (a |an |the )?(strike|attack|raid|assault|sensor( net| trial)?|test|drill|exercise)\b/g;
export const STRIKE_W = /\b(strike|attack|raid|assault|harwick|they'?re coming|hit (us|the station)|invasion|real thing)\b/;
export const SENSOR_W = /\b(sensors?|detector|net|testing (a|something)|a test of|find (dark|cold) ships|trial)\b/;
export const DRILL_W = /\b(only an exercise|just an exercise|an exercise|a drill|just a drill|only a drill|training|nothing to worry|not a threat|no threat|harmless|genuine exercise|real exercise|misread|false alarm|what it says|stand (the squadron |fleet )?down)\b/;
/** What a report says: 1 a drill, 2 a strike, 3 a sensor trial, 0 nothing stated. */
export function reportClaim(t: string): 0 | 1 | 2 | 3 {
  const x = t.replace(NEG, ' ');
  if (STRIKE_W.test(x)) return 2;
  if (SENSOR_W.test(x)) return 3;
  if (DRILL_W.test(x) || DRILL_W.test(t)) return 1;
  return 0;
}
export const HOLD_FLEET = /\b(hold (the |your |off the )?(squadron|surge|fleet)|(give|need|want) (us |me )?(more |a little more |some more )?time|wait for (our|my|the) report|don'?t (move|send|surge)|stand by|not yet|a few more minutes|hold off|be patient|keep the squadron (back|home)|more minutes)\b/;

/** Lines to the picket. */
export const OBSERVE_ASK = /\b(observe|observers?|watch (openly|your exercise|the rest|it)|invite|invitation|may we watch|let us watch|open observation|in the open)\b/;
export const IDENTIFY = /\b(this is the (isv )?halcyon|isv halcyon|we are (the )?isa|we'?re (the )?isa|isa (ship|vessel|survey cruiser|cruiser)|identify ourselves|we'?re (the )?halcyon|we are the halcyon|halcyon here|on (our|the isa) side of the line|in isa space)\b/;
export const THREAT = /\b(destroy (you|your)|fire on you|blow you|open fire|our weapons|we will fire|we'?ll fire|outgun|last warning|or else|back off or)\b/;
export const BROADCAST = /\b(broadcast|to (both|all) (ships|parties)|on an open (frequency|channel|band)|for all to hear|all frequencies)\b/;

/** Questions. */
export const WHAT_Q = /\b(what (are|is) (they|the fleet|the directorate|the exercise|hammerfall) (doing|up to|for|after)|what do we (have|know)|what'?s the picture|the picture|your (read|assessment|lean)|is it (real|a drill|an exercise|a strike|an attack|a test)|what is (it|hammerfall|this exercise|the exercise)|lean|how sure|how certain)\b/;
export const HEAT_Q = /\b(heat|thermal|sinks?|how long can we (stay|hold|run|keep)( (dark|quiet|cold))?|temperature|how hot|when (do|must) (we|you) vent)\b/;
export const PICKET_Q = /\b(picket|tangent|her beat|next pass|when (is|will) she|where is she|the beat|patrol|reuter)\b/;
export const TIME_Q = /\b(how long|how much time|time left|when does (it|the exercise|hammerfall) end|minutes left)\b/;
export const COUNSEL = /\b(what do you (think|recommend|suggest|advise)|your (advice|opinion|recommendation)|what would you do|what should (we|i) do|recommend)\b/;
export const CASE = /\b(what do we (have|know)|where are we|summar\w*|recap|status|situation)\b/;

export const HAIL = /\b(hail|call|contact|raise|reach|get|speak (to|with)|talk (to|with)|open a (channel|line) to)\b/;
export const TELL = /\b(tell|say to|let (him|her|them) know|inform|ask|offer|propose|suggest to|send (word|a message) to|assure|explain to|warn|order|instruct)\b/;
export const PICKET_WORD = /\b(tangent|picket|reuter|annika|the frigate|the directorate)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(hail|open (a )?channel|close (the )?channel|end (the )?(channel|call)|fire|lock\b|target|arm|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|scan (the )?(tangent|picket|frigate|area|halcyon|whinmoor|post|listening post|fleet|exercise)|computer,? (begin|start|run|end|list|stop)|all stop|full stop|hold (position|station))\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire|shields?)\b/;
const NOT_REROUTE = /\bpower (to|from) (the )?(shields|weapons|engines|sensors|helm|tractor|transporter|jump)/;

const ORDERS = [DARK, QUIET, NORMAL, LISTEN, DARK_LISTEN, VENT, PROBE, PULL_BACK, CROSS, CLOSER, LEAVE, PING, REPORT, BROADCAST];

/** An order in this simulation. */
export function silentOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t)) return false;
  if (NOT_REROUTE.test(t)) return false;
  if (NOT_WEAPONS.test(t) && !/\bheat\b/.test(t)) return false;
  if (BROADCAST.test(t)) return true;
  if (TELL.test(t) && (POST_WORD.test(t) || PICKET_WORD.test(t))) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  if (addressee === 'comms' && /\b(traffic|fleet|whinmoor|report)\b/.test(t)) return true;
  if (addressee === 'engineering' && /\b(heat|vent|dark|power|quiet|probe)\b/.test(t)) return true;
  return false;
}

export function silentAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  if (WHAT_Q.test(t)) return true;
  return CASE.test(t) || COUNSEL.test(t) || TIME_Q.test(t) || HEAT_Q.test(t) || (IS_QUESTION.test(t) && /\b(picket|tangent|reuter|fleet|whinmoor|solberg|exercise|hammerfall|harwick|marches|line|heat|dark|quiet|beat|squadron|strike|drill|sensor|report|probe)\b/.test(t));
}

export const SILENT_NAMES = /\b(whinmoor|solberg|ingrid|tangent|reuter|annika|wehr|ferdinand|hammerfall|harwick|elvet|marches|picket|heat|vent|dark|squadron|trial|exercise|strike)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+osei|doctor osei|chief|lieutenant|lt\.?\s|commander(?!\s+solberg)|cmdr\.?(?!\s+solberg)|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|they'?re|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|commander solberg|captain reuter|ingrid|annika|hammerfall|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|don'?t|hold|give|wait|stand|send|let'?s|propose|i propose|it is|only|just)\b|\b(you|your|yours)\b/i;

/**
 * A message for Fleet that belongs to this exercise ("tell Fleet it is only an exercise", "send Fleet
 * our report", "tell Fleet we need more time"): in Silent Running, Fleet Intelligence at Whinmoor is part
 * of the simulation, so these go to the scenario rather than to exercise control.
 */
export function silentFleetReply(t: string): boolean {
  return REPORT.test(t) || HOLD_FLEET.test(t) || reportClaim(t) > 0;
}
