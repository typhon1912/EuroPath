import { CONCEPTS, INTENTS, ORIGIN_WORDS, STOPWORDS } from "./lexicon";
import { closest, fold, plain, stem } from "./text";
import { WORDINGS } from "./wordings";
import type { Answer, Topic } from "./types";

const STOP = new Set([...STOPWORDS, ...ORIGIN_WORDS].flatMap((w) => plain(w).split(" ")).flatMap((w) => [w, fold(w)]));

/** First stemmed word -> phrases starting with it, longest first. */
const PHRASES = new Map<string, { words: string[]; id: string }[]>();
const CONCEPT_WORDS = new Set<string>();
/** Long German words that also appear inside compounds, e.g. Aufenthaltserlaubnisverlaengerung. */
const COMPOUND: { word: string; id: string }[] = [];
const IMPLIES = new Map<string, string>();
export const TOPIC_OF = new Map<string, Topic | null>();

for (const concept of CONCEPTS) {
  TOPIC_OF.set(`c:${concept.id}`, concept.topic);
  if (concept.implies) IMPLIES.set(`c:${concept.id}`, `c:${concept.implies}`);
  for (const phrase of concept.phrases) {
    const words = plain(phrase).split(" ").map(stem);
    const list = PHRASES.get(words[0]) ?? [];
    list.push({ words, id: `c:${concept.id}` });
    PHRASES.set(words[0], list);
    words.forEach((w) => CONCEPT_WORDS.add(w));
    if (words.length === 1 && words[0].length >= 9) COMPOUND.push({ word: words[0], id: `c:${concept.id}` });
  }
}
for (const list of PHRASES.values()) list.sort((a, b) => b.words.length - a.words.length);

const ORIGIN = ORIGIN_WORDS.join("|");
const ORIGIN_STEMS = new Set(ORIGIN_WORDS.map(stem));
const isNoise = (token: string) => STOP.has(token) || STOP.has(fold(token)) || ORIGIN_STEMS.has(stem(token));

/** Rewrites wordings that carry a value: an age over 30, or insurance from a named country. */
const rewrite = (text: string) =>
  plain(text)
    .replace(/\b(i|am|bin|aged?|turn|turned|turning) (?:am )?(3\d|4\d)\b(?! (days|hours|weeks|months|euros?|tage|stunden))/g, "$1 over 30")
    .replace(new RegExp(`\\b(${ORIGIN}) (health |medical )?insurance\\b|\\binsurance (policy )?from (${ORIGIN})\\b`, "g"), "home country insurance");

const intentsOf = (text: string) => new Set(INTENTS.filter(([, p]) => p.test(plain(text))).map(([name]) => name));

/** Turns text into subject terms: concepts where a known phrase is used, stemmed words otherwise. */
export function terms(text: string, vocabulary?: Set<string>): string[] {
  const raw = rewrite(text).split(" ").filter(Boolean);
  const words = raw.map((token) => {
    const s = stem(token);
    if (!vocabulary || isNoise(token) || vocabulary.has(s) || CONCEPT_WORDS.has(s)) return s;
    if (COMPOUND.some((c) => s.includes(c.word))) return s;
    return closest(s, CONCEPT_WORDS) ?? closest(s, vocabulary) ?? s;
  });
  const out: string[] = [];
  for (let i = 0; i < words.length; ) {
    const hit = PHRASES.get(words[i])?.find((p) => p.words.every((w, k) => words[i + k] === w));
    if (hit) {
      out.push(hit.id);
      i += hit.words.length;
      continue;
    }
    const compounds = COMPOUND.filter((c) => words[i].includes(c.word));
    if (compounds.length) out.push(...compounds.map((c) => c.id));
    else if (!isNoise(raw[i]) && (raw[i].length > 1 || /\d/.test(raw[i]))) out.push(words[i]);
    i++;
  }
  return [...new Set(out.flatMap((t) => (IMPLIES.has(t) ? [t, IMPLIES.get(t)!] : [t])))];
}

/** How much a word no answer knows counts against a match. */
const UNKNOWN = 0.7;

interface Entry {
  answer: Answer;
  /** `text` is null for extra wordings, which never count as an exact match. */
  phrasings: { text: string | null; terms: Set<string>; intents: Set<string> }[];
  subject: Set<string>;
  body: Set<string>;
}

export interface Index {
  entries: Entry[];
  vocabulary: Set<string>;
  weight: (term: string) => number;
}

export interface Match {
  answer: Answer;
  score: number;
  /** Share of the question's subject terms that this answer is about, 0 to 1. */
  coverage: number;
}

export function buildIndex(answers: Answer[]): Index {
  const entries = answers.map((answer) => {
    const phrasings = [
      ...answer.questions.map((q) => ({ text: plain(q), terms: new Set(terms(q)), intents: intentsOf(q) })),
      ...(WORDINGS[answer.id] ?? []).map((q) => ({ text: null, terms: new Set(terms(q)), intents: intentsOf(q) })),
    ];
    const subject = new Set([...phrasings.flatMap((p) => [...p.terms]), ...answer.keywords.flatMap((k) => terms(k))]);
    const body = new Set(terms([answer.short, ...answer.details.map((d) => d.text)].join(" ")));
    return { answer, phrasings, subject, body };
  });
  const count = new Map<string, number>();
  for (const e of entries) for (const t of e.subject) count.set(t, (count.get(t) ?? 0) + 1);
  const n = Math.max(entries.length, 1);
  const vocabulary = new Set([...count.keys()].filter((t) => !t.startsWith("c:")));
  // Rare terms count for more. A term no answer knows counts as fairly rare, so questions
  // about something else (a dog, a driving licence) are not answered by a near miss.
  const weight = (t: string) => {
    const seen = count.get(t);
    const w = seen ? 0.6 + Math.log(1 + n / seen) : 0.6 + UNKNOWN * Math.log(1 + n);
    // "Hiwi" is unknown to the content but implies "work", which is known: let the general rule answer.
    if (!seen && count.has(IMPLIES.get(t) ?? "")) return w * 0.4;
    return t.startsWith("c:") ? w : w * 0.8;
  };
  return { entries, vocabulary, weight };
}

const sentences = (question: string) => {
  const parts = question.split(/(?<=[.?!])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  return parts.length > 1 ? [question, ...parts] : [question];
};

function scoreEntry(entry: Entry, asked: string[], intents: Set<string>, index: Index): { score: number; coverage: number } {
  const total = asked.reduce((s, t) => s + index.weight(t), 0);
  if (!total) return { score: 0, coverage: 0 };
  let covered = 0;
  for (const t of asked) covered += index.weight(t) * (entry.subject.has(t) ? 1 : entry.body.has(t) ? 0.4 : 0);
  const coverage = covered / total;
  let phrase = 0;
  for (const p of entry.phrasings) {
    let shared = 0;
    let size = 0;
    for (const t of p.terms) {
      size += index.weight(t);
      if (asked.includes(t)) shared += index.weight(t);
    }
    if (!shared) continue;
    const shape = new Set([...p.intents, ...intents]).size;
    const sameIntent = shape ? [...p.intents].filter((i) => intents.has(i)).length / shape : 0;
    phrase = Math.max(phrase, 0.6 * (shared / total) + 0.4 * (shared / size) + 0.15 * sameIntent);
  }
  return { score: 0.5 * coverage + 0.5 * phrase, coverage };
}

export function search(question: string, index: Index, stage: string | null): Match[] {
  const variants = sentences(question).map((s) => ({ asked: terms(s, index.vocabulary), intents: intentsOf(s) })).filter((v) => v.asked.length);
  const asked = plain(question);
  return index.entries
    .map((entry) => {
      if (entry.phrasings.some((p) => p.text === asked)) return { answer: entry.answer, score: 2, coverage: 1 };
      let best = { score: 0, coverage: 0 };
      variants.forEach((v, i) => {
        const s = scoreEntry(entry, v.asked, v.intents, index);
        // A single sentence out of several counts slightly less than the whole message.
        if (i > 0) s.score *= 0.95;
        if (s.score > best.score) best = s;
      });
      const stageFit = stage && entry.answer.stages.some((x) => x === stage) ? 1.05 : 1;
      return { answer: entry.answer, score: best.score * stageFit, coverage: best.coverage };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** True for "visa" or "which documents do I need?": too little to pick one answer. */
export function isTooBroad(question: string, index: Index): boolean {
  const asked = terms(question, index.vocabulary);
  if (asked.length !== 1) return false;
  const about = index.entries.filter((e) => e.subject.has(asked[0])).length;
  const bare = plain(question).split(" ").length <= 2;
  return about > 1 && (bare || TOPIC_OF.get(asked[0]) === null);
}

/** The topic a question seems to be about, for naming the right office when nothing fits. */
export function guessTopic(question: string, index: Index): Topic | null {
  const votes = new Map<Topic, number>();
  for (const t of terms(question, index.vocabulary)) {
    const topic = TOPIC_OF.get(t);
    if (topic) votes.set(topic, (votes.get(topic) ?? 0) + 1);
  }
  return [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
