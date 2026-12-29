// Checks every content file against the agreed data shape. Run: npm run check-content
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const errors = [];
const seen = new Map();
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const PLACES = ["hamburg", "munich"];
const STAGES = ["choose", "visa", "arrive", "study", "stay"];
const TOPICS = ["visa", "work", "insurance", "registration"];

function load(folder) {
  const dir = path.join("content", folder);
  return readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));
}
function check(item, ok, message) {
  if (!ok) errors.push(`${item.id ?? "(no id)"}: ${message}`);
}
function unique(items, kind) {
  for (const i of items) {
    check(i, typeof i.id === "string" && i.id, "missing id");
    check(i, !seen.has(i.id), `id already used by a ${seen.get(i.id)}`);
    seen.set(i.id, kind);
  }
}
const within = (list, allowed) => Array.isArray(list) && list.length > 0 && list.every((x) => allowed.includes(x));
const https = (u) => typeof u === "string" && u.startsWith("https://");

const sources = load("sources");
const answers = load("answers");
const steps = load("steps");
const tips = JSON.parse(readFileSync("content/tips.json", "utf8"));
unique(sources, "source"); unique(answers, "answer"); unique(steps, "step"); unique(tips, "tip");
const byId = new Map(sources.map((s) => [s.id, s]));

for (const s of sources) {
  for (const k of ["title", "publisher", "summary"]) check(s, s[k], `missing ${k}`);
  check(s, ["eu", "federal", "state", "city", "university", "other"].includes(s.level), "bad level");
  check(s, ["eu", "de", ...PLACES].includes(s.place), "bad place");
  check(s, TOPICS.includes(s.topic), "bad topic");
  check(s, ["de", "en"].includes(s.language), "bad language");
  check(s, https(s.url), "url is not https");
  check(s, DAY.test(s.lastChecked), "bad lastChecked");
  check(s, s.documentDate === null || DAY.test(s.documentDate), "bad documentDate");
  check(s, s.validUntil === null || DAY.test(s.validUntil), "bad validUntil");
  check(s, s.reuse === "full" || (s.reuse === "link-only" && s.quote === null), "a link-only source must not carry a quote");
}
const refs = (item, ids) => {
  for (const id of ids) {
    const s = byId.get(id);
    check(item, s, `unknown source ${id}`);
    if (s && PLACES.includes(s.place)) check(item, item.places.includes(s.place), `uses ${s.place} source ${id} but does not cover that city`);
  }
};
for (const a of answers) {
  check(a, TOPICS.includes(a.topic), "bad topic");
  check(a, within(a.places, PLACES), "bad places");
  check(a, within(a.stages, STAGES), "bad stages");
  check(a, a.questions?.length > 0, "no questions");
  check(a, ["found", "depends", "none"].includes(a.status), "bad status");
  check(a, a.short, "missing short");
  check(a, Array.isArray(a.conditions) && Array.isArray(a.keywords), "conditions and keywords must be arrays");
  if (a.status === "none") check(a, a.office, "status none must name an office");
  else check(a, a.details.length > 0, "no details");
  if (a.office) check(a, a.office.name && https(a.office.url), "bad office");
  for (const d of a.details) {
    check(a, d.sourceIds?.length > 0, `detail without a source: "${d.text.slice(0, 40)}"`);
    refs(a, d.sourceIds ?? []);
    // The assistant drops the other city's sources, so a detail that names a city must not lean on an unrelated source.
    const cities = PLACES.filter((p) => (d.sourceIds ?? []).some((id) => byId.get(id)?.place === p));
    const named = PLACES.filter((p) => new RegExp(p, "i").test(d.text));
    if (a.places.length === 2 && named.length && cities.length && cities.length < 2 && d.sourceIds.length > 1 && d.sourceIds.some((id) => byId.get(id) && !PLACES.includes(byId.get(id).place)))
      errors.push(`${a.id}: split this detail, one source per claim: "${d.text.slice(0, 60)}"`);
  }
}
for (const s of steps) {
  check(s, STAGES.includes(s.stage), "bad stage");
  check(s, within(s.places, PLACES), "bad places");
  check(s, s.title && s.text, "missing title or text");
  check(s, s.timing === null || (["start", "arrival", "graduation"].includes(s.timing.anchor) && Number.isInteger(s.timing.offsetDays)), "bad timing");
  check(s, s.sourceIds?.length > 0, "no sources");
  refs(s, s.sourceIds ?? []);
}
for (const t of tips) check(t, PLACES.includes(t.place) && t.text && typeof t.example === "boolean", "bad tip");

console.log(`${sources.length} sources, ${answers.length} answers, ${steps.length} steps, ${tips.length} tips`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Content matches the agreed shape.");
