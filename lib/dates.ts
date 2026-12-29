/** All dates are plain calendar days (YYYY-MM-DD), handled in UTC so no time zone can shift them. */
const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const isDay = (s: string | null | undefined): s is string =>
  !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export const formatDay = (s: string) => (isDay(s) ? long.format(new Date(`${s}T00:00:00Z`)) : s);

export function addDays(s: string, days: number) {
  const d = new Date(`${s}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function today() {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const ANCHOR = {
  start: "your studies start",
  arrival: "you arrive",
  graduation: "you graduate",
} as const;

export function relativeTiming(anchor: keyof typeof ANCHOR, offset: number) {
  if (offset === 0) return `When ${ANCHOR[anchor]}`;
  const days = Math.abs(offset);
  const [n, unit] = days >= 60 ? [Math.round(days / 30), "month"] : days >= 14 && days % 7 === 0 ? [days / 7, "week"] : [days, "day"];
  return `${n} ${unit}${n === 1 ? "" : "s"} ${offset < 0 ? "before" : "after"} ${ANCHOR[anchor]}`;
}
