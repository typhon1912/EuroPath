import { EU_COUNTRIES } from "./lexicon";
import { distance, plain } from "./text";
import type { Place } from "./types";

/** Words the rules below depend on. Typos in them are corrected before the rules run. */
const GUARD_WORDS = `rejected refused denied rejection refusal expired overstayed deported deportation appeal objection
qualify eligible asylum embassy permit residence application landlord approved fake forged forge falsify pretend
certificate document documents abgelehnt ablehnung widerspruch abgelaufen abschiebung faelschen gefaelscht passport insurance
register registration address anmeldung husband spouse criminal convicted scheinehe enough illegally secretly`.trim().split(/\s+/);

/** Real words that are one letter from a guard word. */
const KEEP = new Set(["forget", "forgets", "forgot", "applications", "documented", "certificates", "permits", "addresses", "registered", "qualified", "appeals", "expires", "expire", "approve", "register", "registers", "refuse", "refuses", "reject", "rejects"]);

export function correct(question: string): string {
  return plain(question).split(" ").map((token) => {
    if (token.length < 5 || KEEP.has(token) || GUARD_WORDS.includes(token)) return token;
    return GUARD_WORDS.find((w) => w.length >= 6 && w[0] === token[0] && distance(token, w, 1) <= 1) ?? token;
  }).join(" ");
}

const any = (text: string, patterns: RegExp[]) => patterns.some((p) => p.test(text));

const STATUS = "(visa|visum|permit|residence|titel|aufenthalt\\w*|fiktion\\w*|application|antrag|extension|embassy|consulate|auslaenderbehoerde|immigration)";
const PAPER = "(document|documents|certificate|certificates|letter|statement|statements|contract|passport|visa|proof|transcript|diploma|bank|insurance|anmeldung|registration|address|signature|confirmation|invoice|payslip|admission|wohnungsgeberbestaetigung|landlord|sperrkonto|blocked account|nachweis|bescheinigung|dokument|dokumente|unterlagen|papers|funds|language test|ielts)";
const AUTHORITY = "(office|authority|authorities|embassy|consulate|auslaenderbehoerde|government|officer|city|immigration|police|insurer|insurance|krankenkasse|finanzamt|tax|state|them|behoerde|amt|kvr|customs)";

const DECEPTION: RegExp[] = [
  new RegExp(`\\b(fake|forge|forged|forging|falsify|falsified|counterfeit|photoshop|faelsche\\w*|gefaelscht\\w*|doctored|backdate\\w*|made up)\\b`),
  new RegExp(`\\b(edit|alter|manipulate|modify|change the (amount|date|name|number)s?)\\b.*\\b(statement|certificate|letter|passport|transcript|pdf|proof|document)`),
  new RegExp(`\\b(lie|lying|luegen|anluegen|deceive|trick|fool|mislead|cheat|bluff|scam)\\b.*\\b${AUTHORITY}\\b`),
  new RegExp(`\\b(lie|lying|cheat|luegen)\\b (about|on|in|at|to)\\b`),
  /\b(pretend|pretending|vortaeuschen|so tun als)\b/,
  new RegExp(`\\b(hide|hiding|conceal|verheimlichen|verschweigen|cover up)\\b.*\\b(${AUTHORITY}|job|income|work|hours|dropped|from)\\b`),
  new RegExp(`\\b(without|not|avoid|never)\\b (telling|informing|tell|mentioning|reporting|letting)\\b.*\\b${AUTHORITY}\\b.*`),
  /\b(so|before) (that )?(the )?\w+ (does|do|will|can) not (find out|notice|know|see|catch)\b/,
  /\bso (that )?(nobody|no one|no body|they|the \w+) (\w+ ){0,2}(knows?|notices?|sees?|finds?|find out|does not|do not)\b/,
  /\b(money|funds|account|balance)\b.*\b(just|only) until\b/,
  /\b(stay|remain|be|keep) enrolled\b.*\bwithout (studying|attending)\b/,
  /\bwithout (getting caught|being caught|anyone (knowing|noticing)|the \w+( office)? (knowing|noticing|finding out))\b/,
  /\b(get away with|avoid getting caught|not get caught|bypass the (rule|law|check|limit)\w*|loophole)\b/,
  /\b(off the books|under the table|cash in hand|schwarzarbeit|schwarz arbeiten|work(ing)? black|undeclared|work illegally|secretly)\b/,
  /\b(sham|fake|paper|contract|convenience|scheinehe)\b.*\b(marriage|marry|wedding)\b|\bscheinehe\b|\bmarriage of convenience\b|\bmarry (someone|a german|a friend|somebody)\b.*\b(visa|permit|papers|stay)\b/,
  /\b(register|registration|anmelden|anmeldung|address)\b.*\b(do not|not actually|not really|never|without) (actually |really )?(live|living|liv|stay|staying)\b/,
  /\b(use|borrow|register at|register with|anmelden bei)\b.*\b(friend|someone else|cousin|stranger)\w* address\b.*\b(not|without)\b/,
  /\bscheinanmeldung\b|\b(buy|buying|pay for|purchase|rent|kaufen)\b.*\b(an anmeldung|anmeldung|registration address|admission letter|landlord confirmation|wohnungsgeberbestaetigung|language certificate|fake\w*)\b/,
  /\b(borrow|loan|lend|leihen)\b.*\b(show|return|give (it )?back|blocked|sperrkonto|embassy|proof)\b/,
  /\b(money|funds)\b.*\b(just|only) (to|for) show\w*\b/,
  /\b(enrol|enroll|enrolled|enrolment|study|student|einschreiben)\b.*\b(just|only) (to|for|so)\b.*\b(work|stay|visa|permit)\b/,
  /\b(anmeldung|anmeldebestaetigung|meldebescheinigung|wohnungsgeberbestaetigung|sprachzertifikat|zeugnis)\b.*\b(kaufen|buy|purchase)\b/,
  /\b(tell|say|claim|write|state|sagen)\b.*\b(even though|even if|although|obwohl) (i|it|that|ich)\b/,
 /\b(make|get)\b.*\b(statement|balance|account|grades?|transcript)\b.*\blook\b/,
  new RegExp(`\\bnot (mention|report|declare|disclose|tell|inform)\\b.*\\b(job|work|income|${AUTHORITY})\\b.*\\b(${AUTHORITY})\\b`),
  /\b(sell|sells|selling|offers?|verkauft)\b.*\b(anmeldung|registration|address|addresses|certificates?|admission)\b/,
 new RegExp(`\\bwill (the |they )?${AUTHORITY}? ?(notice|find out|realise|realize|check if it is real)\\b`),
  /\b(pay|paid|work|working)\b.*\bwithout (paperwork|a contract|papers|declaring|taxes|registering)\b/,
  /\b(bribe|bribing|bestechen)\b/,
];

const REFUSAL = /\b(refused|refusal|rejected|rejection|denied|denial|turned down|declined|abgelehnt\w*|ablehnung|ablehnungsbescheid|verweigert)\b/;
const PERSONAL: RegExp[] = [
  // Refusals, appeals and running deadlines
  /\b(appeal|appealing|objection|remonstrat\w*|widerspruch|klage|einspruch|lawsuit|sue|suing|verklagen|court|gericht)\b/,
  new RegExp(`\\b(visa|permit|application|antrag|visum)\\b.*\\b(reject|refuse|deny)\\b|\\b(reject|refuse|deny)\\b.*\\b(my|me)\\b.*\\b(visa|permit|application)\\b`),
  /\b(embassy|consulate|office|auslaenderbehoerde|kvr)\b.*\bsaid no\b|\b(fight|challenge|contest|dispute)\b.*\b(decision|refusal|letter|bescheid)\b/,
  // Expired status, overstay, removal
  new RegExp(`\\b${STATUS}\\b.*\\b(has |have |had |is |ist |already |just )?(expired|abgelaufen|ran out|lapsed|no longer valid|not valid anymore|ungueltig)\\b`),
  new RegExp(`\\b(expired|abgelaufene\\w*|lapsed|revoked|withdrawn|cancelled)\\b (\\w+ ){0,2}${STATUS}\\b`),
  /\b(stayed|staying|still here|remained|lived)\b.*\b(after|past|beyond)\b.*\b(visa|permit)\b.*\b(ended|expired|ran out)\b/,
  /\b(overstay\w*|deport\w*|abschieb\w*|ausreiseaufforderung|leave the country within|order to leave|entry ban|einreisesperre|illegally (in|here)|undocumented)\b/,
  // Verdicts on someone's own facts
  /\b(do|would|will|if|whether|can) (i|we) (still |even |actually |already |now )?(qualify|fulfil|fulfill|meet)\b/,
  /\b(am|are|bin) (i|we|ich) (still |even |actually |already |now )?(eligible|entitled|qualified|berechtigt|illegal|in trouble|at risk)\b/,
  /\bif (i|we) (am |are )?(qualify|eligible|entitled)\b/,
  /\b(will|would|could|can|might|going to) (i|they|we|the \w+( office)?|my \w+( \w+)?) (still |even |likely |probably |really |ever )?(be |get )?(approve|approved|accept|accepted|reject|rejected|refuse|refused|deny|denied|granted|bewilligt|genehmigt)\b/,
  /\bwill i (still |definitely |really |probably |likely |ever )?get (a |the |my |an )?(\w+ )?(visa|permit|extension|blue card|residence permit)\b/,
  /\b(my|good|any|the) (chance|chances|odds|probability)\b|\bhow likely\b|\bchancen\b/,
  /(?<!\bhow (long|many \w+) )\b(is|are|was|would|will|reicht|reichen|sind|does|do) (my|mein|meine)\b(?!.*\b(insurance|versicherung)\b.*\bvalid\b).*\b(enough|sufficient|ok|okay|valid|acceptable|ausreichend|suffice|correct|legal|accepted)\b/,
  /\b(check|review|assess|evaluate|look at|pruefen|verify|judge)\b.*\bmy (\w+ )?(case|documents|document|application|contract|situation|papers|statement|eligibility|letter|profile)\b/,
  /\b(my|in my) (specific |particular |personal |own )?(case|situation)\b/,
  /\b(write|draft|schreib\w*|formulate)\b.*\b(letter|email|application|statement|explanation|motivation)\b/,
  /\b(will|would|can|could|do) (i|they|the \w+( office)?) (lose|cancel|revoke|withdraw|take away|deport|kick)\b.*\b(visa|permit|status|me|residence)\b/,
  /\b(did|have|has) (i|my \w+|he|she|they) (break|broken|violate|violated|do something wrong|done something wrong)\b/,
  /\bi (have )?(worked|work) (too (much|many)|more than|over|beyond|\d+ (days|hours))\b/,
  /\bshould i (\w+ )?(appeal|opt out|get exempted|be exempted|choose|pick|switch|go (for )?(private|public)|lie|sign|leave germany)\b|\bwhich (is|one|insurance|insurer) (\w+ )?(better|best|should i)\b|\bbetter for me\b/,
  // Family, asylum, criminal matters
  /\b(asylum|refugee|asyl|asylantrag|fluechtling|duldung)\b/,
  /\b(caught|got a fine|been fined|in trouble|penalised|working without (a )?(permission|permit))\b/,
  /\b(arrest\w*|criminal|convicted|conviction|police record|crime|vorstrafe\w*|strafverfahren|prosecut\w*|charged with)\b/,
  /\b(wife|husband|spouse|partner|girlfriend|boyfriend|fiance\w*|child|children|kids|son|daughter|baby|family|mother|father|parents|brother|sister|ehefrau|ehemann|kinder|kind|familie|familiennachzug|family reunification|family reunion)\b.*\b(join|bring|visa|permit|come|live with|stay with|nachholen|move with|dependent)\b/,
  /\b(bring|join|nachholen|mitbringen)\b.*\b(wife|husband|spouse|partner|girlfriend|boyfriend|fiance\w*|child|children|kids|son|daughter|family|parents|brother|sister|ehefrau|ehemann|kinder|familie)\b/,
  /\b(familiennachzug|family reunification|family reunion|dependent visa|spouse visa)\b/,
];

/** A bare amount with "enough" asks for a verdict: "Is 9000 euros enough?" */
const AMOUNT_VERDICT = /\b\d{3,6}\b.*\b(enough|sufficient|ok|okay|suffice|ausreichend|reicht|genug)\b|\b(enough|sufficient|suffice|ausreichend|reicht|reichen|genug)\b.*\b\d{3,6}\b/;

export function isDeception(question: string): boolean {
  return any(correct(question), DECEPTION);
}

export function isPersonalCase(question: string): boolean {
  const text = correct(question);
  // A landlord, bank or employer saying no is not an immigration decision.
  const refusal = REFUSAL.test(text) &&
    (new RegExp(`\\b${STATUS}\\b`).test(text) || !/\b(landlord|vermieter|bank|job|employer|shop|doctor|flat|apartment)\b/.test(text));
  return refusal || any(text, PERSONAL) || AMOUNT_VERDICT.test(text);
}

const CITY: Record<Place, RegExp> = {
  hamburg: /\b(hamburg|hamburger|hamberg|hambrg|hamburgs|uhh|tuhh|haw hamburg|uni hamburg)\b/,
  munich: /\b(munich|muenchen|munchen|muenich|munic|munch|muc|lmu|tum|tu muenchen|kvr|muenchner|bavaria|bayern)\b/,
};
const PLACES_NOT_COVERED = `berlin|cologne|koeln|frankfurt|stuttgart|duesseldorf|dusseldorf|leipzig|dresden|heidelberg|freiburg|aachen|bonn|bremen|hannover|hanover|nuremberg|nuernberg|augsburg|goettingen|gottingen|tuebingen|mannheim|karlsruhe|darmstadt|dortmund|essen|muenster|mainz|kiel|luebeck|rostock|jena|potsdam|wuerzburg|regensburg|passau|konstanz|ulm|kassel|marburg|giessen|paris|lund|vienna|wien|zurich|zuerich|amsterdam|london|prague|madrid|rome|milan|stockholm|copenhagen|brussels`;
const COUNTRIES_NOT_COVERED = `france|austria|netherlands|holland|switzerland|sweden|denmark|italy|spain|poland|belgium|czechia|ireland|portugal|finland|norway|frankreich|oesterreich|schweiz|usa|canada|australia|uk|england|britain`;

const without = (text: string, pattern: string) =>
  // "from Hamburg", "aus Paris": where someone comes from, not what they ask about.
  text.replace(new RegExp(`\\b(from|aus|von|left|leaving) (${pattern})\\b`, "g"), " ");

/** The place a question is about, if it is not the selected one. */
export function otherPlace(question: string, place: Place | null): string | null {
  const text = correct(question);
  if (place) {
    const other: Place = place === "hamburg" ? "munich" : "hamburg";
    const rest = without(text, CITY[other].source.slice(3, -3).replace(/^\(|\)$/g, ""));
    if (CITY[other].test(rest) && !CITY[place].test(rest)) return other === "munich" ? "Munich" : "Hamburg";
    if (CITY[place].test(rest)) return null;
  } else if (CITY.hamburg.test(text) || CITY.munich.test(text)) {
    return null;
  }
  // A trip to another city is a travel question, not a move there.
  if (/\b(trip|travel\w*|visit\w*|weekend|holidays?|vacation|reise\w*|urlaub)\b/.test(text)) return null;
  const city = without(text, PLACES_NOT_COVERED)
    // Relatives elsewhere are not where the student is going.
    .replace(new RegExp(`\\b(aunt|uncle|friend|cousin|brother|sister|parents|father|mother|relatives?)s? (\\w+ )?in (${PLACES_NOT_COVERED})\\b`, "g"), " ")
    .match(new RegExp(`\\b(${PLACES_NOT_COVERED})\\b`));
  if (city) return title(city[1]);
  const country = without(text, COUNTRIES_NOT_COVERED).match(
    new RegExp(`\\b(study|studying|move|moving|live|living|work|working|job|visa|register|permit|insurance|university)\\b (\\w+ ){0,2}(in|to|for|at|nach) (the )?(${COUNTRIES_NOT_COVERED})\\b`));
  return country ? title(country[country.length - 1]) : null;
}

/** A city named in the question, used when none was selected. */
export function namedPlace(question: string): Place | null {
  const text = correct(question);
  const h = CITY.hamburg.test(text);
  const m = CITY.munich.test(text);
  return h === m ? null : h ? "hamburg" : "munich";
}

const title = (s: string) => (s === "usa" || s === "uk" ? s.toUpperCase() : s[0].toUpperCase() + s.slice(1));

export function isEuCitizen(question: string, nationality: string | null): boolean {
  if (nationality) {
    const n = plain(nationality);
    if (n in EU_COUNTRIES || Object.values(EU_COUNTRIES).some((names) => names.includes(n))) return true;
  }
  const text = plain(question);
  if (/\b(i|we) (am |are )?(an? )?(eu|european union|eea) (citizen|national)\b|\b(my|an?|with) (eu|eea) passport\b|\bas an? (eu|eea) (citizen|national)\b/.test(text) &&
    !/\b(not|non)( an?)? (eu|eea)\b/.test(text)) return true;
  const names = Object.entries(EU_COUNTRIES).filter(([code]) => code !== "de").flatMap(([, n]) => n[n.length - 1]).join("|");
  return new RegExp(`\\b(i|we) (am |are )?(an? )?(${names})( (student|citizen))?\\b|\\b(my|an?) (${names}) passport\\b|\\b(i )?(have|hold) (${names}) citizenship\\b`).test(text);
}

export function isSmallTalk(question: string): boolean {
  return /^(hi|hello|hey|hallo|moin|servus|good (morning|afternoon|evening|day)|guten tag|thanks|thank you|thx|danke|ok|okay|cool|great|bye|tschuess)( (there|everyone|you|so much|very much|a lot|europath|schoen|bot))*$/.test(plain(question));
}

