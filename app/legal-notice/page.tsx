import type { Metadata } from "next";

export const metadata: Metadata = { title: "Legal notice" };

export default function Page() {
  return (
    <div className="page prose">
      <h1>Legal notice</h1>
      <p className="review-note">Placeholder. This page is not a valid legal notice yet.</p>
      <p>Before launch, this page (in German: Impressum) will name:</p>
      <ul>
        <li>the person or organisation responsible for EuroPath</li>
        <li>a postal address and a way to reach us quickly</li>
        <li>any further details a lawyer says are required</li>
      </ul>
      <p>EuroPath is an independent service. It is not an EU or government website.</p>
    </div>
  );
}
