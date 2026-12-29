import { addDays } from "./dates";

export interface CalendarItem {
  id: string;
  date: string;
  title: string;
  text: string;
}

const escape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Calendar lines may hold at most 75 bytes; longer ones continue after a line break and a space. */
function fold(line: string) {
  const bytes = new TextEncoder();
  const out: string[] = [];
  let part = "";
  for (const char of line) {
    if (bytes.encode(part + char).length > (out.length ? 74 : 75)) {
      out.push(part);
      part = "";
    }
    part += char;
  }
  out.push(part);
  return out.join("\r\n ");
}

export function toCalendar(items: CalendarItem[], now = new Date()) {
  const compact = (d: string) => d.replace(/-/g, "");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EuroPath//Demo//EN",
    ...items.flatMap((i) => [
      "BEGIN:VEVENT",
      `UID:${i.id}@europath.demo`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(i.date)}`,
      `DTEND;VALUE=DATE:${compact(addDays(i.date, 1))}`,
      `SUMMARY:${escape(i.title)}`,
      `DESCRIPTION:${escape(i.text)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
