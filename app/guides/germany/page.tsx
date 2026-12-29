import type { Metadata } from "next";
import Link from "next/link";
import { Guide } from "@/components/Guide";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Germany guide" };

export default function Page() {
  const { answers, sources } = getContent();
  return (
    <Guide
      title="Studying in Germany"
      intro={<>These points apply in both cities. For local offices and deadlines, see <Link href="/guides/hamburg">Hamburg</Link> or <Link href="/guides/munich">Munich</Link>.</>}
      answers={answers.filter((a) => a.places.length === 2)}
      sources={sources}
      elsewhere="We have no checked answers for this stage yet."
    />
  );
}
