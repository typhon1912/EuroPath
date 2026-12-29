import type { Metadata } from "next";
import Link from "next/link";
import { Out } from "@/components/AnswerView";
import { DESTINATIONS } from "@/lib/places";

export const metadata: Metadata = { title: "Not covered yet" };

export default async function Page({ searchParams }: { searchParams: Promise<{ to?: string | string[] }> }) {
  const { to } = await searchParams;
  const eu = to === "eu-citizen";
  const country = DESTINATIONS.find((d) => d.id === to && d.note)?.label;
  return (
    <div className="page prose">
      {eu ? (
        <>
          <h1>We don’t cover EU citizens yet</h1>
          <p className="lead">Other rules apply if you hold a passport from the EU, Iceland, Liechtenstein, Norway or Switzerland. EuroPath starts with students from other countries.</p>
          <p><Out href="https://europa.eu/youreurope/citizens/residence/index_en.htm">Your Europe: living in another EU country</Out></p>
        </>
      ) : (
        <>
          <h1>We don’t cover {country || (to === "other-de" ? "other German cities" : "this place")} yet</h1>
          <p className="lead">EuroPath starts with Germany, in Hamburg and Munich. We would rather give no answer than a wrong one.</p>
          {to === "other-de"
            ? <p>Many rules are the same in all of Germany. You can read them in the <Link href="/guides/germany">Germany guide</Link>, then ask your university about local offices.</p>
            : <p><Out href="https://education.ec.europa.eu/study-in-europe">Study in Europe: the European Commission’s pages on each country</Out></p>}
        </>
      )}
      <p><Link href="/">Choose another route</Link></p>
    </div>
  );
}
