import type { Metadata } from "next";
import { AskClient } from "@/components/AskClient";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Ask" };

export default function Page() {
  const { sources, answers } = getContent();
  return <AskClient content={{ sources, answers }} />;
}
