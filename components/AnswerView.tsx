import type { Answer, CheckedSource, Source } from "@/lib/types";
import { formatDay } from "@/lib/dates";
import { languageLabel, levelLabel } from "@/lib/labels";
import { Depends, Found, NotFound, Outward } from "./icons";

export function StatusLabel({ status }: { status: Answer["status"] }) {
  const [Icon, text] =
    status === "found" ? [Found, "Found in an official source"] : status === "depends" ? [Depends, "Depends on your case"] : [NotFound, "No official answer found"];
  return (
    <p className="status" data-status={status}>
      <Icon />
      {text}
    </p>
  );
}

export function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <Outward />
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

export const documentDate = (s: Source) => (s.documentDate ? formatDay(s.documentDate) : "Date not stated");

/** Days before the end of a source's stated period in which we start to warn. */
const SOON = 45;
export function periodNote(s: Source, today: string) {
  if (!s.validUntil) return null;
  if (s.validUntil < today) return `This source covered the time until ${formatDay(s.validUntil)}. Check for a newer version.`;
  const days = (Date.parse(s.validUntil) - Date.parse(today)) / 864e5;
  return days <= SOON ? `This source covers the time until ${formatDay(s.validUntil)}. Check for a newer version soon.` : null;
}

export function SourceBody({ source }: { source: Source | CheckedSource }) {
  return (
    <>
      <p className="source-title">{source.title}</p>
      {source.quote ? (
        <>
          <blockquote lang={source.language}>“{source.quote}”</blockquote>
          <h3>In our own words</h3>
          <p>{source.summary}</p>
        </>
      ) : (
        <>
          <h3>In our own words</h3>
          <p>{source.summary}</p>
        </>
      )}
      <dl className="facts">
        <div><dt>Published by</dt><dd>{source.publisher}</dd></div>
        <div><dt>Level</dt><dd>{levelLabel(source)}</dd></div>
        <div><dt>Document date</dt><dd>{documentDate(source)}</dd></div>
        {source.validUntil && <div><dt>Covers until</dt><dd>{formatDay(source.validUntil)}</dd></div>}
        <div><dt>We last checked</dt><dd>{formatDay(source.lastChecked)}</dd></div>
        <div><dt>Language</dt><dd>{languageLabel(source.language)}</dd></div>
      </dl>
      <p><Out href={source.url}>Open the official page</Out></p>
      <p className="source-foot">
        {source.quote
          ? "The quoted words are copied exactly, so you can find them in the original."
          : "We may not copy this page’s wording, so this is a summary. The page itself is what counts."}
        {source.quote && source.level === "eu" && " © European Union, https://eur-lex.europa.eu"}
      </p>
    </>
  );
}

/** The sources of an answer in the order they are first cited. */
export function citedIds(answer: Pick<Answer, "details">) {
  return [...new Set(answer.details.flatMap((d) => d.sourceIds))];
}
