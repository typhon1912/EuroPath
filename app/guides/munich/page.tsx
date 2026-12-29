import type { Metadata } from "next";
import Link from "next/link";
import { Guide } from "@/components/Guide";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Munich guide" };

export default function Page() {
  const { answers, sources, tips } = getContent();
  return (
    <Guide
      title="Studying in Munich"
      intro={<>This guide covers what is specific to Munich. The rules for the whole country are in the <Link href="/guides/germany">Germany guide</Link>.</>}
      answers={answers.filter((a) => a.places.length === 1 && a.places[0] === "munich")}
      sources={sources}
      tips={tips.filter((t) => t.place === "munich")}
      place="Munich"
      elsewhere={<>Nothing specific to Munich here. <Link href="/guides/germany">See the Germany guide</Link></>}
    />
  );
}
