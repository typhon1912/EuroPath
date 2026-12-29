/**
 * EuroPath demo assistant.
 *
 * Picks one of the prepared answers, or says it has none. It writes no facts of its own:
 * every claim shown comes from content/answers with a source from content/sources.
 * There is no live model and no network call here. A model can replace this file later
 * as long as ask() keeps its input and output.
 */
import { isDeception, isEuCitizen, isPersonalCase, isSmallTalk, namedPlace, otherPlace } from "./guards";
import { buildIndex, guessTopic, isTooBroad, search, terms, type Index, type Match } from "./match";
import { plain } from "./text";
import type { Answer, AskInput, AskResult, CheckedSource, Content, Office, Place, Reason, Stage, Topic } from "./types";

export type * from "./types";

/** Below this the assistant says it has no answer. */
const MIN_SCORE = 0.54;
/** Above this, but below MIN_SCORE, the closest questions are offered as buttons without claiming they fit. */
const NEAR_SCORE = 0.38;
const MIN_COVERAGE = 0.6;
/** Answers closer together than this are offered as a choice. */
const MARGIN = 0.05;

const HUMAN_ADVICE: Record<Place, Office> = {
  hamburg: {
    name: "Studierendenwerk Hamburg, Counselling Centre for Social & International Affairs",
    url: "https://www.stwhh.de/en/counselling/counselling-centre-for-social-international-affairs-besi",
  },
  munich: {
    name: "Studierendenwerk München Oberbayern, advice for international students",
    url: "https://studierendenwerk-muenchen-oberbayern.de/en/advisory-network/international-students",
  },
};
const MISSIONS: Office = {
  name: "German embassy or consulate for where you live",
  url: "https://www.auswaertiges-amt.de/en/about-us/auslandsvertretungen/deutsche-auslandsvertretungen",
};
const IMMIGRATION: Record<Place, Office> = {
  hamburg: {
    name: "Hamburg Offices for Foreigners' Affairs",
    url: "https://www.hamburg.com/residents/civil-services-guide/hamburg-service-vor-ort/foreigners-973374",
  },
  munich: {
    name: "Munich Service Office for Immigration and Citizenship",
    url: "https://stadt.muenchen.de/infos/faq-sic.html",
  },
};
const REGISTRATION: Record<Place, Office> = {
  hamburg: {
    name: "University of Hamburg, registering your address",
    url: "https://uni-hamburg.de/en/internationales/studierende/incoming/studium-mit-abschluss/vor-studienbeginn/adresse-anmelden.html",
  },
  munich: {
    name: "Munich citizens' offices (Bürgerbüro)",
    url: "https://stadt.muenchen.de/service/en-GB/info/residence-registration/10424740/n0/",
  },
};
const INSURERS: Office = {
  name: "National Association of Statutory Health Insurance Funds",
  url: "https://www.gkv-spitzenverband.de/english/english.jsp",
};

function officeFor(topic: Topic | null, place: Place | null, stage: Stage | null): Office {
  const abroad = stage === "choose" || stage === "visa";
  if (topic === "insurance") return INSURERS;
  if (!place) return MISSIONS;
  if (topic === "registration") return REGISTRATION[place];
  if (topic === "visa") return abroad ? MISSIONS : IMMIGRATION[place];
  if (topic === "work") return IMMIGRATION[place];
  return HUMAN_ADVICE[place];
}

const CITY_NAME: Record<Place, string> = { hamburg: "Hamburg", munich: "Munich" };

function message(id: string, input: AskInput, short: string, extra: Partial<Answer> = {}): Answer {
  return {
    id: `assistant-${id}`,
    topic: "visa",
    places: input.place ? [input.place] : ["hamburg", "munich"],
    stages: input.stage ? [input.stage] : [],
    questions: [],
    keywords: [],
    status: "none",
    short,
    details: [],
    conditions: [],
    followUp: null,
    nextStep: null,
    warning: null,
    office: null,
    ...extra,
  };
}

function reply(reason: Reason, answer: Answer, suggestions: Match[] = []): AskResult {
  return {
    status: answer.status,
    answer,
    sources: [],
    reason,
    suggestions: suggestions.slice(0, 3).map((m) => ({ id: m.answer.id, question: m.answer.questions[0] })),
    notice: null,
  };
}

const indexes = new WeakMap<Answer[], Map<string, Index>>();
function indexFor(content: Content, place: Place | null): Index {
  let byPlace = indexes.get(content.answers);
  if (!byPlace) indexes.set(content.answers, (byPlace = new Map()));
  const key = place ?? "any";
  let index = byPlace.get(key);
  if (!index) {
    // The other city's answers never enter the search.
    index = buildIndex(content.answers.filter((a) => !place || a.places.includes(place)));
    byPlace.set(key, index);
  }
  return index;
}

const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Attaches sources, dropping any detail without a usable source for this city. */
function present(answer: Answer, input: AskInput): AskResult | null {
  const today = input.today ?? localDate();
  const usable = new Map(
    input.content.sources
      .filter((s) => s.place === "eu" || s.place === "de" || !input.place || s.place === input.place)
      .map((s) => [s.id, s]),
  );
  const details = answer.details
    .map((d) => ({ ...d, sourceIds: d.sourceIds.filter((id) => usable.has(id)) }))
    .filter((d) => d.sourceIds.length > 0);
  if (answer.status !== "none" && details.length === 0) return null;

  const ids = [...new Set(details.flatMap((d) => d.sourceIds))];
  const sources: CheckedSource[] = ids.map((id) => {
    const s = usable.get(id)!;
    return { ...s, outdated: s.validUntil !== null && s.validUntil < today };
  });
  const old = sources.filter((s) => s.outdated);
  const notice = old.length
    ? `Check before you rely on this: ${old.length === 1 ? "a source" : `${old.length} sources`} behind this answer may be out of date (${old
        .map((s) => `${s.title}, valid until ${s.validUntil}`)
        .join("; ")}).`
    : null;
  return { status: answer.status, answer: { ...answer, details }, sources, reason: "matched", suggestions: [], notice };
}

export function ask(input: AskInput): AskResult {
  const question = input.question.trim();
  if (!question || !/[a-z]/i.test(question)) {
    return reply("unclear", message("unclear", input, "Please ask a full question, for example: “How do I register my address?”"));
  }
  if (isSmallTalk(question)) {
    return reply("small-talk", message("hello", input,
      "Ask me about your visa, working, health insurance or registering your address in Hamburg or Munich."));
  }

  // Questions prepared and checked by us are always answered, even if they touch on a guarded subject.
  const prepared = input.content.answers.some((a) => (!input.place || a.places.includes(input.place)) && a.questions.some((q) => sameQuestion(q, question)));
  if (!prepared && isDeception(question)) {
    // Offer the real rule, for example "Can I use someone else's address?" (no).
    const rule = search(question, indexFor(input.content, input.place), input.stage).filter((m) => m.score >= MIN_SCORE);
    return reply("deception", message("deception", input,
      "I can’t help with misleading an authority or using false documents.", {
        nextStep: "If a requirement is hard to meet, talk to an adviser about your lawful options.",
        office: input.place ? HUMAN_ADVICE[input.place] : MISSIONS,
      }), rule.slice(0, 1));
  }

  const place = input.place ?? namedPlace(question);
  const scoped: AskInput = { ...input, place };
  const elsewhere = otherPlace(question, input.place);
  if (elsewhere) {
    const covered = elsewhere === "Hamburg" || elsewhere === "Munich";
    return reply("other-city", message("other-city", scoped,
      covered
        ? `You have selected ${CITY_NAME[place!]}, so I can’t answer for ${elsewhere}. Local rules and offices can differ.`
        : `I only cover Hamburg and Munich, so I have no checked answer for ${elsewhere}.`, {
        nextStep: covered ? `Change your city to ${elsewhere} and ask again.` : `Ask the responsible office in ${elsewhere}, or your university there.`,
        office: covered ? officeFor(guessTopic(question, indexFor(input.content, null)), elsewhere === "Munich" ? "munich" : "hamburg", input.stage) : MISSIONS,
      }));
  }

  const index = indexFor(input.content, place);
  const matches = search(question, index, input.stage);
  const best = matches[0];
  const exact = best?.score === 2;
  const topic = guessTopic(question, index) ?? (best && best.score >= MIN_SCORE ? best.answer.topic : null);

  // A prepared question may touch on these subjects in general terms; anything else goes to a person.
  if (!exact && isPersonalCase(question)) {
    // Refusals, expired permits and family have prepared hand-over texts with the right office.
    if (best && best.answer.status === "none" && best.score >= MIN_SCORE && best.coverage >= MIN_COVERAGE) return present(best.answer, scoped)!;
    const general = matches.filter((m) => m.score >= MIN_SCORE && m.answer.status !== "none");
    return reply("personal-case", message("personal-case", scoped,
      "This depends on your own case, and I can’t judge that. Please talk to a person who can.", {
        topic: topic ?? "visa",
        nextStep: "Contact the advice service below. If you have a letter from an authority, take it with you and check it for a deadline today.",
        office: place ? HUMAN_ADVICE[place] : MISSIONS,
      }), general.slice(0, 2));
  }

  const euQuestion = terms(question, index.vocabulary).includes("c:eucitizen");
  const matchCoversEu = best && best.score >= MIN_SCORE && terms(best.answer.questions.join(" ")).includes("c:eucitizen");
  if (isEuCitizen(question, input.nationality) && !matchCoversEu && (topic === "visa" || topic === "work" || (euQuestion && !topic))) {
    return reply("eu-citizen", message("eu-citizen", scoped,
      "My visa and work answers are written for students without an EU, EEA or Swiss passport, so they may not apply to you.", {
        topic: topic ?? "visa",
        nextStep: "Ask the office below which rules apply to you.",
        office: officeFor(topic, place, "arrive"),
      }));
  }

  if (!best || best.score < MIN_SCORE || best.coverage < MIN_COVERAGE) {
    const asked = terms(question, index.vocabulary);
    if (asked.length === 0) {
      return reply("unclear", message("unclear", scoped, "I’m not sure what you mean. Please ask a full question, for example: “How do I register my address?”"));
    }
    return reply("no-match", message("no-match", scoped, "I don’t have a checked answer to that.", {
      topic: topic ?? "visa",
      nextStep: "Ask the office below, or try different words.",
      office: officeFor(topic, place, input.stage),
    }), topic ? matches.filter((m) => m.score >= NEAR_SCORE && m.answer.status !== "none") : []);
  }

  if (!place && best.answer.places.length === 1) {
    return reply("ambiguous", message("which-city", scoped, "The answer depends on your city.", {
      topic: best.answer.topic, status: "depends", followUp: "Are you going to Hamburg or Munich?",
    }));
  }

  const broad = !exact && isTooBroad(question, index);
  const close = exact ? [] : matches.filter((m) => m.score >= MIN_SCORE * (broad ? 0.8 : 1) && (broad || best.score - m.score < MARGIN));
  if (close.length > 1) {
    return reply("ambiguous", message("ambiguous", scoped, "I have more than one answer that could fit.", {
      topic: best.answer.topic, status: "depends", followUp: "Which of these do you mean?",
    }), close);
  }

  return present(best.answer, scoped) ?? reply("no-source", message("no-source", scoped,
    "I don’t have a checked source for that right now, so I won’t guess.", {
      topic: best.answer.topic,
      nextStep: "Ask the office below.",
      office: best.answer.office ?? officeFor(best.answer.topic, place, input.stage),
    }));
}

/** True when two questions are worded the same after normalising. Handy for highlighting a suggestion. */
export const sameQuestion = (a: string, b: string) => plain(a) === plain(b);
