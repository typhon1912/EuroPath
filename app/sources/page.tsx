import type { Metadata } from "next";
import { SourceList } from "@/components/SourceList";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Sources" };

export default function Page() {
  const sources = [...getContent().sources].sort((a, b) => a.publisher.localeCompare(b.publisher) || a.title.localeCompare(b.title));
  return (
    <div className="page">
      <h1>Sources</h1>
      <p className="lead">Every page and law behind the answers in this demo, with the date we last opened it.</p>
      <SourceList sources={sources} />
    </div>
  );
}
