import Link from "next/link";
import { STAGES } from "@/lib/labels";
import type { Answer, Source, Tip } from "@/lib/types";
import { citedIds, Out, StatusLabel } from "./AnswerView";

interface Props {
  title: string;
  intro: React.ReactNode;
  answers: Answer[];
  sources: Source[];
  tips?: Tip[];
  place?: string;
  elsewhere: React.ReactNode;
}

export function Guide({ title, intro, answers, sources, tips, place, elsewhere }: Props) {
  const byId = new Map(sources.map((s) => [s.id, s]));
  const stages = STAGES.map((s) => ({ ...s, answers: answers.filter((a) => a.stages[0] === s.id).sort((a, b) => Number(a.status === "none") - Number(b.status === "none")) }));
  return (
    <div className="page guide">
      <h1>{title}</h1>
      <p className="lead">{intro}</p>
      <p className="review-note">These texts have not been legally reviewed yet. Check the linked official page before you act.</p>
      <ol className="line">
        {stages.map((s) => (
          <li key={s.id} id={s.id} className="line-stage">
            <i className="stop" aria-hidden="true" />
            <h2>{s.label}</h2>
            {s.answers.length === 0 && <p className="small">{elsewhere}</p>}
            {s.answers.map((a) => <GuideAnswer key={a.id} answer={a} byId={byId} />)}
          </li>
        ))}
      </ol>
      {tips && tips.length > 0 && (
        <section className="tips" aria-labelledby="tips">
          <h2 id="tips">Local experience in {place}</h2>
          <p>These are experiences, not rules, and not an official source.{tips.some((t) => t.example) && " The ones marked “Example” were made up for this demo. No student wrote them."}</p>
          <ul>
            {tips.map((t) => <li key={t.id}>{t.example && <span className="tag">Example</span>} {t.text}</li>)}
          </ul>
        </section>
      )}
      <p><Link className="button" href="/">Ask about your own route</Link></p>
    </div>
  );
}

function GuideAnswer({ answer: a, byId }: { answer: Answer; byId: Map<string, Source> }) {
  const cited = citedIds(a).map((id) => byId.get(id)).filter((s) => !!s);
  const number = (id: string) => cited.findIndex((s) => s.id === id) + 1;
  return (
    <section className="guide-answer">
      <h3>{a.questions[0]}</h3>
      {a.status !== "found" && <StatusLabel status={a.status} />}
      <p>{a.short}</p>
      {a.warning && <div className="notice"><strong>Check this.</strong> <p>{a.warning}</p></div>}
      {(a.details.length > 0 || a.conditions.length > 0) && (
        <details>
          <summary>Details and sources<span className="visually-hidden">: {a.questions[0]}</span></summary>
          <ul className="details">
            {a.details.map((d) => (
              <li key={d.text}>{d.text} {d.sourceIds.filter((id) => byId.has(id)).map((id) => <Link key={id} className="cite" href={`/sources#${id}`} aria-label={`Source ${number(id)}: ${byId.get(id)!.publisher}`}>{number(id)}</Link>)}</li>
            ))}
          </ul>
          {a.conditions.length > 0 && <><h4>It depends on</h4><ul className="plain">{a.conditions.map((c) => <li key={c}>{c}</li>)}</ul></>}
          {a.nextStep && <><h4>Next step</h4><p>{a.nextStep}</p></>}
          <h4>Sources</h4>
          <ol className="plain">{cited.map((s) => <li key={s.id}><Out href={s.url}>{s.publisher}: {s.title}</Out></li>)}</ol>
        </details>
      )}
      {a.office && <p className="office">Who to ask: <Out href={a.office.url}>{a.office.name}</Out></p>}
      <p className="answer-actions"><Link href={`/report?about=${encodeURIComponent(a.id)}`}>Report a mistake<span className="visually-hidden"> in: {a.questions[0]}</span></Link></p>
    </section>
  );
}
