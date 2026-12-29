"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ask } from "@/assistant";
import { formatDay, today } from "@/lib/dates";
import { PLACE_LABEL, STAGES, stageLabel } from "@/lib/labels";
import { countryName } from "@/lib/places";
import { NO_TURNS, useChat, usePlan, useRoute, type Route, type Turn } from "@/lib/store";
import type { CheckedSource, Content, Stage, Topic } from "@/lib/types";
import { documentDate, Out, periodNote, SourceBody, StatusLabel } from "./AnswerView";
import { Close } from "./icons";

/** Only these replies say something about our sources. A greeting or a refusal to judge a case carries no label. */
const LABELLED = new Set<string>(["matched", "no-match", "no-source"]);

const MAIN_TOPIC: Record<Stage, Topic> = { choose: "visa", visa: "visa", arrive: "registration", study: "work", stay: "work" };

export function AskClient({ content }: { content: Content }) {
  const route = useRoute();
  if (!route.ready) return <div className="ask-wait" aria-busy="true" />;
  if (!route.value) {
    return (
      <div className="page">
        <h1>Tell us your route first</h1>
        <p className="lead">The rules depend on your passport and your city, so the chat needs both before you ask.</p>
        <p><Link className="button" href="/">Choose where you’re from and going</Link></p>
      </div>
    );
  }
  return <Chat content={content} route={route.value} setStage={(stage) => route.set({ ...route.value!, stage })} />;
}

function Chat({ content, route, setStage }: { content: Content; route: Route; setStage: (s: Stage) => void }) {
  const chat = useChat();
  const plan = usePlan();
  const turns = chat.value;
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<{ turn: number; index: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const sheet = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const scrollTo = useRef<number | null>(null);
  const place = PLACE_LABEL[route.city];
  const routeName = `${countryName(route.from)} to ${place}`;

  const lastWithSource = [...turns].reverse().find((t) => t.result.sources.length > 0);
  const shownTurn = turns.find((t) => t.id === picked?.turn) ?? lastWithSource;
  const shownIndex = shownTurn && shownTurn.id === picked?.turn ? picked.index : 0;
  const shown = shownTurn?.result.sources[shownIndex];

  const starters = useMemo(() => {
    const stage = route.stage;
    if (!stage) return [];
    const fits = content.answers.filter((a) => a.places.includes(route.city) && a.status !== "none");
    const pool = fits.filter((a) => a.stages.includes(stage)).sort((a, b) => Number(b.stages[0] === stage) - Number(a.stages[0] === stage));
    // Two questions on the main topic of the stage, then one on something else.
    const main = pool.filter((a) => a.topic === MAIN_TOPIC[stage]);
    const other = pool.filter((a) => a.topic !== MAIN_TOPIC[stage]);
    return [...main.slice(0, 2), ...other, ...main.slice(2)].slice(0, 3).map((a) => a.questions[0]);
  }, [content, route.stage, route.city]);

  useEffect(() => {
    if (scrollTo.current === null) return;
    const el = document.getElementById(`turn-${scrollTo.current}`);
    scrollTo.current = null;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }, [turns]);

  function send(question: string) {
    const q = question.trim();
    if (!q) {
      input.current?.focus();
      return;
    }
    const result = ask({ question: q, place: route.city, stage: route.stage, nationality: route.from, content, today: today() });
    const id = (turns.at(-1)?.id ?? 0) + 1;
    scrollTo.current = id;
    setPicked(result.sources.length ? { turn: id, index: 0 } : null);
    chat.set([...turns, { id, question: q, result }]);
    setText("");
    const n = result.sources.length;
    setAnnounce(`${result.answer.short}${n ? ` ${n} source${n === 1 ? "" : "s"}.` : ""}`);
  }

  function openSource(turn: number, index: number) {
    setPicked({ turn, index });
    if (matchMedia("(max-width: 1099px)").matches) sheet.current?.showModal();
  }

  function save(t: Turn) {
    const a = t.result.answer;
    plan.set((p) =>
      p.saved.some((s) => s.id === a.id && s.city === route.city)
        ? p
        : {
            ...p,
            saved: [...p.saved, { id: a.id, city: route.city, stage: a.stages.includes(route.stage!) ? route.stage! : a.stages[0], title: a.questions[0], text: a.nextStep ?? a.short, sourceIds: t.result.sources.map((s) => s.id) }],
          },
    );
  }

  return (
    <div className="ask">
      <aside className="rail" aria-label="Your route"><div className="stay">
        <h2>{routeName}</h2>
        {route.livesIn && <p className="small">Living in {countryName(route.livesIn)}</p>}
        <Link href="/">Change</Link>
        <ol>
          {STAGES.map((s) => (
            <li key={s.id}>
              <button aria-pressed={route.stage === s.id} onClick={() => setStage(s.id)}>
                <i className="stop" aria-hidden="true" />
                <span>{s.label}{route.stage === s.id && <small>You are here</small>}</span>
              </button>
            </li>
          ))}
        </ol>
      </div></aside>

      <div className="talk">
        <div className="route-bar">
          <Link href="/" aria-label={`${routeName}. Change route`}>{routeName}</Link>
          {route.stage && (
            <label>
              <span className="visually-hidden">Stage</span>
              <select value={route.stage} onChange={(e) => setStage(e.target.value as Stage)}>
                {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          )}
        </div>
        <h1 className="visually-hidden">Ask about {routeName}</h1>
        <p className="disclosure">
          This demo shows prepared answers, not a live AI model. They have not been legally reviewed yet. They give information, not legal advice.
        </p>

        <section className="opening" aria-label="Start">
          {!route.stage ? (
            <>
              <p className="answer-short">Where are you now?</p>
              <div className="chips">
                {STAGES.map((s) => <button key={s.id} className="chip" onClick={() => setStage(s.id)}>{s.label}</button>)}
              </div>
              <p className="small">You can also skip this and type a question.</p>
            </>
          ) : turns.length === 0 ? (
            <>
              <p className="answer-short">What do you want to know?</p>
              {starters.length > 0 && <p className="small">Questions for the stage “{stageLabel(route.stage)}”:</p>}
              <div className="chips" data-stack>
                {starters.map((q) => <button key={q} className="chip" onClick={() => send(q)}>{q}</button>)}
              </div>
              <label className="start-date">
                When do your studies start? <span className="small">Optional. It puts dates on your path.</span>
                <input type="date" value={plan.value.dates.start} onChange={(e) => { const start = e.target.value; plan.set((p) => ({ ...p, dates: { ...p.dates, start } })); }} />
              </label>
            </>
          ) : null}
        </section>

        {turns.map((t) => (
          <TurnView
            key={t.id}
            turn={t}
            active={shownTurn?.id === t.id ? shownIndex : -1}
            onSource={(i) => openSource(t.id, i)}
            onAsk={send}
            onSave={() => save(t)}
            saved={plan.value.saved.some((s) => s.id === t.result.answer.id && s.city === route.city)}
          />
        ))}
        <p className="visually-hidden" role="status">{announce}</p>

        <form className="composer" onSubmit={(e: FormEvent) => { e.preventDefault(); send(text); }}>
          <label className="visually-hidden" htmlFor="question">Your question</label>
          <input ref={input} id="question" value={text} onChange={(e) => setText(e.target.value)} maxLength={400} autoComplete="off" enterKeyHint="send" placeholder="Ask a question" />
          <button className="button">Ask</button>
        </form>
        {turns.length > 0 && (
          <p className="chat-end">
            <button className="link" onClick={() => { chat.set(NO_TURNS); setPicked(null); setAnnounce("Conversation cleared."); input.current?.focus(); }}>Clear this conversation</button>
          </p>
        )}
      </div>

      <aside className="panel" aria-label="Source"><div className="stay">
        {shown && shownTurn ? (
          <SourcePanel sources={shownTurn.result.sources} index={shownIndex} onPick={(index) => setPicked({ turn: shownTurn.id, index })} heading="h2" />
        ) : (
          <>
            <h2>Sources</h2>
            <p>When an answer has a source, you can read it here: who published it, how old it is and when we last checked it.</p>
          </>
        )}
      </div></aside>

      <dialog ref={sheet} className="sheet" aria-label="Source" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="sheet-body">
          <button className="sheet-close" onClick={() => sheet.current?.close()} aria-label="Close source"><Close /></button>
          {shown && shownTurn && <SourcePanel sources={shownTurn.result.sources} index={shownIndex} onPick={(index) => setPicked({ turn: shownTurn.id, index })} heading="h2" />}
        </div>
      </dialog>
    </div>
  );
}

function SourcePanel({ sources, index, onPick, heading: H }: { sources: CheckedSource[]; index: number; onPick: (i: number) => void; heading: "h2" }) {
  return (
    <>
      <H>Source {index + 1}{sources.length > 1 && <span className="of"> of {sources.length}</span>}</H>
      {sources.length > 1 && (
        <div className="cites" role="group" aria-label="Sources of this answer">
          {sources.map((s, i) => <button key={s.id} className="cite" aria-pressed={i === index} aria-label={`Source ${i + 1}: ${s.publisher}`} onClick={() => onPick(i)}>{i + 1}</button>)}
        </div>
      )}
      <SourceBody source={sources[index]} />
    </>
  );
}

function TurnView({ turn, active, onSource, onAsk, onSave, saved }: { turn: Turn; active: number; onSource: (i: number) => void; onAsk: (q: string) => void; onSave: () => void; saved: boolean }) {
  const { answer: a, sources, reason, suggestions, notice, status } = turn.result;
  const matched = reason === "matched";
  const day = today();
const outdated = notice?.replace(/^Check before you rely on this: ./, (m) => m.slice(-1).toUpperCase()).replace(/\d{4}-\d{2}-\d{2}/g, formatDay);
  const ending = sources.flatMap((s, i) => (s.outdated ? [] : (periodNote(s, day)?.replace("This source", `Source ${i + 1}`) ?? [])));
  const notes = [a.warning, outdated, ...ending].filter((n): n is string => !!n);
  const number = (id: string) => sources.findIndex((s) => s.id === id);

  return (
    <article className="turn" id={`turn-${turn.id}`} aria-label={`Question: ${turn.question}`}>
      <h2 className="question"><span className="visually-hidden">You asked: </span>{turn.question}</h2>
      {LABELLED.has(reason) && <StatusLabel status={status} />}
      <p className="answer-short">{a.short}</p>
      {notes.length > 0 && (
        <div className="notice"><strong>Check this.</strong> {notes.map((n) => <p key={n}>{n}</p>)}</div>
      )}
      {a.details.length > 0 && (
        <ul className="details">
          {a.details.map((d) => (
            <li key={d.text}>
              {d.text}{" "}
              {d.sourceIds.map(number).filter((i) => i >= 0).map((i) => (
                <button key={i} className="cite" aria-pressed={active === i} aria-label={`Source ${i + 1}: ${sources[i].publisher}`} onClick={() => onSource(i)}>{i + 1}</button>
              ))}
            </li>
          ))}
        </ul>
      )}
      {a.conditions.length > 0 && (
        <>
          <h3>It depends on</h3>
          <ul className="plain">{a.conditions.map((c) => <li key={c}>{c}</li>)}</ul>
        </>
      )}
      {a.nextStep && <><h3>Next step</h3><p>{a.nextStep}</p></>}
      {a.followUp && <p>{a.followUp}</p>}
      {a.office && <p className="office">Who to ask: <Out href={a.office.url}>{a.office.name}</Out></p>}
      {sources.length > 0 && (
        <ul className="source-cards">
          {sources.map((s, i) => (
            <li key={s.id}>
              <strong>Source {i + 1}: {s.publisher}</strong>
              <span>{s.documentDate ? `Document from ${documentDate(s)}` : "Document date not stated"}</span>
              <span>Checked {formatDay(s.lastChecked)}</span>
              <button className="link" onClick={() => onSource(i)}>{s.quote ? "Read the exact words" : "Read the summary"}<span className="visually-hidden"> of source {i + 1}</span></button>
            </li>
          ))}
        </ul>
      )}
      {suggestions.length > 0 && (
        <div className="chips" data-stack role="group" aria-label={reason === "ambiguous" ? "Which of these do you mean?" : "Closest questions I can answer"}>
          {reason !== "ambiguous" && <h3>Closest questions I can answer</h3>}
          {suggestions.map((s) => <button key={s.id} className="chip" onClick={() => onAsk(s.question)}>{s.question}</button>)}
        </div>
      )}
      {matched && (
        <p className="answer-actions">
          {status !== "none" && (saved ? <Link href="/path">Added. See my path</Link> : <button className="link" onClick={onSave}>Add to my path</button>)}
          <Link href={`/report?about=${encodeURIComponent(a.id)}`}>Report a mistake</Link>
        </p>
      )}
    </article>
  );
}
