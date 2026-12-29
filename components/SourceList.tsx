"use client";
import { useEffect, useState } from "react";
import { formatDay } from "@/lib/dates";
import { languageLabel, levelLabel, TOPIC_LABEL } from "@/lib/labels";
import type { Source, Topic } from "@/lib/types";
import { documentDate, Out } from "./AnswerView";

const FILTERS = Object.entries(TOPIC_LABEL) as [Topic, string][];

export function SourceList({ sources }: { sources: Source[] }) {
  const [topic, setTopic] = useState<Topic | "all">("all");
  const shown = topic === "all" ? sources : sources.filter((s) => s.topic === topic);

  // The browser can't follow links such as #visa-s1 that arrive before this list is drawn.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <>
      <div className="chips" role="group" aria-label="Filter by topic">
        <button className="chip" aria-pressed={topic === "all"} onClick={() => setTopic("all")}>All topics</button>
        {FILTERS.map(([id, label]) => <button key={id} className="chip" aria-pressed={topic === id} onClick={() => setTopic(id)}>{label}</button>)}
      </div>
      <p role="status" className="small">{shown.length} source{shown.length === 1 ? "" : "s"}</p>
      <ul className="source-list">
        {shown.map((s) => (
          <li key={s.id} id={s.id}>
            <div>
              <h2><Out href={s.url}>{s.title}</Out></h2>
              <p>{s.summary}</p>
            </div>
            <dl className="facts">
              <div><dt>Published by</dt><dd>{s.publisher}</dd></div>
              <div><dt>Level</dt><dd>{levelLabel(s)}</dd></div>
              <div><dt>Document date</dt><dd>{documentDate(s)}</dd></div>
              {s.validUntil && <div><dt>Covers until</dt><dd>{formatDay(s.validUntil)}</dd></div>}
              <div><dt>We last checked</dt><dd>{formatDay(s.lastChecked)}</dd></div>
              <div><dt>Language</dt><dd>{languageLabel(s.language)}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
