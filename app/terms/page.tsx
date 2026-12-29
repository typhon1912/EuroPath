import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function Page() {
  return (
    <div className="page prose">
      <h1>Terms</h1>
      <p className="review-note">Placeholder. The terms of use have to be written and checked by a lawyer before launch.</p>
      <h2>What already applies to this demo</h2>
      <ul>
        <li>Use it to see how EuroPath could work. Do not base a real application on it.</li>
        <li>The answers are general information. They are not legal advice and do not decide your case.</li>
        <li>The responsible office always has the final word.</li>
      </ul>
    </div>
  );
}
