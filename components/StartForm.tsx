"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { STAGES } from "@/lib/labels";
import { CITIES, COUNTRIES, DESTINATIONS, isFreeMovement } from "@/lib/places";
import { NO_TURNS, useChat, useRoute } from "@/lib/store";
import type { Place } from "@/lib/types";
import { Combobox } from "./Combobox";

const useMeasure = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Draws the route from the first field, around the second and down to the first stage. */
function routePath(root: HTMLElement) {
  const box = root.getBoundingClientRect();
  const at = (selector: string) => {
    const r = root.querySelector(selector)!.getBoundingClientRect();
    return { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top, cx: r.left - box.left + r.width / 2, cy: r.top - box.top + r.height / 2 };
  };
  const from = at("[data-stop=from] .combo-field");
  const to = at("[data-stop=to] .combo-field");
  const cta = at(".start-action");
  const first = at(".stops li:first-child .stop");
  const last = at(".stops li:last-child .stop");

  if (getComputedStyle(root).getPropertyValue("--route").trim() === "down") {
    const x = first.cx;
    return `M${x} ${from.cy}V${last.cy}`;
  }
  const y1 = (from.bottom + to.top) / 2;
  const y2 = (cta.bottom + first.cy) / 2;
  const right = Math.min(box.width - 24, Math.max(to.right + 64, cta.right + 48, box.width * 0.86));
  const r = 60;
  const down = y1 - from.bottom;
  const start = Math.min(from.cx, right - r * 2 - 40);
  const x = first.cx;
  return [
    `M${start} ${from.bottom}`,
    `C${start} ${from.bottom + down * 0.8} ${start + 28} ${y1} ${start + 64} ${y1}`,
    `H${right - r * 1.6}`,
    `C${right - r * 0.4} ${y1} ${right} ${y1 + r * 0.3} ${right} ${y1 + r}`,
    `V${y2 - r}`,
    `C${right} ${y2 - r * 0.3} ${right - r * 0.4} ${y2} ${right - r * 1.6} ${y2}`,
    `H${x + 56}`,
    `C${x + 18} ${y2} ${x} ${y2 + 16} ${x} ${first.cy}`,
    `H${box.width + 2000}`,
  ].join("");
}

export function StartForm() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const route = useRoute();
  const chat = useChat();
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [livesIn, setLivesIn] = useState<string | null>(null);
  const [elsewhere, setElsewhere] = useState(false);
  const [tried, setTried] = useState(false);
  const [path, setPath] = useState("");

  const saved = route.value;
  useEffect(() => {
    if (!saved) return;
    setFrom(saved.from);
    setTo("DE");
    setCity(saved.city);
    setLivesIn(saved.livesIn);
    setElsewhere(!!saved.livesIn);
  }, [saved]);

  useMeasure(() => {
    const el = root.current!;
    const draw = () => setPath(routePath(el));
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    el.querySelectorAll(".combo-field, .start-action").forEach((n) => watch.observe(n));
    document.fonts?.ready.then(draw);
    return () => watch.disconnect();
  }, []);

  const missingFrom = tried && !from;
  const missingTo = tried && !to;
  const missingCity = tried && to === "DE" && !city;
  const uncovered = DESTINATIONS.find((d) => d.id === to && d.note)?.label;

  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!from || !to) {
      document.getElementById(from ? "to" : "from")?.focus();
      return;
    }
    if (to !== "DE") return router.push(`/not-covered?to=${to}`);
    if (!city) {
      document.getElementById(`city-${CITIES[0].id}`)?.focus();
      return;
    }
    if (city === "other-de") return router.push("/not-covered?to=other-de");
    if (isFreeMovement(from)) return router.push("/not-covered?to=eu-citizen");
    const next = { from, city: city as Place, livesIn: elsewhere ? livesIn : null, stage: null };
    const same = saved && saved.from === from && saved.city === city && saved.livesIn === next.livesIn;
    if (!same) {
      chat.set(NO_TURNS);
      route.set(next);
    }
    router.push("/ask");
  }

  return (
    <div className="start" ref={root}>
      <svg className="route-line" aria-hidden="true" focusable="false">
        {path && <path d={path} pathLength={1} />}
      </svg>
      <h1 className="visually-hidden">Find your path to studying in Hamburg or Munich</h1>
      <form onSubmit={submit} noValidate>
        <div className="sentence">
          <div className="sentence-row" data-stop="from">
            <i className="stop start-stop" aria-hidden="true" />
            <label id="from-label" htmlFor="from">I’m from</label>{" "}
            <Combobox id="from" options={COUNTRIES} value={from} onChange={setFrom} placeholder="country" labelledBy="from-label" describedBy={missingFrom ? "from-error" : "from-help"} invalid={missingFrom} />
          </div>
          <div className="sentence-row" data-stop="to">
            <i className="stop start-stop" aria-hidden="true" />
            <label id="to-label" htmlFor="to">and I want to study in</label>{" "}
            <Combobox id="to" options={DESTINATIONS} value={to} onChange={setTo} placeholder="country" labelledBy="to-label" describedBy={missingTo ? "to-error" : uncovered ? "to-note" : undefined} invalid={missingTo} />
          </div>
        </div>
        {to === "DE" && (
          <fieldset className="cities" aria-describedby={missingCity ? "city-error" : undefined} data-invalid={missingCity || undefined}>
            <legend>Which city?</legend>
            {CITIES.map((c) => (
              <label key={c.id} className="city">
                <input type="radio" name="city" id={`city-${c.id}`} value={c.id} checked={city === c.id} onChange={() => setCity(c.id)} />
                <span>{c.label}{c.note && <small>{c.note}</small>}</span>
              </label>
            ))}
          </fieldset>
        )}
        <div role="status">
          {uncovered && <p id="to-note" className="cities-note">We don’t cover {uncovered} yet. For now, EuroPath only has checked answers for Germany.</p>}
        </div>
        <div className="start-action">
          <button className="button" type="submit">Start my path</button>
          <div className="start-help">
            <div role="alert">
              {missingFrom && <p id="from-error" className="field-error">Choose the country of your passport.</p>}
              {missingTo && <p id="to-error" className="field-error">Choose the country where you want to study.</p>}
              {missingCity && <p id="city-error" className="field-error">Choose a city.</p>}
            </div>
            <p>Ask a question and see the official source behind each answer. Free, no account.</p>
            <p id="from-help" className="small">
              “From” means your passport.{" "}
              {!elsewhere && <button type="button" className="link" onClick={() => setElsewhere(true)}>I live in a different country</button>}
            </p>
            {elsewhere && (
              <div className="lives-in">
                <label id="lives-label" htmlFor="lives">I live in</label>
                <Combobox id="lives" size="small" options={COUNTRIES} value={livesIn} onChange={setLivesIn} placeholder="country" labelledBy="lives-label" />
                <button type="button" className="link" onClick={() => { setElsewhere(false); setLivesIn(null); }}>Remove</button>
              </div>
            )}
          </div>
        </div>
      </form>
      <h2 className="visually-hidden">The five stages</h2>
      <ol className="stops">
        {STAGES.map((s) => (
          <li key={s.id}>
            <i className="stop" aria-hidden="true" />
            <Link href={`/guides/germany#${s.id}`}>{s.label}</Link>
            <span>{s.hint}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
