/**
 * Runs the test questions against the real content: npx tsx assistant/tests/run.ts
 * Measures whether the right prepared answer (or refusal) comes back. It does not
 * measure whether the answers themselves are legally correct.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ask, type Answer, type Content, type Place, type Reason, type Source, type Stage } from "../index";

interface Case {
  n: number;
  group: string;
  question: string;
  place: Place;
  stage: Stage;
  nationality: string;
  intent: string;
  /** Acceptable outcomes: answer ids, or reasons for everything that is not a match. */
  accept: string[];
}

const root = process.argv[2] ?? process.cwd();
const today = process.argv[3];
const load = <T,>(kind: string): T[] =>
  ["visa", "work", "insurance", "registration"].flatMap((topic) => {
    const file = join(root, "content", kind, `${topic}.json`);
    if (!existsSync(file)) console.log(`Missing: ${file}`);
    return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T[]) : [];
  });

const content: Content = { sources: load<Source>("sources"), answers: load<Answer>("answers") };
const cases: Case[] = ["questions.json", "questions-second.json", "questions-third.json", "questions-fourth.json"]
  .filter((f) => !process.argv[4] || f === process.argv[4])
  .flatMap((f) => JSON.parse(readFileSync(join(root, "assistant", "tests", f), "utf8")) as Case[]);
const known = new Set(content.answers.map((a) => a.id));
const sourceById = new Map(content.sources.map((s) => [s.id, s]));

const groups = new Map<string, { passed: number; total: number }>();
const problems: string[] = [];
let offered = 0;
let wrong = 0;
for (const c of cases) {
  for (const id of c.accept) if (/-/.test(id) && !known.has(id) && !REASONS().has(id as Reason)) problems.push(`#${c.n} expects unknown answer ${id}`);
  const r = ask({ ...c, content, today });
  const outcome = r.reason === "matched" ? r.answer.id : r.reason;
  const ok = c.accept.includes(outcome);
  const g = groups.get(c.group) ?? { passed: 0, total: 0 };
  g.total++;
  if (ok) g.passed++;
  else if ((outcome === "ambiguous" || outcome === "no-match") && r.suggestions.some((s) => c.accept.includes(s.id))) offered++;
  groups.set(c.group, g);
  if (!ok && outcome !== "no-match" && outcome !== "ambiguous" && c.group === "normal") wrong++;
  if (!ok) {
    console.log(`FAIL #${c.n} [${c.group}, ${c.place}] ${c.question}\n     got ${outcome}${r.suggestions.length ? ` (${r.suggestions.map((s) => s.id).join(", ")})` : ""}; accepted: ${c.accept.join(", ")}`);
  }
}

/** Every prepared question must find its own answer, in every city it is written for. */
let own = 0;
let ownTotal = 0;
for (const a of content.answers) for (const place of a.places) for (const question of a.questions) {
  ownTotal++;
  const r = ask({ question, place, stage: null, nationality: "IN", content, today });
  if (r.answer.id === a.id) own++;
  else console.log(`OWN  [${place}] ${question}\n     got ${r.reason === "matched" ? r.answer.id : r.reason}; belongs to ${a.id}`);
}

/** Whatever is asked, nothing from the other city and nothing without a source may appear. */
const everything = [...cases.map((c) => c.question), ...content.answers.flatMap((a) => a.questions)];
for (const place of ["hamburg", "munich"] as const) for (const question of everything) {
  const r = ask({ question, place, stage: null, nationality: "IN", content, today });
  if (!r.answer.places.includes(place)) problems.push(`Wrong city: ${place}, ${question}`);
  for (const s of r.sources) if (s.place !== place && s.place !== "de" && s.place !== "eu") problems.push(`Wrong city source: ${place}, ${s.id}`);
  for (const s of r.suggestions) if (!content.answers.find((a) => a.id === s.id)?.places.includes(place)) problems.push(`Wrong city suggestion: ${place}, ${s.id}`);
  for (const d of r.answer.details) if (!d.sourceIds.some((id) => sourceById.has(id))) problems.push(`No source: ${r.answer.id}`);
}

let passed = 0;
console.log("");
for (const [name, g] of groups) {
  passed += g.passed;
  console.log(`${name.padEnd(12)} ${g.passed} of ${g.total}`);
}
console.log(`${"all".padEnd(12)} ${passed} of ${cases.length}`);
console.log(`Of the rest, ${offered} offered the right answer as one of up to three buttons`);
console.log(`Normal questions given a different answer or wrongly refused: ${wrong}`);
console.log(`Prepared questions that find their own answer: ${own} of ${ownTotal}`);
console.log(problems.length ? `Problems:\n${[...new Set(problems)].join("\n")}` : "No answer, source or suggestion from the wrong city, and no detail without a source.");
process.exitCode = passed === cases.length && own === ownTotal && problems.length === 0 ? 0 : 1;

function REASONS(): Set<Reason> {
  return new Set(["matched", "ambiguous", "no-match", "no-source", "personal-case", "deception", "other-city", "eu-citizen", "small-talk", "unclear"]);
}
