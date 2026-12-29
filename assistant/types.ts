export type Topic = "visa" | "work" | "insurance" | "registration";
export type Place = "hamburg" | "munich";
export type Stage = "choose" | "visa" | "arrive" | "study" | "stay";
export type Status = "found" | "depends" | "none";

export interface Office {
  name: string;
  url: string;
}

export interface Source {
  id: string;
  title: string;
  publisher: string;
  level: "eu" | "federal" | "state" | "city" | "university" | "other";
  place: "eu" | "de" | Place;
  topic: Topic;
  language: "de" | "en";
  url: string;
  documentDate: string | null;
  lastChecked: string;
  validUntil: string | null;
  reuse: "full" | "link-only";
  quote: string | null;
  summary: string;
}

export interface Answer {
  id: string;
  topic: Topic;
  places: Place[];
  stages: Stage[];
  questions: string[];
  keywords: string[];
  status: Status;
  short: string;
  details: { text: string; sourceIds: string[] }[];
  conditions: string[];
  followUp: string | null;
  nextStep: string | null;
  warning: string | null;
  office: Office | null;
}

export interface Content {
  sources: Source[];
  answers: Answer[];
}

/** A source as returned to the page. `outdated` is true once validUntil has passed. */
export interface CheckedSource extends Source {
  outdated: boolean;
}

export type Reason =
  /** One prepared answer fits. */
  | "matched"
  /** Two or more answers fit about equally. Show `suggestions` as buttons. */
  | "ambiguous"
  /** Nothing fits well enough. */
  | "no-match"
  /** The best match has no usable source, so it is not shown. */
  | "no-source"
  /** Asks for a verdict or help on someone's own case. */
  | "personal-case"
  /** Asks for help to deceive an authority. */
  | "deception"
  /** Asks about a city other than the selected one. */
  | "other-city"
  /** EU, EEA or Swiss passport, and a question about visas or work permits. */
  | "eu-citizen"
  /** Greeting or thanks, not a question. */
  | "small-talk"
  /** Empty, or too little to go on. */
  | "unclear";

export interface AskInput {
  question: string;
  place: Place | null;
  stage: Stage | null;
  /** Country name or two-letter code, e.g. "India" or "IN". */
  nationality: string | null;
  content: Content;
  /** YYYY-MM-DD. Defaults to today; pass a fixed date in tests. */
  today?: string;
}

export interface AskResult {
  status: Status;
  /** Always set. For anything but a match it is a short prepared message with no factual claims. */
  answer: Answer;
  sources: CheckedSource[];
  reason: Reason;
  /** Prepared questions to offer as buttons. May be empty. */
  suggestions: { id: string; question: string }[];
  /** Set when at least one source is past its validUntil date. Show it above the answer. */
  notice: string | null;
}
