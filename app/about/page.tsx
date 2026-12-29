import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <div className="page prose">
      <h1>About EuroPath</h1>
      <p className="lead">EuroPath helps students from outside the EU move to Germany, settle in and stay. It starts with Hamburg and Munich.</p>
      <h2>What this demo is</h2>
      <p>You are looking at an early version made to show the idea. The chat does not use a live AI model. It matches your question to answers that were prepared in advance. If none fits, it says so and names an office to ask.</p>
      <h2>How answers are checked</h2>
      <p>Each prepared answer links to the official pages or laws it is based on, with the date we last opened them. <strong>No legal expert has reviewed the answers yet.</strong> That has to happen before students rely on EuroPath.</p>
      <p>“Official” always describes a source, never EuroPath itself. You can see every one on the <Link href="/sources">Sources page</Link>.</p>
      <h2>What it doesn’t do</h2>
      <ul>
        <li>It does not decide whether you qualify for a visa, a permit or an insurance.</li>
        <li>It does not submit anything to an office for you.</li>
        <li>It does not cover EU citizens or other cities and countries yet.</li>
      </ul>
      <h2>Who runs it</h2>
      <p>EuroPath is a project by a team of four. It is independent and not part of the EU or any government. The legally responsible person or organisation, the contact address and who pays for the service will be named here before launch.</p>
      <p>Found something wrong? <Link href="/report">Report a mistake</Link></p>
    </div>
  );
}
