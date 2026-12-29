import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportForm } from "@/components/ReportForm";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Report a mistake" };

export default function Page() {
  const questions = Object.fromEntries(getContent().answers.map((a) => [a.id, a.questions[0]]));
  return (
    <div className="page prose">
      <h1>Report a mistake</h1>
      <p className="lead">Tell us what looks wrong. In this demo the report is not sent: you get a text to copy.</p>
      <Suspense><ReportForm questions={questions} /></Suspense>
    </div>
  );
}
