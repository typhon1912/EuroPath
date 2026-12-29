import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import type { Answer, SiteContent, Source, Step, Tip } from "./types";

const root = path.join(process.cwd(), "content");

function readArray<T>(file: string): T[] {
  return JSON.parse(readFileSync(file, "utf8")) as T[];
}

/** Joins every JSON file in a content folder, so a new topic only needs a new file. */
function readFolder<T>(folder: string): T[] {
  const dir = path.join(root, folder);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .flatMap((name) => readArray<T>(path.join(dir, name)));
}

export const getContent = cache((): SiteContent => {
  const tips = path.join(root, "tips.json");
  return {
    sources: readFolder<Source>("sources"),
    answers: readFolder<Answer>("answers"),
    steps: readFolder<Step>("steps"),
    tips: existsSync(tips) ? readArray<Tip>(tips) : [],
  };
});
