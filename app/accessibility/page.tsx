import type { Metadata } from "next";

export const metadata: Metadata = { title: "Accessibility" };

export default function Page() {
  return (
    <div className="page prose">
      <h1>Accessibility</h1>
      <p className="review-note">Placeholder. The demo has not had an independent accessibility review yet.</p>
      <h2>What we aim for</h2>
      <p>EuroPath is being built towards the international standard WCAG 2.2, level AA. You should be able to do everything with a keyboard, a screen reader or a phone.</p>
      <h2>Still to be added</h2>
      <ul>
        <li>The result of an independent review, with known problems</li>
        <li>A contact for accessibility problems</li>
      </ul>
    </div>
  );
}
