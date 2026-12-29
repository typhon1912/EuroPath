import type { Metadata } from "next";
import Link from "next/link";
import { Guide } from "@/components/Guide";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Hamburg guide" };

export default function Page() {
  const { answers, sources, tips } = getContent();
  return (
    <Guide
      title="Studying in Hamburg"
      intro={<>This guide covers what is specific to Hamburg. The rules for the whole country are in the <Link href="/guides/germany">Germany guide</Link>.</>}
      answers={answers.filter((a) => a.places.length === 1 && a.places[0] === "hamburg")}
      sources={sources}
      tips={tips.filter((t) => t.place === "hamburg")}
      place="Hamburg"
      elsewhere={<>Nothing specific to Hamburg here. <Link href="/guides/germany">See the Germany guide</Link></>}
    />
  );
}
