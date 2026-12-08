/**
 * First Light at Taluun — the captain's words. Shared by the interpreter rule and the scenario.
 * Intent is read from general vocabulary, not fixed phrases. No imports: the parser depends on this file.
 */

/** Who a line is for. */
export const CREW_WORD = /\b(the crew|crew|everyone|all hands|ship'?s company|lower decks|the ship'?s people|our people|the people aboard)\b/;
export const ASHDOWN_WORD = /\b(coxswain|ashdown|halvard)\b/;
export const LAUNCH_WORD = /\b(petrel|the launch|hartwell|saskia)\b/;
export const TENDER_WORD = /\b(heron|quintero|mateus|the tender|rescue ship)\b/;
export const NAV_WORD = /\b(adeyemi|kofi|the navigator|navigator|helm|ensign)\b/;

export const TELL = /\b(tell|say to|let (him|her|them|the crew|everyone|the coxswain) know|inform|assure|explain to|put it to|make (it )?clear to|signal|reply to|answer|send (word|a message|a reply) to|ask|offer|propose (to)?|request|remind|give|order|instruct|address|speak to|talk to|brief|announce to|level with)\b/;

const CREW_NAME = "(?:the )?(?:crew|lower decks|ship'?s company|all hands|everyone)";
const ASHDOWN_NAME = '(?:(?:the )?coxswain(?: ashdown)?|ashdown|halvard)';
const LAUNCH_NAME = '(?:(?:the )?petrel|(?:the )?launch|(?:lt\\.? |lieutenant )?hartwell|saskia)';
const TENDER_NAME = '(?:(?:the )?heron|(?:captain )?quintero|mateus|the tender|the rescue ship)';
const NAV_NAME = '(?:(?:ens\\.? |ensign )?adeyemi|kofi|the navigator)';
const VERB_OBJ = '(?:tell|ask|inform|assure|signal|answer|reply to|remind|request|let|give|offer|send|explain to|say to|propose to|order|instruct|address|speak to|talk to|brief|level with)';

export type Who = 'crew' | 'ashdown' | 'launch' | 'tender' | 'nav';

/** Who a line of words is for: the direct object of a speech verb, then "to <someone>", then whoever is named first. */
export function addresseeOf(t: string): Who | null {
  const first = (res: [Who, RegExp][]) => {
    let best: { k: Who; i: number } | null = null;
    for (const [k, re] of res) {
      const m = re.exec(t);
      if (m && (!best || m.index < best.i)) best = { k, i: m.index };
    }
    return best?.k ?? null;
  };
  const mk = (pre: string) => [
    ['ashdown', new RegExp(`${pre}${ASHDOWN_NAME}\\b`)],
    ['crew', new RegExp(`${pre}${CREW_NAME}\\b`)],
    ['launch', new RegExp(`${pre}${LAUNCH_NAME}\\b`)],
    ['tender', new RegExp(`${pre}${TENDER_NAME}\\b`)],
    ['nav', new RegExp(`${pre}${NAV_NAME}\\b`)],
  ] as [Who, RegExp][];
  return first(mk(`\\b${VERB_OBJ}\\s+(?:the )?`)) ?? first(mk('\\b(?:to|with) (?:the )?')) ?? first([['ashdown', ASHDOWN_WORD], ['launch', LAUNCH_WORD], ['tender', TENDER_WORD], ['crew', CREW_WORD]]);
}

// ------------------------------------------------------------------ the crew ---

/** Speak to the whole ship. */
export const ADDRESS = /\b(address|speak to|talk to|tell|brief|announce(ment)? to|inform|level with|be (honest|straight) with|broadcast to|let)\b.{0,16}\b(the crew|crew|everyone|all hands|ship'?s company|lower decks)\b|\b(shipwide|ship-wide|all[- ]hands)\b.{0,14}\b(address|announcement|broadcast|message|channel|call)\b|\b(open|give me) (a |the )?(shipwide|ship-wide|all[- ]hands|intercom)( channel| line)?\b|^\s*(attention all hands|all hands)[,:!]/;
/** Honest words about the ship's situation. */
export const HONEST = /\b(we('re| are) lost|we are lost|lost|don'?t know (exactly |yet )?where|do not know (exactly |yet )?where|uncharted|off (the|every) chart|not sure where|computer('s| is) wrong|misfire|i won'?t lie|i will not lie|the truth|truthfully|honest(ly)?|straight with you|it will take (time|work|days)|no one knows we'?re here|nobody knows where we are|no promises)\b/;
/** A false assurance that help is coming. */
export const SAY_RESCUE = /\b(help|rescue|a ship|a rescue ship|the isa|fleet)\b.{0,12}\b(is|are)\b.{0,6}\b(on (its|the|their) way|coming|already (looking|coming)|nearly here)\b|\b(rescue|help) (is )?(coming|on its way)\b|\bthey('re| are) (coming|looking) for us\b/;
/** A claim that the position is known. */
export const SAY_KNOWN = /\bwe know (exactly |precisely )?where we are\b|\bwe('re| are) not lost\b|\b(our )?position is (fixed|known|certain)\b|\bwe have (a|our) (fix|position)\b|\bwe have a course (home)?\b|\bwe know the way home\b|\badeyemi (has|'?s) (fixed|found|plotted)\b/;
/** A promise of an easy homecoming. */
export const SAY_SOON = /\b(home|back) (by|in) (the morning|tomorrow|a day|a few hours|no time)\b|\bnothing to (worry|fear) about\b|\bthere is no danger\b|\beverything is (fine|under control)\b|\bit'?s nothing\b/;
/** What the Chief found (only true once she has found it). */
export const SAY_CAUSE = /\b(misfire|the drive|jump drive|coil|calibration|what happened|the cause|why it happened|what went wrong)\b/;
/** Give the off-watch crew real work. */
export const PURPOSE = /\b(put|give|set|assign|have|get|let|organi[sz]e)\b.{0,30}\b(off[- ]watch|crew|hands|ratings|everyone|people|volunteers)\b.{0,40}\b(survey|chart\w*|star ?(watch|count|survey)|sightings?|observ\w*|telescopes?|work|jobs?|tasks?|help (with|chart|plot)|name the star|repairs?)\b|\b(star survey|survey watch|observation rota|sky survey|work (parties|details))\b/;
/** Make the crew's name for the star official. */
export const NAME_STAR = /\b(name|call|log|christen|enter|record)\b.{0,25}\b(the star|this star|it)\b.{0,20}\btaluun\b|\b(let|have) the crew name (the|this) star\b|\b(name|call|log) (the |this )?star taluun\b|\bmake (it|the name|taluun) official\b|\btaluun it is\b/;
/** Let the crew rest. */
export const REST = /\b(stand down|rest|sleep|stood down)\b.{0,30}\b(off[- ]watch|crew|watch(es)?|hands|everyone|people|lower decks)\b|\b(rest rotation|sleep rotation|rest period|sleep shift|extra sleep|hot meal|proper meal|double the rest|shorter watches|shorten the watches|watch rotation)\b|\b(off[- ]watch|crew|everyone|hands)\b.{0,20}\b(get|take|to|should|can) (some )?(rest|sleep)\b/;
/** Rations. */
export const RATION = /\b(ration\w*|cut (the )?(food|meals|stores)|short rations|half rations|food (cut|allowance))\b/;
export const RATION_UNFAIR = /\b(except|exempt|spare|excluding|but not|apart from)\b.{0,15}\b(officers?|the bridge|wardroom)\b|\bofficers?\b.{0,20}\b(full rations|keep (their|full)|exempt|extra|more)\b|\bnot (for )?(the )?officers\b/;
export const RATION_NONE = /\b(no (rationing|ration cut|cuts?)|full rations( for everyone)?|don'?t ration|do not ration|keep (the )?rations (as they are|normal|full)|no need to ration)\b/;

// ------------------------------------------------------------------ the sky and the drive ---

export const SCAN_SKY = /\b(look at|study|read|survey|check|scan|map|chart|examine|observe)\b.{0,20}\b(the sky|the stars|the star ?field|starfield|the heavens|what we can see|the night sky|the stars around us)\b/;
export const CHECK_COMPUTER = /\b(check|verify|test|compare|confirm|doubt|question|cross[- ]check|sanity[- ]check)\b.{0,30}\b(computer'?s?|nav(igation)? (computer|core|solution)|the solution|its position)\b/;
export const COMPUTER_COURSE = /\b(lay in|use|trust|take|follow|jump on|set|accept|go with)\b.{0,25}\b(the computer'?s?|nav(igation)? computer'?s?|computer'?s (position|solution|course|fix))\b/;
export const SPECTRUM = /\b(spectr\w*|spectrograph|spectroscop\w*)\b|\b(identify|analy[sz]e|classify)\b.{0,20}\b(the )?(red star|carbon star|stars?|star'?s light|double|cluster)\b/;
export const SIGHT = /\b(hand[- ]sighting|by eye|naked eye|sextant|your (own )?eyes|look for yourself|what do you see|recogni[sz]e\w*|hand[- ]charts?|academy charts?|by hand|take a sighting|eyeball)\b/;
export const BASELINE = /\b(send|launch|take|fly|get)\b.{0,30}\b(petrel|launch|hartwell)\b.{0,50}\b(baseline|parallax|second (sighting|point|position|view)|sighting|triangulat\w*|measure\w*|out)\b|\b(parallax|baseline)\b/;
export const LAUNCH_RELAY = /\b(petrel|launch|hartwell)\b.{0,50}\b(relay|repeat|carry|rebroadcast)\w*\b|\b(relay|carry|rebroadcast)\b.{0,30}\b(call|signal|distress|message)\b.{0,30}\b(petrel|launch)\b/;
export const FURTHER = /\b(go|fly|push|head|take her|carry on)\b.{0,15}\b(further|farther|beyond|past the line|another hour|out more)\b|\b(permission|leave) (granted|to go further)\b|^\s*granted\b|\blonger baseline\b/;
export const HOLD_LINE = /\b(stay|keep|hold|remain)\b.{0,15}\b(inside|within|at|to|on)\b.{0,10}\b(the line|the limit|safe range|your line)\b|^\s*(no|denied|negative)\b|\bnot (beyond|past) the line\b|\bcome (back|home)\b/;
export const PLOT = /\b(plot|fix|work out|calculate|compute|find|establish|determine|figure out|triangulate)\b.{0,25}\b(our |the ship'?s |the )?(position|fix|where we are|location|way home|course home|route home)\b|\bplot (a )?course home\b|\bstart (the|your) plot\b/;
export const CROSS_CHECK = /\b(check|verify|cross[- ]check|confirm|double[- ]check|go over|recheck)\b.{0,25}\b(adeyemi'?s?|the navigator'?s|his|the helm'?s|the)?\s*(fix|plot|plotted position|numbers|figures|work)\b/;
export const REASSURE_NAV = /\b(not your fault|wasn'?t your fault|was not your fault|no one blames you|nobody blames you|i (trust|need|believe in) you|you did (nothing wrong|everything right|well)|you can do (this|it)|i (have|'ve got) (faith|confidence) in you|stop (rechecking|blaming yourself)|the misfire wasn'?t you|let the misfire go|forget the misfire|it wasn'?t you)\b/;
export const REST_NAV = /\b(let him (rest|sleep)|rest (him|adeyemi|the navigator|the ensign|our navigator)|(relieve|rest) (him|adeyemi) for a watch|relieve (him|adeyemi|the navigator|the helm)|agreed,? doctor|do it,? doctor|send him to (rest|bed|his quarters)|he (can|should|may) rest|stand (him|adeyemi) down|your call,? doctor|as you say,? doctor|yes,? doctor|adeyemi (rests|takes a watch off|stands down)|give him a watch off)\b/;
export const OVERRULE_NAV = /\b(he (keeps|stays|carries on|works|continues)|keep (him|adeyemi) (on|at|working)|no,? doctor|overrule\w*|not now,? doctor|he stays at (the|his) (plot|post|station)|i need him (now|on the plot|at the plot))\b/;
export const DIAG = /\b(diagnos\w*|inspect|check|look at|examine|test|investigate|find out what)\b.{0,30}\b(the )?(jump drive|drive|jump coils?|coils?|field coils?|misfire|calibration)\b|\bwhat (did the misfire do|happened) to (the|our) (jump )?drive\b|\bwhat caused the misfire\b/;
export const HOP = /\b(test|calibration|short|trial|micro)[- ]?(hop|jump)\b|\bhop\b.{0,20}\b(measure|calibrat|test)\w*|\bmeasure (the )?(drift|drive'?s? error|calibration)\b/;
export const BOOST = /\b(boost|amplify|power up|more power to|push power to|route power to|feed)\b.{0,30}\b(transmitter|the call|signal|distress (call|beacon)|comms|antenna|array|the relay)\b|\b(jump coils?|coils?|the drive)\b.{0,30}\b(transmitter|signal|the call|antenna)\b/;
export const CALL = /\b(send|transmit|broadcast|put out|get out|launch|sound)\b.{0,20}\b(a |the |our )?(distress (call|signal|beacon|message)|mayday|call for help|signal for help|call)\b|\bdistress (call|signal|beacon)\b|\bcall for help\b|\bmayday\b/;
export const POSITION_SEND = /\b(send|transmit|give|pass|tell|relay|update)\b.{0,30}\b(them |the heron |quintero )?(our )?(position|fix|coordinates|where we are)\b/;

// ------------------------------------------------------------------ the trouble below and the petition ---

export const INCIDENT_HEAR = /\b(hear (them|both|both sides|them out|each|what happened)|bring (them|both( of them)?|the two)\b.{0,20}\b(to me|to my|up|in)|find out what happened|get (the|both) (stories|sides)|talk to (them|both|the two)|their side|listen to (them|both))\b/;
export const INCIDENT_PUNISH = /\b(brig|confine\w*|lock (them|him|her) up|put (them|both) on (report|charges)|charge (them|both)|punish\w*|dock (their|his|her)|stop (their|his|her) rations|extra duty|discipline (them|both)|make an example|throw (them|both))\b/;
export const INCIDENT_IGNORE = /\b(let it go|ignore (it|them|the fight)|forget (it|the fight)|leave it)\b/;
export const PETITION_HEAR = /\b(i('ll| will)? hear|hear (it|them|the petition|you|her|him)( out)?|let'?s hear|tell me (what|their)|what are they asking|go on|show me (the|their) petition|read (me )?the petition|i'?m listening|bring (it|the petition|them) (to me|up))\b/;
export const PETITION_EXPLAIN = /\b(because|the computer('s| is)? (wrong|false|lying)|computer'?s position (is )?(wrong|false)|wait for (the|adeyemi'?s|a) fix|until (we have|adeyemi has) a fix|a blind jump|jump blind|without a fix|we don'?t know where|we'?d be guessing|a guess|further out|adeyemi (will|is going to|can) (have|give|plot|fix)|when we have a fix|the drift|the coil|here'?s why|the reason)\b/;
export const PETITION_DISMISS = /\b(denied|request denied|out of the question|mutiny|mutinous|insubordinat\w*|get off (my|the) bridge|dismissed|how dare|not your place|end of discussion|no discussion)\b/;
export const PETITION_ACCEPT = /\b(very well,? (we|i)('ll| will)? jump|we jump now|agreed,? we jump|you('re| are) right,? (we|let'?s) jump|we('ll| will) jump (now|on the computer)|jump on the computer'?s (position|solution|fix)|do as they ask|grant (the|their) petition|accept (the|their) petition|petition (is )?granted)\b/;

// ------------------------------------------------------------------ questions ---

export const CREW_Q = /\b(how (is|are) (the )?crew|crew'?s (morale|mood|state)|morale|how are (the )?(people|hands|lower decks) (holding|doing)|what do(es)? (the )?crew need|mood (below|aboard)|how are we holding)\b/;
export const NAV_Q = /\b(how is (adeyemi|the helm|the navigator|kofi)|is adeyemi (alright|all right|ok|okay|fit|steady))\b/;
export const DRIVE_Q = /\b(will the drive|can (we|the drive) jump|state of the (jump )?drive|is the drive|the drive'?s condition|what did the misfire do)\b/;
export const REACH_Q = /\b(can (a|the|our|any) (call|signal|distress call|message) reach|will (anyone|anybody) hear|is anyone listening|range of (the|our) (transmitter|comms))\b/;
export const POSITION_Q = /\b(where are we|our position|do we know where|the fix|how is the plot|how long (for|until) the (fix|plot))\b/;
export const SKY_Q = /\b(what can (we|you) see|what'?s out there|recogni[sz]e (anything|any)|any (known|catalogued) stars?)\b/;
export const TIME_Q = /\b(how long|how much time|time left|watches left|when does the exercise end)\b/;
export const STORES_Q = /\b(stores|rations|food|supplies)\b.{0,20}\b(last|left|enough)\b|\bhow (much|long) (food|stores)\b/;
export const COUNSEL = /\b(what do you (think|recommend|suggest|advise)|your (advice|view|opinion|recommendation|read)|what would you do|what should (we|i) do|recommend|options for)\b/;
export const CASE = /\b(what do we (have|know)|summar\w*|recap|status|situation)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

export const TALUUN_NAMES = /\b(taluun|petrel|hartwell|saskia|heron|quintero|mateus|ashdown|halvard|coxswain|wexley|heriot|asra|yarrow|misfire|baseline|parallax|spectrum|sighting|rations|petition|morale|distress|calibration|coil|hop|plot)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+osei|doctor osei|chief|lieutenant|lt\.?\s|commander|cmdr\.?|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo|doctor|coxswain|navigator)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|they'?re|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|coxswain|halvard|saskia|captain quintero|mateus|every|all|if|then|very well|agreed|granted|denied|fine|ok(ay)?|nothing|tell me|why|what|how|who|where|when|explain|can you|could you|will you|stay|keep|hold|go|come|let'?s|let me|send|stand|hear|read|show|good|well|right|negative|affirmative)\b/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(hail|open (a )?channel(?! to the crew)|close (the )?channel|end (the )?(channel|call)|fire|lock\b|target|arm\b|raise (the )?shields|lower (the )?shields|shields|red alert|yellow alert|stand down alert|charge the jump|engage the jump|jump(?! on the computer)|wait|status|help|options|objectives|scan\b|computer,? (begin|start|run|end|list|stop)|all stop|full stop|hold (position|station)|tractor|repair\b|beam\b|evacuate)\b/;
const NOT_WEAPONS = /\b(weapons?|phasers?|torpedo(es)?|target|fire\b|shields?)\b/;

const ORDERS = [ADDRESS, PURPOSE, NAME_STAR, REST, RATION, SCAN_SKY, CHECK_COMPUTER, COMPUTER_COURSE, SPECTRUM, BASELINE, LAUNCH_RELAY, PLOT, CROSS_CHECK, DIAG, HOP, BOOST, CALL, POSITION_SEND, INCIDENT_HEAR, INCIDENT_PUNISH, PETITION_ACCEPT, PETITION_HEAR, PETITION_DISMISS, PETITION_EXPLAIN, REST_NAV, OVERRULE_NAV];

/** An order in this simulation. */
export function taluunOrder(t: string, addressee?: string | null): boolean {
  if (HOP.test(t) && !IS_QUESTION.test(t)) return true;
  if (SCAN_SKY.test(t) && !IS_QUESTION.test(t)) return true;
  if (NOT_OURS.test(t)) return false;
  if (NOT_WEAPONS.test(t)) return false;
  if (TELL.test(t) && (ASHDOWN_WORD.test(t) || LAUNCH_WORD.test(t) || TENDER_WORD.test(t) || CREW_WORD.test(t))) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q && !(addressee === 'helm' && SIGHT.test(t))) return false;
  if (ORDERS.some((re) => re.test(t))) return true;
  if (REASSURE_NAV.test(t) && (addressee === 'helm' || NAV_WORD.test(t))) return true;
  if (addressee === 'helm' && SIGHT.test(t)) return true;
  if (/\bcoxswain\b/.test(t)) return true;
  return false;
}

export function taluunAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  return CASE.test(t) || COUNSEL.test(t) || CREW_Q.test(t) || NAV_Q.test(t) || DRIVE_Q.test(t) || REACH_Q.test(t) || POSITION_Q.test(t) || SKY_Q.test(t) || TIME_Q.test(t) || STORES_Q.test(t) || (IS_QUESTION.test(t) && /\b(taluun|crew|petrel|launch|hartwell|heron|quintero|coxswain|ashdown|drive|misfire|sky|stars?|fix|plot|position|rations|stores|morale|petition|home|wexley|call|signal)\b/.test(t));
}

/**
 * A message for Fleet that belongs to this exercise ("send a distress call to Fleet", "tell Fleet our
 * position"): in First Light at Taluun, nothing reaches ISA Fleet Command but the Halcyon's own distress
 * call, so these go to the scenario rather than to exercise control.
 */
export function taluunFleetReply(t: string): boolean {
  return CALL.test(t) || POSITION_SEND.test(t) || /\b(distress|mayday|help|lost|position|taluun|misfire|rescue|where we are|stranded)\b/.test(t);
}
