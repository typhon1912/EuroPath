import type { Metadata } from "next";
import { PathClient } from "@/components/PathClient";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "My path" };

export default function Page() {
  const { steps, sources } = getContent();
  return <PathClient steps={steps} sources={sources.map(({ id, title, publisher, url }) => ({ id, title, publisher, url }))} />;
}
