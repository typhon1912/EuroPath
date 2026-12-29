"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { AskResult, Place, Stage } from "./types";

/** Everything the student enters stays in this browser. Nothing here is sent anywhere. */

export interface Route {
  from: string;
  livesIn: string | null;
  city: Place;
  stage: Stage | null;
}

export interface SavedStep {
  id: string;
  city: Place;
  stage: Stage;
  title: string;
  text: string;
  sourceIds: string[];
}

export interface Plan {
  dates: { start: string; arrival: string; graduation: string };
  done: string[];
  saved: SavedStep[];
}

export interface Turn {
  id: number;
  question: string;
  result: AskResult;
}

export const EMPTY_PLAN: Plan = { dates: { start: "", arrival: "", graduation: "" }, done: [], saved: [] };
export const NO_TURNS: Turn[] = [];

const CHANGED = "europath:changed";
/** Used when the browser blocks storage, so the page still works until it is closed. */
const memory = new Map<string, string>();
type Area = "local" | "session";

function read(area: Area, key: string): string | null {
  try {
    return (area === "local" ? localStorage : sessionStorage).getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(area: Area, key: string, value: string | null) {
  try {
    const store = area === "local" ? localStorage : sessionStorage;
    if (value === null) store.removeItem(key);
    else store.setItem(key, value);
  } catch {
    if (value === null) memory.delete(key);
    else memory.set(key, value);
  }
  window.dispatchEvent(new Event(CHANGED));
}

function parse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function useStored<T>(area: Area, key: string, fallback: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(area, key),
    () => undefined,
  );
  const value = useMemo(() => parse(raw ?? null, fallback), [raw, fallback]);
  const set = useCallback(
    (next: T | ((current: T) => T)) => {
      const current = parse(read(area, key), fallback);
      write(area, key, JSON.stringify(typeof next === "function" ? (next as (c: T) => T)(current) : next));
    },
    [area, key, fallback],
  );
  /** `ready` is false while the server's HTML is shown, before this browser's data is known. */
  return { value, set, ready: raw !== undefined };
}

export const useRoute = () => useStored<Route | null>("local", "europath.route", null);
export const usePlan = () => useStored<Plan>("local", "europath.plan", EMPTY_PLAN);
export const useChat = () => useStored<Turn[]>("session", "europath.chat", NO_TURNS);

export function clearEverything() {
  write("local", "europath.route", null);
  write("local", "europath.plan", null);
  write("session", "europath.chat", null);
}
