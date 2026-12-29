import type { Topic } from "./types";

/** Words that say nothing about the subject of a question. */
export const STOPWORDS = `
a an the and or but if then so as of in on at to for from with by about into onto over than too very just also only
i me my mine we us our you your he she they them their it its this that these those there here one ones
is are was were be been being am do does did done have has had having can could will would shall should may might must
not no yes how what when where which who whom why whether while
need needs want wants like get gets getting got know tell say says said please thanks thank hello hi hey help question
really actually maybe still already now soon later first next again always ever any some every all both each other another
go going come coming make made take takes give use using put let see look looking find think heard told friend friends
exactly mean means thing things something anything someone possible okay ok kind sort lot lots much many more most
student students studying study studies studied international foreign foreigner foreigners germany german deutschland university uni
universities master masters bachelor bachelors degree semester course program programme non eu
hamburg munich city place country home people person new arrive arrived arriving arrival move moved moving
since until during before after between through within without because due up out off
fly flying land landing rule rules explain explained explanation inside anyone bring bringing toward towards instead spend think thinking wonder wondering just affect affects currently already recently today yesterday tomorrow choose one two three four five week weeks month months year years difference compared versus vs
ich du er sie es wir ihr mein meine meinen meinem meiner dein mich mir dir uns der die das den dem des ein eine einen einem einer
und oder aber wenn dann als wie was wann wo wer wen warum welche welcher welches ob ist sind war bin bist sein habe hat haben hatte
kann koennen konnen darf duerfen durfen muss mussen muessen soll will wollen werden wird wurde brauche braucht brauchen
nicht kein keine keinen ja nein auch noch schon nur sehr mehr viel viele man zu zum zur von vom bei mit nach fur fuer im am ans auf aus an um uber ueber
machen mache macht moechte moechten gibt geben bekomme bekommen gehen geht steht sich mir etwas jetzt hier dort bitte danke hallo student studenten studierende studierender studentin studium universitaet universitat muenchen
i'm im ive dont doesnt cant whats hows
`.trim().split(/\s+/);

/**
 * What kind of answer a question wants. Two answers on the same subject often differ only in this:
 * "What is a Sperrkonto?" against "How much do I need in my Sperrkonto?"
 */
export const INTENTS: [string, RegExp][] = [
  ["amount", /\b(how much|how high|amount|wie viel|wieviel|wie hoch|cost|costs|kostet|kosten|price)\b/],
  ["duration", /\b(how long|how many years|how many weeks|how many months|wie lange|valid for)\b/],
  ["when", /\b(when|how soon|how early|how quickly|by when|deadline|bis wann|wann|frist|how many days do i have)\b/],
  ["where", /\b(where|wo|which office)\b/],
  ["definition", /^(\w+ )?(what (is|are|does) (an? |the )?|was (ist|sind) )(?!deadline|difference|maximum|limit|cost|fee)|\b(what is that|mean|means|meaning|bedeutet|definition|explain\w*)\b/],
  ["need", /\b(do|does|must|will) (i|we|you|students|\w+) (really |still |also )?(need|have to)\b|\b(must i|is \w+( \w+)? (required|mandatory|necessary|compulsory)|required to|brauche ich|muss ich|noetig|pflicht)\b/],
  ["how", /\b(how (do|can|does|should|to|must)|wie (kann|beantrage|melde|mache|geht|eroeffne))\b/],
  ["may", /\b(can|may|could|allowed|permitted|darf|kann|possible|duerfen)\b/],
];

/**
 * Different ways of saying the same thing. Applied to the prepared content and to the
 * student's question alike, so either side may use any of the wordings.
 */
export const CONCEPTS: { id: string; topic: Topic | null; phrases: string[]; implies?: string }[] = [
  // Visa and residence
  { id: "visa", topic: "visa", phrases: ["visa", "visas", "visum", "national visa", "student visa", "study visa", "entry visa", "nationales visum", "studentenvisum", "studienvisum", "d visa", "visa type d"] },
  { id: "applicantvisa", topic: "visa", phrases: ["student applicant visa", "applicant visa", "studienbewerbervisum", "visum zur studienbewerbung", "visa to apply for university"] },
  { id: "tourist", topic: "visa", phrases: ["tourist visa", "tourist", "schengen visa", "schengenvisum", "touristenvisum", "visitor visa", "short stay visa", "visa free", "visa exempt", "without a visa", "without visa", "ohne visum", "visumfrei", "c visa"] },
  { id: "permit", topic: "visa", phrases: ["residence permit", "residency permit", "residence permits", "resident permit", "residence title", "residence card", "aufenthaltserlaubnis", "aufenthaltstitel", "student permit", "study permit", "permit to stay", "stay permit", "eat", "electronic residence title", "permit card", "residency"] },
  { id: "fiktion", topic: "visa", phrases: ["fiktionsbescheinigung", "fictional certificate", "fiction certificate", "fictitious certificate", "provisional residence document", "bridging certificate", "temporary certificate"] },
  { id: "extend", topic: "visa", phrases: ["extend", "extension", "extending", "renew", "renewal", "renewing", "prolong", "verlaengern", "verlaengerung", "verlaengere"] },
  { id: "funds", topic: "visa", phrases: ["proof of funds", "proof of financing", "proof of finance", "proof of money", "financial proof", "proof of financial means", "proof of financial resources", "finanzierungsnachweis", "lebensunterhalt", "secure livelihood", "show enough money", "how much money", "wie viel geld", "wieviel geld", "how much funds", "money for the visa", "prove i can support myself", "support myself financially", "financial resources", "enough money"] },
  { id: "money", topic: null, phrases: ["money", "geld", "cash", "savings"] },
  { id: "months12", topic: null, phrases: ["12 months", "twelve months", "one year", "a year", "per year", "per month", "monthly", "pro monat", "im monat", "im jahr"] },
  { id: "parentspay", topic: "visa", implies: "commitment", phrases: ["parents pay", "father pay", "mother pay", "parents sponsor", "father sponsor", "uncle sponsor", "relative sponsor", "parents support", "family support", "wants to pay for my studies", "pay for my studies", "paying for my studies", "paid by my parents"] },
  { id: "dropout", topic: "visa", phrases: ["drop out", "dropping out", "dropped out", "quit my studies", "quit university", "stop studying", "stop my studies", "leave university", "studium abbrechen", "studienabbruch", "exmatrikulation", "exmatriculation"] },
  { id: "admission", topic: "visa", phrases: ["admission", "admission letter", "letter of admission", "university place", "study place", "acceptance letter", "letter of acceptance", "zulassung", "zulassungsbescheid", "studienplatz", "not been accepted yet"] },
  { id: "abroad", topic: "visa", implies: "travel", phrases: ["travel abroad", "go abroad", "go home", "going home", "fly home", "visit home", "visit my family", "visit my parents", "at home with my family", "leave the country", "outside germany", "ins ausland", "nach hause", "back home", "out of germany", "leave germany for", "holiday abroad"] },
  { id: "blocked", topic: "visa", phrases: ["blocked account", "blocked bank account", "blocked accounts", "blocking account", "sperrkonto", "sperrkonten", "escrow account"] },
  { id: "commitment", topic: "visa", phrases: ["declaration of commitment", "formal obligation", "formal obligation letter", "verpflichtungserklaerung", "sponsor", "sponsorship", "guarantor", "buerge"] },
  { id: "scholarship", topic: "visa", phrases: ["scholarship", "scholarships", "stipendium", "stipend"] },
  { id: "embassy", topic: "visa", phrases: ["embassy", "consulate", "german mission", "botschaft", "konsulat", "auslandsvertretung", "consular"] },
  { id: "immigration", topic: "visa", phrases: ["immigration office", "foreigners office", "foreigners authority", "foreigner office", "foreigners registration office", "auslaenderbehoerde", "auslaenderamt", "abh", "welcome center", "servicestelle fuer zuwanderung", "migration office", "immigration authority"] },
  { id: "changesubject", topic: "visa", phrases: ["change my subject", "change of subject", "change from", "change university", "change universities", "switch university", "switch universities", "transfer to another university", "another university", "switch to a different", "hochschulwechsel", "switch programme", "switch program", "change subject", "switch course", "switch courses", "change course", "change courses", "change of course", "change my major", "change major", "switch major", "change my programme", "change my program", "change programme", "change degree", "switch degree", "different degree", "studienfachwechsel", "fachwechsel", "studiengangwechsel", "studiengang wechseln", "studienfach wechseln"] },
  { id: "travel", topic: "visa", phrases: ["travel", "travelling", "traveling", "trip", "schengen", "schengen area", "reisen", "visit other countries", "re enter", "reenter"] },
  { id: "passport", topic: "visa", phrases: ["passport", "reisepass", "pass"] },

  // Work
  { id: "work", topic: "work", phrases: ["work", "works", "working", "job", "jobs", "employment", "employed", "arbeiten", "arbeit", "arbeite", "earn money", "beschaeftigung"] },
  { id: "parttime", topic: "work", implies: "work", phrases: ["part time", "part time job", "side job", "nebenjob", "job on the side", "teilzeit", "20 hours", "hours per week", "hours a week", "work alongside", "work while studying", "work during my studies", "work during studies", "jobben"] },
  { id: "semesterbreak", topic: "work", phrases: ["semester break", "semester breaks", "semesterferien", "vorlesungsfreie zeit", "lecture free period", "summer break", "winter break", "summer holidays", "between semesters", "university holidays"] },
  { id: "fulltime", topic: "work", phrases: ["full time", "vollzeit"] },
  { id: "change", topic: null, phrases: ["change", "switch", "wechseln", "wechsel"] },
  { id: "employer", topic: "work", phrases: ["employer", "employers", "company", "arbeitgeber"] },
  { id: "changejob", topic: "work", phrases: ["change my job", "change job", "change jobs", "switch job", "switch jobs", "new job", "new employer", "change employer", "change employers", "switch employers", "arbeitgeberwechsel", "job wechseln", "different job", "different employer"] },
  { id: "joblost", topic: "work", phrases: ["lost my job", "lose my job", "got fired", "laid off", "unemployed", "job verloren", "gekuendigt"] },
  { id: "studentjob", topic: "work", implies: "work", phrases: ["student job", "student jobs", "studentenjob"] },
  { id: "daylimit", topic: "work", implies: "work", phrases: ["140 days", "140 working days", "140 full days", "280 half days", "140 tage", "120 days", "240 half days", "140 day", "working days", "arbeitstage", "half days"] },
  { id: "werkstudent", topic: "work", implies: "work", phrases: ["working student", "werkstudent", "werkstudentin", "werkstudentenjob"] },
  { id: "hiwi", topic: "work", implies: "work", phrases: ["hiwi", "student assistant", "research assistant", "academic assistant", "studentische hilfskraft", "teaching assistant", "campus job", "student ancillary", "job at the university"] },
  { id: "minijob", topic: "work", implies: "work", phrases: ["mini job", "minijob", "minijobs", "538 euro", "556 euro", "603 euro", "633 euro"] },
  { id: "internship", topic: "work", phrases: ["internship", "internships", "intern", "praktikum", "pflichtpraktikum", "placement", "praktika"] },
  { id: "selfemployed", topic: "work", phrases: ["self employed", "self employment", "freelance", "freelancer", "freelancing", "freiberuflich", "selbststaendig", "selbstaendig", "start a business", "sell online", "sell things online", "sell things", "online shop", "side business", "business", "run a business", "gig work", "own business", "own company", "start a company", "gewerbe", "startup"] },
  { id: "graduate", topic: "work", phrases: ["graduate", "graduating", "graduation", "graduated", "after my studies", "after studies", "after studying", "after university", "after my degree", "after my master", "after my masters", "after my bachelor", "finish my studies", "finish my degree", "finished my degree", "finished studying", "finish studying", "abschluss", "nach dem studium", "studienabschluss", "absolvent"] },
  { id: "jobsearch", topic: "work", phrases: ["look for a job", "looking for a job", "look for work", "looking for work", "job search", "job seeker", "job seeking", "jobseeker", "find a job", "search for a job", "search for work", "job hunt", "jobsuche", "arbeitsplatzsuche", "arbeitssuche", "18 months", "18 month", "18 monate", "job seeker visa", "arbeit suchen", "job suchen"] },
  { id: "bluecard", topic: "work", phrases: ["blue card", "eu blue card", "bluecard", "blaue karte"] },
  { id: "salary", topic: "work", phrases: ["salary", "salary threshold", "minimum salary", "gehalt", "gehaltsgrenze", "wage", "minimum wage", "mindestlohn", "pay"] },
  { id: "tax", topic: "work", phrases: ["tax", "taxes", "steuer", "steuern", "income tax", "lohnsteuer"] },
  { id: "taxid", topic: "registration", phrases: ["tax id", "tax identification number", "tax number", "steuer id", "steueridentifikationsnummer", "steuernummer", "identifikationsnummer", "steuerid"] },
  { id: "settlement", topic: "visa", phrases: ["permanent residence", "permanent residency", "settlement permit", "niederlassungserlaubnis", "unlimited residence", "unlimited residence permit", "unbefristete aufenthaltserlaubnis", "unbefristet", "stay forever", "stay permanently", "pr"] },
  { id: "citizenship", topic: "visa", phrases: ["citizenship", "german passport", "naturalisation", "naturalization", "einbuergerung", "become german", "staatsbuergerschaft"] },

  // Insurance
  { id: "insurance", topic: "insurance", phrases: ["health insurance", "medical insurance", "insurance", "insured", "health coverage", "health cover", "krankenversicherung", "krankenkasse", "krankenkassen", "krankenversichert", "health insurer", "insurer", "versicherung", "studentische krankenversicherung", "student health insurance"] },
  { id: "public", topic: "insurance", phrases: ["public health insurance", "public insurance", "statutory health insurance", "statutory insurance", "gesetzliche krankenversicherung", "gesetzliche versicherung", "gesetzlich versichert", "gkv", "tk", "aok", "barmer", "techniker krankenkasse"] },
  { id: "private", topic: "insurance", phrases: ["private", "privat", "private health insurance", "private insurance", "privately insured", "private krankenversicherung", "privat versichert", "privatversicherung", "pkv"] },
  { id: "exemption", topic: "insurance", phrases: ["get out of", "leave public insurance", "opting out", "opted out", "exemption", "exempt", "exempted", "opt out", "befreiung", "befreien", "befreit", "befreiung von der versicherungspflicht", "waiver"] },
  { id: "age30", topic: "insurance", phrases: ["over 30", "older than 30", "turn 30", "turning 30", "30 years old", "aged 30", "age limit", "after 30", "above 30", "ueber 30", "past 30", "altersgrenze", "30 jahre"] },
  { id: "ehic", topic: "insurance", phrases: ["ehic", "european health insurance card", "insurance from home", "insurance from my home country", "home country insurance", "foreign insurance", "home insurance"] },
  { id: "travelinsurance", topic: "insurance", phrases: ["travel insurance", "travel health insurance", "reisekrankenversicherung", "reiseversicherung", "incoming insurance"] },
  { id: "cost", topic: null, phrases: ["cost", "costs", "price", "fee", "fees", "how expensive", "expensive", "kosten", "kostet", "gebuehr", "gebuehren", "beitrag", "monthly contribution", "contribution", "how much do i pay", "how much does it cost", "charge", "rate", "tariff"] },
  { id: "doctor", topic: "insurance", phrases: ["doctor", "doctors", "sick", "ill", "feel sick", "krank", "gp", "medical help", "arzt", "hausarzt", "dentist", "zahnarzt", "hospital", "krankenhaus"] },
  { id: "insuranceproof", topic: "insurance", phrases: ["proof of insurance", "proof of health insurance", "insurance certificate", "insurance confirmation", "confirmation of insurance", "m10", "versicherungsnachweis", "versicherungsbescheinigung"] },
  { id: "familyinsurance", topic: "insurance", phrases: ["family insurance", "familienversicherung", "parents insurance", "familienversichert"] },
  { id: "unpaid", topic: "insurance", phrases: ["not pay", "do not pay", "forgot to pay", "unpaid", "missed payment", "missed payments", "missed my payments", "missed my insurance payments", "can not pay", "stopped paying", "owe", "debt", "behind on payments", "nicht bezahlt", "schulden"] },
  { id: "care", topic: "insurance", phrases: ["long term care", "nursing care insurance", "pflegeversicherung"] },
  { id: "liability", topic: "insurance", phrases: ["liability insurance", "haftpflicht", "haftpflichtversicherung"] },

  { id: "goback", topic: null, phrases: ["back", "go back", "switch back", "return to", "cancel", "regret", "undo", "reverse", "zurueck"] },

  // Registration
  { id: "register", topic: "registration", phrases: ["register my address", "register address", "register your address", "address registration", "register my residence", "residence registration", "register my flat", "register my apartment", "register my home", "register", "registering", "registration", "registered", "anmeldung", "anmelden", "wohnsitz anmelden", "wohnsitzanmeldung", "adresse anmelden", "city registration", "meldepflicht", "address", "adresse", "melde ich mich", "melde mich", "register at the city", "new registration"] },
  { id: "movehome", topic: "registration", implies: "register", phrases: ["new address", "change my address", "change of address", "change address", "moving house", "moved house", "new flat", "new apartment", "new room", "new home", "another flat", "another apartment", "another room", "different flat", "different apartment", "move within the city", "move flats", "ummeldung", "ummelden", "umziehen", "umzug", "neue wohnung", "neue adresse"] },
  { id: "deregister", topic: "registration", phrases: ["deregister", "deregistration", "de register", "abmeldung", "abmelden", "unregister", "leave germany", "leaving germany", "move out of germany", "moving out of germany"] },
  { id: "landlord", topic: "registration", phrases: ["landlord confirmation", "landlord certificate", "confirmation from my landlord", "confirmation from the landlord", "landlord form", "wohnungsgeberbestaetigung", "wohnungsgeberbescheinigung", "wohnungsgeber", "landlord", "vermieter", "vermieterbescheinigung", "proof of residence from landlord"] },
  { id: "meldebescheinigung", topic: "registration", phrases: ["registration certificate", "certificate of registration", "meldebescheinigung", "meldebestaetigung", "confirmation of registration", "anmeldebestaetigung", "proof of address"] },
  { id: "buergeramt", topic: "registration", implies: "register", phrases: ["citizens office", "citizen office", "citizens centre", "citizen centre", "buergerbuero", "buergeramt", "kundenzentrum", "einwohnermeldeamt", "hamburg service", "registration office", "town hall", "rathaus"] },
  { id: "temporary", topic: "registration", phrases: ["airbnb", "hostel", "hotel", "temporary accommodation", "temporary address", "temporary flat", "sublet", "untermiete", "short term rental", "staying with a friend", "stay with a friend", "zwischenmiete"] },
  { id: "dorm", topic: "registration", phrases: ["dorm", "dormitory", "student residence", "student hall", "halls of residence", "studentenwohnheim", "wohnheim"] },
  { id: "radio", topic: "registration", phrases: ["rundfunkbeitrag", "gez", "tv licence", "tv license", "broadcasting fee", "broadcasting contribution", "radio tax", "radio fee", "tv tax"] },

  { id: "firststeps", topic: "registration", phrases: ["first steps", "first weeks", "first week", "first days", "what do i do first", "what should i do first", "where do i start", "after i arrive", "just landed", "just arrived", "erste schritte", "arrival checklist", "checklist for my arrival", "to do list", "nach der ankunft", "first things to do", "in which order"] },
  { id: "roommate", topic: null, phrases: ["roommate", "roommates", "flatmate", "flatmates", "shared flat", "mitbewohner", "wg"] },

  // Shared
  { id: "bafog", topic: null, phrases: ["bafoeg", "bafog", "student aid", "student loan", "studienkredit"] },
  { id: "enrol", topic: "insurance", phrases: ["enrol", "enroll", "enrolment", "enrollment", "enrolled", "matriculate", "matriculation", "immatrikulation", "immatrikulieren", "einschreiben", "einschreibung"] },
  { id: "reenrol", topic: "insurance", phrases: ["re register for the semester", "re enrol", "re enroll", "re registration", "rueckmeldung", "re register"] },
  { id: "documents", topic: null, phrases: ["documents", "document", "papers", "paperwork", "unterlagen", "dokumente", "what do i need to bring", "what do i bring", "what should i bring", "need to bring", "required documents", "checklist"] },
  { id: "deadline", topic: null, phrases: ["deadline", "deadlines", "frist", "how soon", "by when", "how quickly", "time limit", "within how many", "how many days do i have", "bis wann", "how early", "how many weeks", "wie schnell"] },
  { id: "late", topic: null, phrases: ["late", "too late", "missed the deadline", "miss the deadline", "zu spaet", "verspaetet", "fine", "penalty", "bussgeld", "strafe", "do not register", "forgot", "not register in time"] },
  { id: "duration", topic: null, phrases: ["how long does it take", "how long will it take", "processing", "how long is the wait", "how long do i wait", "how many weeks does it take", "processing time", "processing times", "wie lange dauert", "bearbeitungszeit", "waiting time", "how long is the wait", "take so long", "dauer", "dauert"] },
  { id: "validity", topic: null, phrases: ["how long is", "valid for", "how many years", "validity", "gueltig", "how long can i stay", "gueltigkeit", "valid"] },
  { id: "expire", topic: "visa", phrases: ["expire", "expires", "expiring", "runs out", "run out", "ablaufen", "laeuft ab", "running out", "expiry"] },
  { id: "appointment", topic: null, phrases: ["appointment", "appointments", "free slots", "slots", "kein termin", "termin", "termine", "book a slot", "slot", "no appointments"] },
  { id: "online", topic: null, phrases: ["online", "internet", "digitally"] },
  { id: "apply", topic: null, phrases: ["apply", "applying", "application", "applications", "beantragen", "antrag", "applied", "bewerben"] },
  { id: "limit", topic: null, phrases: ["limit", "maximum", "max", "how many hours", "how many days", "wie viele stunden", "wie viel arbeiten", "how much can i work", "limits"] },
  { id: "bank", topic: null, phrases: ["bank account", "current account", "girokonto", "konto", "bankkonto"] },
  { id: "openaccount", topic: null, phrases: ["open an account", "open a bank account", "opening a bank account", "konto eroeffnen", "girokonto eroeffnen", "bankkonto eroeffnen", "eroeffne", "eroeffnen"] },
  { id: "refuse", topic: null, phrases: ["refuse", "refuses", "refusing", "says i can not", "will not", "will not sign", "will not give", "weigert", "denies", "refuses to sign", "refuses to give", "refuse to sign"] },
  { id: "housing", topic: null, phrases: ["find a flat", "find an apartment", "find a room", "find a place to live", "cheap flat", "cheap room", "cheap apartment", "affordable flat", "affordable room", "housing", "wohnung finden", "wohnungssuche", "zimmer finden", "flat hunting"] },
  { id: "home", topic: null, phrases: ["accommodation", "wg zimmer", "wohnung", "flat", "apartment", "room", "zimmer"] },
  { id: "eucitizen", topic: null, phrases: ["eu citizen", "eu citizens", "eu national", "eu nationals", "eu passport", "european citizen", "eu buerger"] },
];

/** Family and other wordings that need the topic only, never an answer. */
export const EU_COUNTRIES: Record<string, string[]> = {
  at: ["austria", "austrian"], be: ["belgium", "belgian"], bg: ["bulgaria", "bulgarian"], hr: ["croatia", "croatian"],
  cy: ["cyprus", "cypriot"], cz: ["czechia", "czech republic", "czech"], dk: ["denmark", "danish"], ee: ["estonia", "estonian"],
  fi: ["finland", "finnish"], fr: ["france", "french"], de: ["germany", "german"], gr: ["greece", "greek"], hu: ["hungary", "hungarian"],
  ie: ["ireland", "irish"], it: ["italy", "italian"], lv: ["latvia", "latvian"], lt: ["lithuania", "lithuanian"],
  lu: ["luxembourg", "luxembourgish"], mt: ["malta", "maltese"], nl: ["netherlands", "dutch"], pl: ["poland", "polish"],
  pt: ["portugal", "portuguese"], ro: ["romania", "romanian"], sk: ["slovakia", "slovak"], si: ["slovenia", "slovenian"],
  es: ["spain", "spanish"], se: ["sweden", "swedish"], is: ["iceland", "icelandic"], li: ["liechtenstein"],
  no: ["norway", "norwegian"], ch: ["switzerland", "swiss"],
};

/** Nationalities and home countries: useful context, not the subject of a question. */
export const ORIGIN_WORDS = `india indian china chinese pakistan pakistani iran iranian turkey turkish turkiye syria syrian egypt egyptian
nigeria nigerian ghana ghanaian kenya kenyan cameroon cameroonian morocco moroccan tunisia tunisian ukraine ukrainian russia russian
brazil brazilian mexico mexican colombia colombian peru peruvian chile chilean argentina argentinian vietnam vietnamese indonesia indonesian
bangladesh bangladeshi nepal nepali nepalese usa american america canada canadian australia australian japan japanese korea korean uk british britain
israel israeli serbia serbian albania albanian georgia georgian taiwan taiwanese thailand thai malaysia malaysian philippines filipino
jordan jordanian lebanon lebanese kazakhstan uzbekistan azerbaijan armenia bosnia south africa african latin asian`.trim().split(/\s+/);
