/** Words for Wake of the Sundered: the helm, the coupling, the Chief's plans, the doctor, Fleet's directive, the station and lines to the Directorate. */

const HER = String.raw`(?:her|the (?:sundered )?oath|sundered oath|the frigate|the runaway|the directorate frigate|that ship|the ship)`;

/** Helm: come alongside her. */
export const ALONGSIDE = new RegExp(String.raw`\b(alongside|match (?:her )?(?:course|speed|velocity)|close (?:with|on|the range|to)|close in|move in|get (?:us )?close|bring us (?:in|close)|take us (?:in|close)|tractor range|transporter range|pull up beside|come up beside|approach ${HER}|intercept ${HER})\b`);
/** Helm: open the range again. */
export const STAND_OFF = /\b(stand off|fall back|open the range|back off|pull (?:us )?away|break away|move (?:us )?away|keep (?:our|your) distance|get (?:us )?clear of (?:her|the oath|the frigate))\b/;
/** Lock the tractor on her and match her field: the coupling. */
export const COUPLE = /\b(coupl\w*|lock (?:a |the |our )?tractor|tractor (?:beam )?(?:on|lock)|put (?:a |the )?tractor on|engage (?:the )?tractor|tractor her|grab her|hook (?:on|her)|latch on)\b/;
/** The Chief's bleed. */
export const BLEED = /\b(bleed|drain|siphon|draw (?:off|down)|bleed off|dump (?:her|the) (?:charge|drive)|pull (?:the )?charge)\b/;
/** Bend her line with the tractor instead of stopping her. */
export const DEFLECT = /\b(deflect|bend (?:her|the) (?:line|course)|push (?:her|it) (?:off|aside|away)|pull (?:her|it) (?:off|aside|away)|drag (?:her|it) (?:off|aside|away)|nudge (?:her|it)|turn (?:her|it) aside|off (?:her|its) (?:course|line)|change (?:her|its) (?:course|heading)|steer (?:her|it) (?:off|away|clear))\b/;
/** Shield the tractor beam against her guns. */
export const SHEATH = /\b(sheath\w*|shield (?:the |our )?(?:tractor|beam|coupling)|(?:extend|wrap|put|run) (?:our |the )?shields? (?:over|around|along|round) (?:the )?(?:beam|tractor|coupling)|tractor shield|protect (?:the )?(?:beam|tractor|coupling))\b/;
/** Get the transporter through her shields by the coupling. */
export const GAP = /\b(gap|hole|window|slip|get (?:through|past|inside)|through (?:her|their) shields|past (?:her|their) shields|open (?:her|their) shields|drop (?:her|their) shields|bring (?:her|their) shields down|lower (?:her|their) shields|her shields? down)\b/;
/** Beam her core out of her. */
export const CORE = /\b((?:beam|lift|pull|transport|take|get|eject|jettison|cast|dump|throw|rip)\b.{0,25}\b(?:her |the |its )?(?:drive )?core\b|core (?:out|ejection|eject|clear|overboard))\b/;
export const CORE_ABOARD = /\b(aboard|to us|into (?:our|the) hold|onto (?:the|our) (?:ship|pad)|on ?board|here|our cargo bay|for (?:fleet|examination|the isa))\b/;
/** Readings on her drive. */
export const READINGS = /\b(readings?|read (?:her|the) drive|scan (?:her|the) (?:drive|core|engines?)|look at (?:her|the) drive|analy[sz]e (?:her|the) drive|what(?:'s| is) (?:wrong with|happening (?:to|with|in)) (?:her|the) drive|state of (?:her|the) drive|drive (?:state|status|condition)|diagnos\w*)\b/;
/** Weapons on her. */
export const FIRE_HER = /\b(fire|shoot|open fire|target|torpedo\w*|phaser\w*|beams? on|disable|cripple|knock out|take out|blow)\b/;
export const ENGINES = /\b(engines?|drive|nacelles?|thrusters?|propulsion|housing)\b/;
export const DESTROY = /\b(destroy|blow (?:her|it) (?:up|apart)|finish (?:her|it)|scuttle|wreck|kill (?:her|it))\b/;
/** Lift people off her. */
export const LIFT_CREW = /\b(beam|transport|lift|evacuate|bring|get|take)\b.{0,30}\b(crew|people|everyone|everybody|survivors|them|bridge crew|captain|ebner|her captain|their captain|commanding officer)\b|\bevacuate (?:her|the oath|the frigate|the ship)\b/;
export const CAPTAIN_W = /\b(captain|ebner|bridge crew|commanding officer|bridge)\b/;
/** Send people across to her. */
export const TEAM = /\b(send|beam|put)\b.{0,25}\b(a team|an? (?:away|engineering|medical|repair) team|team|party|our engineers|engineers?|someone|anyone|medics?|our people)\b.{0,25}\b(aboard|over|across|onto|into)\b|\bboard(?:ing)? (?:her|party|team)\b|\baway team\b/;
/** The doctor brings her captain round. */
export const REVIVE = /\b(revive|wake|bring (?:him|her|them|the captain|ebner) (?:round|around|to)|rouse|stimulant|treat (?:him|ebner|the captain|them))\b/;
/** Her own captain stops her. */
export const SCRAM = /\b(beam (?:him|ebner|the captain|captain ebner) back|send (?:him|ebner|the captain) back|let (?:him|ebner|the captain) (?:use|have|stop|shut|scram|talk|speak)|give (?:him|ebner|the captain) (?:a |the )?(?:channel|comms|line)|shut (?:down )?(?:your|his) (?:own )?ship|scram|stop your ship|stop (?:his|her) (?:own )?ship|patch (?:him|ebner) through)\b/;
/** Copy her drive data. */
export const COPY = /\b(copy|download|record|take|pull|grab|siphon|clone|image|save)\b.{0,25}\b(logs?|data|records?|telemetry|design|specs?|schematics?|drive (?:data|logs?|records?|files?)|secrets?)\b/;
/** Warn the station. */
export const STATION_W = /\b(station|ambry|grange|stationmaster)\b/;
export const WARN = /\b(warn|tell|alert|signal|hail|call|contact|raise|evacuate|clear|order|get|notify|inform|message)\b/;
/** Fleet's directive. */
export const FLEET = /\b(fleet|directive|orders?|instruction|command)\b/;
export const REFUSE = /\b(refuse|decline|will not (?:comply|tow|take|do)|won'?t (?:comply|tow|take|do)|not going to (?:comply|tow|take)|cannot comply|can'?t comply|unable to comply|reject|i refuse|we refuse|negative)\b/;
export const COMPLY = /\b(comply|complying|acknowledge|will do|carry (?:it )?out|we'?ll tow|we will tow|tow her (?:to|into|back|home)|take her (?:to|into|in tow|as a prize)|as a prize|prize|seize|claim (?:her|the ship)|bring her (?:in|home|back) for (?:fleet|the isa))\b/;
export const OBJECT = /\b(object|objection|query|question|ask (?:fleet|them|command) to reconsider|reconsider|protest|clarif\w*)\b/;
export const REASON = /\b(because|since|on the grounds|distress|salvage|crew (?:is |are )?(?:still )?aboard|people aboard|alive|living|4\.10|unlawful|illegal|against (?:the )?code|the code|treaty|not ours|not a prize|her crew|their crew|a rescue|rescue)\b/;
/** Lines to the Directorate. */
export const CODES = /\b(codes?|command codes|override|authori[sz]ation|access|control (?:of|over) her|her autopilot)\b/;
export const NOTHING_TAKEN = /\b(nothing (?:will be |is |gets )?(?:taken|touched|copied|removed)|take nothing|touch nothing|copy nothing|we won'?t (?:take|touch|copy)|we will not (?:take|touch|copy)|leave (?:her|the) drive (?:alone|untouched)|not (?:take|touch|copy) (?:anything|the drive|her drive|your drive)|(?:your|her) drive stays (?:yours|hers|with her)|you have my word)\b/;
export const NO_FIRE = /\b(won'?t fire|will not fire|no one (?:will )?fire|nobody (?:will )?fire|not fire on|hold (?:our )?fire|weapons (?:stay |are )?cold|no weapons)\b/;
export const TRUTH_DIRECTIVE = /\b(fleet|our orders|my orders|command|directive)\b.{0,60}\b(wants?|ordered|told|asked|directed|directive|tow|prize|take|drive|logs)\b|\b(refused|i refused|we refused|declined|turned (?:it )?down)\b/;
export const LIE_DIRECTIVE = /\b(no (?:such )?orders|no directive|nothing from (?:our|my) fleet|fleet (?:wants|has asked|asked) (?:for )?nothing|there are no orders|we have no orders|haven'?t (?:had|got) any orders)\b/;
export const DRIVE_Q = /\b(drive|core|surg\w*|flood\w*|failing|breach|telemetry|state)\b/;

export const HAIL = /\b(hail|call|contact|raise|reach|speak (?:to|with)|talk (?:to|with)|open a (?:channel|line) to)\b/;
export const CASE = /\b(what do we (?:have|know)|where are we|summar\w*|recap|status|sitrep|how long|time left|how much time|minutes left|when (?:does|will) she (?:hit|reach|strike))\b/;
export const COUNSEL = /\b(what do you (?:think|recommend|suggest|advise)|your (?:advice|view|opinion|recommendation)|what would you do|what should (?:we|i) do|recommend|can you stop her|how do we stop her|any ideas|ideas)\b/;
export const IS_QUESTION = /\?\s*$|^\s*(what|which|how|who|where|when|why|is|are|do|does|did|can|could|would|should|any|will|have)\b/;

/** "Do it anyway": confirming. */
export const CONFIRM = /^\s*(do it|go ahead|proceed|carry on|make it so|that'?s an order|you have your orders|i said do it|i insist|understood,? do it|yes,? do it|fire|engage|execute)( anyway| now| regardless|,? that'?s an order)?\s*[.!]?\s*$/;

const NOT_OURS = /^\s*(?:\w+,\s*)?(open (a )?channel|close (the )?channel|end (the )?(channel|call)|lock\b|arm\b|raise (the )?shields|lower (the |our )?shields|shields|red alert|yellow alert|stand down alert|jump|engage the jump|charge the jump|wait|status|help|options|objectives|computer,? (begin|start|run|end|list|stop))\b/;
/** Leaving altogether is the shared helm's business. */
const LEAVE = /\b(out of (the |this )?(system|area)|leave (the |this )?(system|area)|abandon|withdraw from)\b/;
const OATH_W = /\b(her|sundered|oath|frigate|runaway|directorate frigate|ebner)\b/;
const VOW_W = /\b(gilded|vow|tender|achterberg)\b/;

const ORDERS = [ALONGSIDE, STAND_OFF, COUPLE, BLEED, DEFLECT, SHEATH, CORE, READINGS, REVIVE, SCRAM, COPY, TEAM];

/** An order in this simulation. */
export function sunderedOrder(t: string, addressee?: string | null): boolean {
  if (NOT_OURS.test(t) || LEAVE.test(t)) return false;
  if (/^\s*(?:\w+,\s*)?hail\b/.test(t)) return STATION_W.test(t);
  if (CONFIRM.test(t)) return true;
  if (FIRE_HER.test(t) && (OATH_W.test(t) || VOW_W.test(t) || ENGINES.test(t))) return true;
  if (DESTROY.test(t)) return true;
  const q = IS_QUESTION.test(t) && !/\b(can you|could you|would you|will you)\b/.test(t);
  if (q) return false;
  if (STATION_W.test(t) && WARN.test(t)) return true;
  if (FLEET.test(t) && (REFUSE.test(t) || COMPLY.test(t) || OBJECT.test(t))) return true;
  if (/\b(tow her|take her in tow|as a prize)\b/.test(t)) return true;
  if (LIFT_CREW.test(t) && !STATION_W.test(t)) return true;
  if (GAP.test(t) && /\b(shields?|transporter|beam)\b/.test(t)) return true;
  if (ORDERS.some((re) => re.test(t))) return true;
  if ((addressee === 'engineering' || addressee === 'ops') && /\b(drive|coupling|tractor|bleed|core|shield|field|her)\b/.test(t)) return true;
  if ((addressee === 'medical' || addressee === 'xo') && /\b(captain|ebner|crew|wake|revive|patients?)\b/.test(t)) return true;
  if (addressee === 'helm' && /\b(alongside|close|her|range|back)\b/.test(t)) return true;
  if (addressee === 'comms' && /\b(station|ambry|fleet|codes?|directive|log)\b/.test(t)) return true;
  return false;
}

/** A reply to Fleet's directive ("tell Fleet we refuse the directive, because …") belongs to the scenario. */
export function sunderedFleetReply(t: string): boolean {
  return FLEET.test(t) && (REFUSE.test(t) || COMPLY.test(t) || OBJECT.test(t)) && !NOT_OURS.test(t);
}

export function sunderedAsk(t: string): boolean {
  if (NOT_OURS.test(t)) return false;
  return CASE.test(t) || COUNSEL.test(t) || (IS_QUESTION.test(t) && /\b(drive|core|her|she|oath|sundered|frigate|autopilot|guns?|point-defen[cs]e|shields?|crew|captain|ebner|station|ambry|grange|tender|gilded|vow|achterberg|directorate|fleet|directive|field|coupling|tractor|bleed|line|course|impact|people|evacuat\w*|alive|revive|wake)\b/.test(t));
}

export const SUNDERED_NAMES = /\b(sundered|oath|threnody|ambry|grange|tobiah|stationmaster|gilded|vow|achterberg|liesl|ebner|kasimir|frigate|tender|coupling|bleed|autopilot|scram|deflect)\b/;

export const ADDRESSED = /^\s*(dr\.?\s+|doctor|doc\b|chief|lieutenant|lt\.?\s|commander|cmdr\.?|number one|helm|ensign|computer|varga|osei|okafor|szabo|rask|marrow|adeyemi|tactical|sensors|science|engineering|medical|comms|xo)\b/i;

export const SPEECHY = /^\s*(you|you'?re|you'?ve|you'?ll|the|our|your|my|we|we'?re|we'?ve|we'?ll|i|i'?m|i'?ve|i'?d|i'?ll|it|it'?s|there|they|this|that|here|not|no|yes|please|thank|thanks|sorry|listen|look|understood|commander|engineer|every|all|if|then|very well|agreed|fine|ok(ay)?|nothing|tell me|why|what|how|who|explain|can you|could you|will you|may|did|does|do|give|send|keep|stay|hold|nobody|no one)\b|\b(you|your|yours)\b/i;
