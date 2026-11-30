/** Words for Exodus at Cinder Vale: the tow, the convoy's order, scans, the point, and lines to the ships. */
import { SHIP_KEYS, SHIP_WORD, type ShipKey } from './setup';

/** The Halcyon's tractor on one ship. */
export const TOW = /\b(tow|towing|tractor|take (?:\w+ ){0,3}in tow|put (?:a |our )?(?:tractor|tow) on|lock (?:a |the )?tractor on|hitch|pull (?:her|them|the \w+) (?:along|through|in))\b/;
/** Let the tow go. */
export const RELEASE = /\b((?:release|drop|cut|slip|let go of|break|disengage|shut off|cancel) (?:the |our )?(?:tow|tractor|line)|cast (?:her |them )?off|cut (?:her|them|it) loose|let (?:her|them) go)\b/;
/** Marrow: pair the fast ships with the slow ones. */
export const CHAIN = /\b(tow ?chain|chain|pair (?:them|the ships|up|off)|organi[sz]e (?:the )?convoy|run the convoy|take (?:charge of|over) the convoy|(?:faster|fast) ships? (?:to )?(?:tow|take|help|pull)|have the fast(?:er)? ships|buddy (?:them|up)|double up)\b/;
/** Questions for Marrow's board. */
export const BOARD = /\b(board|convoy order|order of the convoy|who (?:can'?t|cannot|won'?t|will not|is not going to|isn'?t going to) make (?:it|the point|the jump|sennet)|who (?:makes|will make|can make) (?:it|the point)|who(?:'s| is) short|which ships|how short|etas?|the numbers|triage|who needs (?:a |the )?tow|who should (?:we|i) tow|who gets the tow|who do we tow|which (?:one|ship) (?:do|should) (?:we|i) tow)\b/;
/** Scans of a single ship. */
/** Lines to a master just hailed that do not name her ship. */
export const FOLLOW_UP = /\b(you lied|you'?re lying|you are lying|we counted|we know you|our scans? show|only \d+ aboard|you have only|you only have|dump (?:your|the) (?:cargo|hold)|open your hold|empty your hold)\b/;
export const SCAN = /\b(scan|sweep|count|check|read|look at|examine|probe)\b/;
/** Science on the jump point. */
export const STUDY = /\b(study|scan|analy[sz]e|watch|read|look at|survey|monitor|measure|model|sweep)\b.{0,30}\b(jump point|sennet|the point|window|the gap|the gate)\b|\b(jump point|sennet|the point|window)\b.{0,30}\b(stable|stability|closing|close|study|reading)\b/;
export const POINT_Q = /\b(jump point|sennet|the point|window|when (?:does|will) (?:it|the window|the point) close|how long (?:have we|do we have|until)|time left|how much time|minutes left|closing)\b/;
/** Dump a hold. */
export const DUMP = /\b(dump|jettison|ditch|shed|vent|get rid of|cut loose|throw (?:out|over)|lighten)\b.{0,30}\b(cargo|hold|load|cores?|freight|her|it|everything)\b|\b(cargo|hold|cores?)\b.{0,20}\b(over ?board|out the (?:hatch|lock))\b/;
/** "We know how many you carry": confronting a ship's count. */
export const CONFRONT = /\b(we know|you (?:have|carry|are carrying)|you'?(?:ve| have) got|only (?:\d+|a few|one|two)|lying|lie|lied|liar|not (?:\d+|that many|six|seven)|our scans?|life signs|the truth|nowhere near|how many (?:people|souls|aboard)|count)\b/;
export const CARGO_TALK = /\b(cargo|hold|cores?|refinery|freight|load|drive trouble|drive|engine trouble|engines?)\b/;
/** Send a ship to shelter at Lantry. */
export const SHELTER_W = /\b(shelter|lantry|wait (?:it )?out|turn (?:her |them )?back|go back|lie up|hole up|ride it out|wait for the next|stand off and wait|seek shelter|take shelter)\b/;
/** Speaking to the whole convoy. */
export const BROADCAST = /\b(broadcast|tell (?:the )?convoy|tell (?:all|every) (?:the )?ships?|tell everyone|all ships|address the convoy|speak to the convoy|announce|to the (?:whole )?convoy|tell the refugees|signal the convoy|open (?:a )?(?:channel|line) to all|general (?:call|broadcast))\b/;
/** The Halcyon goes through the point now. */
export const THROUGH = /\b(take us through|go through|through the (?:point|jump point|gap|gate|window)|make for the point|break for the point|get us through|run for the point)\b/;
/** The Halcyon stays with the ship she is towing, whatever the clock. */
export const STAY = /\b(stay with (?:them|her|the \w+)|we stay|not leaving (?:them|her)|we won'?t leave|we will not leave|hold (?:the|our) tow|keep (?:the )?tow|don'?t (?:cast|let) (?:her |them )?(?:off|go)|keep towing|hold on to (?:her|them))\b/;
/** Lines to the convoy. */
export const PROMISE_ALL = /\b(every(?:one| one| ship|body)|all (?:of you|nine|ships|the ships)|no one|nobody|no ship)\b.{0,30}\b(make it|get through|gets? through|left behind|be left|through)\b|\b(i promise|we promise|you have my word|i give you my word|i guarantee)\b/;
export const HONEST = /\b(not every(?:one| ship)|not all|can'?t (?:promise|save|tow) (?:every|all|you all)|cannot (?:promise|save|tow)|some (?:of you|ships) (?:may|might|will) not|may not make it|might not make it|won'?t all make it|no promises|i won'?t lie|the truth is|honestly|i will not lie|here is the plan|the plan is|we are going to|we'?re going to)\b/;
export const CALM = /\b(stay (?:in|on) (?:formation|course)|hold (?:your |the )?(?:formation|course|order)|keep (?:formation|your places|calm|order)|stay calm|keep (?:your )?heads|don'?t (?:break|rush|panic)|in order|one at a time|wait your turn|take your (?:turn|place)|orderly)\b/;
export const COMPENSATE = /\b(compensat\w*|record (?:the |your )?loss|log (?:the |your )?loss|isa (?:will )?(?:cover|pay|record|log)|reimburse\w*|make (?:it|you) good|on the record|claim)\b/;

export const HAIL = /\b(hail|call|contact|raise|reach|get|speak (?:to|with)|talk (?:to|with)|open a (?:channel|line) to)\b/;
export const TELL = /\b(tell|say to|let (?:her|him|them) know|inform|assure|explain to|ask|order|warn|instruct|signal)\b/;
export const CASE = /\b(what do we (?:have|know)|where are we|summar\w*|recap|status|sitrep|how are we doing)\b/;
export const COUNSEL = /\b(what do you (?:think|recommend|suggest|advise)|your (?:advice|view|opinion|recommendation)|what would you do|what should (?:we|i) do|recommend)\b/;
export const FEAR_Q = /\b(mood|nerve|panic\w*|scared|afraid|frightened|morale|formation|how are they (?:holding|taking it))\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

/** "Do it anyway": confirming. */
export const CONFIRM = /^\s*(do it|go ahead|proceed|carry on|make it so|that'?s an order|you have your orders|i said do it|i insist|understood,? do it|yes,? do it|pair them|send it)( anyway| now| regardless|,? that'?s an order)?\s*[.!]?\s*$/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(open (a )?channel|close (the )?channel|end (the )?(channel|call)|lock\b|arm\b|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|computer,? (begin|start|run|end|list|stop))\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire)\b/;
/** Leaving altogether is the shared helm's business. */
const LEAVE = /\b(out of (the |this )?(system|area)|leave (the |this )?(system|area)|abandon)\b/;

/** The convoy ship a line names (the first one named), or null. */
export function shipIn(t: string): ShipKey | null {
  let best: { k: ShipKey; i: number } | null = null;
  for (const k of SHIP_KEYS) {
    const m = SHIP_WORD[k].exec(t);
    if (m && (!best || m.index < best.i)) best = { k, i: m.index };
  }
  return best?.k ?? null;
}
/** Every convoy ship a line names, in order. */
export function shipsIn(t: string): ShipKey[] {
  return SHIP_KEYS.map((k) => ({ k, m: SHIP_WORD[k].exec(t) })).filter((x) => x.m).sort((a, b) => a.m!.index - b.m!.index).map((x) => x.k);
}
const NAMED_NOT_MOSSBACK = (t: string) => shipsIn(t).some((k) => k !== 'mossback');

const ORDERS = [CONFIRM, RELEASE, CHAIN, STUDY, DUMP, BROADCAST, THROUGH, STAY];

/** An order in this simulation. */
export function exodusOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t) || LEAVE.test(t)) return false;
  if (NOT_WEAPONS.test(t)) return false;
  // "hail the Juniper": the seven ships without a slot are hailed here; the convoy and the Mossback
  // are hailed through the shared channel.
  if (/^\s*(?:\w+,\s*)?hail\b/.test(t)) return NAMED_NOT_MOSSBACK(t);
  if (CONFIRM.test(t)) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  const named = shipIn(t);
  if (named && (TOW.test(t) || SHELTER_W.test(t) || DUMP.test(t))) return true;
  if (named && named !== 'mossback' && (SCAN.test(t) || TELL.test(t) || HAIL.test(t) || CONFRONT.test(t))) return true;
  if (named === 'mossback' && SCAN.test(t) && /\b(life signs|count|how many|hold|cargo)\b/.test(t)) return true;
  if (TOW.test(t)) return true;
  // Follow-ups to a master just hailed, without naming her ship.
  if (FOLLOW_UP.test(t)) return true;
  if (SCAN.test(t) && /\b(convoy|all (?:the |of the )?ships|every ship|the refugees)\b/.test(t)) return true;
  if (addressee === 'xo' && /\b(convoy|pair|chain|board|order)\b/.test(t)) return true;
  if (addressee === 'sensors' && /\b(point|window|sennet|gate)\b/.test(t)) return true;
  if (addressee === 'helm' && /\b(through|point|tow)\b/.test(t)) return true;
  return false;
}

export function exodusAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  if (BOARD.test(t) || FEAR_Q.test(t)) return true;
  return CASE.test(t) || COUNSEL.test(t) || (IS_QUESTION.test(t) && (shipIn(t) !== null || /\b(convoy|point|sennet|window|tow|chain|ships?|people|souls|aboard|manifest|cargo|hold|lantry|shelter|cinder|vale|harbourmaster|abernethy|make it)\b/.test(t)));
}

export const EXODUS_NAMES = /\b(cinder|vale|sennet|lantry|abernethy|edith|harbourmaster|ilves|hanne|mossback|clementine|dovetail|juniper|fair|isle|wayfarer|hollyhock|tinker|tinkers|luck|ploughshare|plough|pryce|holm|tremaine|lindsay|doyle|sandvik|merriman|arkwright|convoy|tow|chain|jettison|shelter)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+|doctor|doc\b|chief|lieutenant|lt\.?\s|commander|cmdr\.?|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|harbourmaster|master|every|everyone|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|keep|stay|hold|get|go|send|move|follow|form|nobody|no one|some)\b|\b(you|your|yours)\b/i;
