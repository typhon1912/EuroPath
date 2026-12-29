"use client";
import Link from "next/link";
import { useMemo } from "react";
import { addDays, formatDay, isDay, relativeTiming, today } from "@/lib/dates";
import { toCalendar } from "@/lib/ics";
import { PLACE_LABEL, STAGES } from "@/lib/labels";
import { countryName } from "@/lib/places";
import { usePlan, useRoute, type Plan } from "@/lib/store";
import type { Source, Stage, Step } from "@/lib/types";

interface Row {
  id: string;
  stage: Stage;
  title: string;
  text: string;
  sourceIds: string[];
  date: string | null;
  when: string | null;
  fromChat: boolean;
}

const DATES: { key: keyof Plan["dates"]; label: string }[] = [
  { key: "arrival", label: "I arrive on" },
  { key: "start", label: "My studies start on" },
  { key: "graduation", label: "I expect to graduate on" },
];

export function PathClient({ steps, sources }: { steps: Step[]; sources: Pick<Source, "id" | "title" | "publisher" | "url">[] }) {
  const route = useRoute();
  const plan = usePlan();
  const city = route.value?.city;
  const { dates, done, saved } = plan.value;

  const rows = useMemo<Row[]>(() => {
    if (!city) return [];
    const planned = steps
      .filter((s) => s.places.includes(city))
      .map((s, order) => {
        const day = s.timing && dates[s.timing.anchor];
        return {
          order,
          id: s.id, stage: s.stage, title: s.title, text: s.text, sourceIds: s.sourceIds, fromChat: false,
          date: s.timing && isDay(day) ? addDays(day, s.timing.offsetDays) : null,
          when: s.timing ? relativeTiming(s.timing.anchor, s.timing.offsetDays) : null,
          sort: s.timing ? s.timing.offsetDays : Infinity,
        };
      })
      .sort((a, b) => (a.date && b.date ? a.date.localeCompare(b.date) : a.sort - b.sort || a.order - b.order));
    const kept = saved.filter((s) => s.city === city).map((s) => ({ ...s, date: null, when: null, fromChat: true }));
    return [...planned, ...kept];
  }, [steps, saved, dates, city]);

  if (!route.ready || !plan.ready) return <div className="page" aria-busy="true"><h1>My path</h1></div>;
  if (!route.value || !city) {
    return (
      <div className="page">
        <h1>My path</h1>
        <p className="lead">Your path lists the steps for your route, with dates. Choose where you’re from and where you’re going to see it.</p>
        <p><Link className="button" href="/">Choose my route</Link></p>
      </div>
    );
  }

  const now = today();
  const byId = new Map(sources.map((s) => [s.id, s]));
  const calendar = rows.filter((r) => r.date && !done.includes(r.id));

  function download() {
    const file = toCalendar(calendar.map((r) => ({
      id: r.id,
      date: r.date!,
      title: r.title,
      text: [r.text, ...r.sourceIds.map((id) => byId.get(id)?.url).filter(Boolean), "EuroPath demo. Not legally reviewed. Check the date with the responsible office."].join("\n"),
    })));
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-europath.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="page path-page">
      <h1>{countryName(route.value.from)} to {PLACE_LABEL[city]}</h1>
      <p className="lead">Your steps, in order. Add your dates to see when each one is due. The dates are a planning help. The office’s own deadline always counts.</p>

      <form className="dates no-print" onSubmit={(e) => e.preventDefault()}>
        {DATES.map((d) => (
          <label key={d.key}>
            {d.label}
            <input type="date" value={dates[d.key]} onChange={(e) => { const v = e.target.value; plan.set((p) => ({ ...p, dates: { ...p.dates, [d.key]: v } })); }} />
          </label>
        ))}
      </form>
      <div className="path-tools no-print">
        <button className="button" onClick={() => window.print()}>Print</button>
        <button className="button secondary" onClick={download} disabled={calendar.length === 0} aria-describedby="calendar-help">Add dates to my calendar</button>
        <p id="calendar-help" className="small">
          {calendar.length ? `Downloads a calendar file with ${calendar.length} open step${calendar.length === 1 ? "" : "s"}.` : "Enter a date first, then you can export the steps to your calendar."}
        </p>
      </div>

      <ol className="line">
        {STAGES.map((stage) => {
          const here = rows.filter((r) => r.stage === stage.id);
          return (
            <li key={stage.id} className="line-stage">
              <i className="stop" aria-hidden="true" />
              <h2>{stage.label}</h2>
              {here.length === 0 ? (
                <p className="small">No steps here yet. <Link href="/ask" className="no-print">Ask a question</Link></p>
              ) : (
                <ul className="steps">
                  {here.map((r) => {
                    const checked = done.includes(r.id);
                    const key = r.fromChat ? `chat-${r.id}` : r.id;
                    return (
                      <li key={key} data-done={checked || undefined}>
                        <input id={key} type="checkbox" checked={checked} onChange={() => plan.set((p) => ({ ...p, done: checked ? p.done.filter((d) => d !== r.id) : [...p.done, r.id] }))} />
                        <div>
                          <label htmlFor={key}>{r.title}</label>
                          {(r.date || r.when) && (
                            <p className="when">
                              {r.date ? <><strong>{formatDay(r.date)}</strong> <span className="small">{r.when}</span></> : r.when}
                              {r.date && r.date < now && !checked && <span className="late">This date has passed. Do this as soon as you can.</span>}
                            </p>
                          )}
                          <p>{r.text}</p>
                          <p className="small step-sources">
                            {r.sourceIds.map((id) => byId.get(id)).filter((s) => !!s).map((s) => <Link key={s.id} href={`/sources#${s.id}`}>{s.publisher}: {s.title}</Link>)}
                            {r.fromChat && <button className="link no-print" onClick={() => plan.set((p) => ({ ...p, saved: p.saved.filter((x) => !(x.id === r.id && x.city === city)) }))}>Remove from my path<span className="visually-hidden">: {r.title}</span></button>}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <p className="small">Your path is saved only in this browser. EuroPath does not receive it. <Link href="/privacy" className="no-print">Delete it on the privacy page</Link></p>
    </div>
  );
}
