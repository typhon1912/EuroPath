import type { Metadata } from "next";
import { DeleteData } from "@/components/DeleteData";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return (
    <div className="page prose">
      <h1>Privacy</h1>
      <p className="review-note">Placeholder. The full privacy notice has to be written and checked by a lawyer before launch.</p>
      <h2>What happens in this demo</h2>
      <ul>
        <li>Your country, city, dates and saved steps stay in this browser. The demo does not send them anywhere.</li>
        <li>Your questions are matched inside your browser too. The conversation is gone when you close the tab.</li>
        <li>There are no accounts, no cookies, no advertising and no visitor tracking.</li>
        <li>If you open an official page from here, that page’s own privacy rules apply.</li>
      </ul>
      <h2>Delete what is saved</h2>
      <DeleteData />
      <h2>Still to be added</h2>
      <ul>
        <li>Who is responsible for your data, and how to contact them</li>
        <li>The legal basis, the storage periods and your rights</li>
        <li>The hosting company and any other company that handles data</li>
      </ul>
    </div>
  );
}
