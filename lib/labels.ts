import type { Place, Source, Stage, Topic } from "./types";

export const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "choose", label: "Choose", hint: "Courses and entry rules" },
  { id: "visa", label: "Apply for a visa", hint: "Papers, money, insurance" },
  { id: "arrive", label: "Arrive", hint: "Register, bank, residence permit" },
  { id: "study", label: "Study", hint: "Work limits, renewals" },
  { id: "stay", label: "Stay", hint: "Jobs and permits after graduation" },
];

export const stageLabel = (id: Stage) => STAGES.find((s) => s.id === id)!.label;

export const PLACE_LABEL: Record<Place, string> = { hamburg: "Hamburg", munich: "Munich" };

export const TOPIC_LABEL: Record<Topic, string> = {
  visa: "Visa and residence permit",
  work: "Work and staying on",
  insurance: "Health insurance",
  registration: "Address registration",
};

const LEVEL: Record<Source["level"], string> = {
  eu: "European Union",
  federal: "National",
  state: "State",
  city: "City",
  university: "University",
  other: "Other",
};
const SOURCE_PLACE: Record<Source["place"], string> = {
  eu: "all EU countries",
  de: "Germany",
  hamburg: "Hamburg",
  munich: "Munich",
};
export const levelLabel = (s: Source) =>
  s.level === "eu" ? LEVEL.eu : `${LEVEL[s.level]}, ${SOURCE_PLACE[s.place]}`;

export const languageLabel = (l: Source["language"]) => (l === "de" ? "German" : "English");
