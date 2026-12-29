"use client";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

const KINDS = ["A fact or number is wrong", "It is out of date", "The source doesn’t say this", "It is hard to understand", "Something else"];

export function ReportForm({ questions }: { questions: Record<string, string> }) {
  const about = useSearchParams().get("about");
  const question = about ? questions[about] : undefined;
  const [report, setReport] = useState("");
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState("");
  const text = useRef<HTMLTextAreaElement>(null);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const what = String(data.get("what")).trim();
    setError(!what);
    if (!what) return text.current?.focus();
    setCopied("");
    setReport([question && `Answer: ${question} (${about})`, `Problem: ${data.get("kind")}`, `Details: ${what}`, data.get("link") && `Official page: ${data.get("link")}`].filter(Boolean).join("\n"));
  }

  return (
    <>
      <form className="report" onSubmit={submit} noValidate>
        {question && <p>About the answer to: <strong>{question}</strong></p>}
        <label>What kind of mistake is it?
          <select name="kind">{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
        </label>
        <label htmlFor="what">What is wrong?</label>
        <textarea ref={text} id="what" name="what" rows={5} aria-invalid={error || undefined} aria-describedby={error ? "what-error" : "what-help"} />
        {error && <p id="what-error" className="field-error" role="alert">Write what is wrong, so someone can check it.</p>}
        <p id="what-help" className="small">Leave out names, passport numbers and other personal details.</p>
        <label>Link to an official page that shows it <span className="small">Optional</span>
          <input name="link" type="url" placeholder="https://" />
        </label>
        <button className="button">Write my report</button>
      </form>
      <div role="status">
        {report && (
          <section className="report-result">
            <h2>Your report</h2>
            <p>This demo has no inbox yet, so <strong>nothing was sent</strong>. Copy the text and give it to someone on the team.</p>
            <pre>{report}</pre>
            <button className="button secondary" onClick={() => navigator.clipboard.writeText(report).then(() => setCopied("Copied."), () => setCopied("Copying didn’t work. Select the text and copy it yourself."))}>Copy report</button>
            <p>{copied}</p>
          </section>
        )}
      </div>
    </>
  );
}
