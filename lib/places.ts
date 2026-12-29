import names from "./countries.json";

/** Names are a fixed list, because servers and browsers can spell some countries differently. */
const NAMES: Record<string, string> = names;

const EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
/** EU countries plus Iceland, Liechtenstein, Norway and Switzerland: other rules apply, not covered yet. */
const FREE_MOVEMENT = new Set([...EU, "IS", "LI", "NO", "CH"]);

export interface Option {
  id: string;
  label: string;
  note?: string;
}

export const countryName = (code: string) => NAMES[code] ?? code;
export const isFreeMovement = (code: string) => FREE_MOVEMENT.has(code);

export const COUNTRIES: Option[] = Object.entries(NAMES).map(([id, label]) => ({ id, label }));

/** Destination countries. A note means there is no content for that country yet. */
export const DESTINATIONS: Option[] = [
  { id: "DE", label: "Germany" },
  ...COUNTRIES.filter((c) => c.id !== "DE" && EU.includes(c.id)).map((c) => ({ ...c, note: "Not covered yet" })),
];

/** The cities to choose from once Germany is chosen. */
export const CITIES: Option[] = [
  { id: "hamburg", label: "Hamburg" },
  { id: "munich", label: "Munich" },
  { id: "other-de", label: "Another city", note: "Not covered yet" },
];
