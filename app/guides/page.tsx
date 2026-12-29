import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Guides" };

const GUIDES = [
  { href: "/guides/germany", name: "Germany", text: "Rules that are the same in both cities: visa, proof of funds, health insurance and work." },
  { href: "/guides/hamburg", name: "Hamburg", text: "Where and how things are done in Hamburg, plus local experience." },
  { href: "/guides/munich", name: "Munich", text: "Where and how things are done in Munich, plus local experience." },
];

export default function Page() {
  return (
    <div className="page">
      <h1>Guides</h1>
      <p className="lead">Read the rules in the order you will need them, from choosing a course to staying after graduation.</p>
      <ul className="guide-list">
        {GUIDES.map((g) => <li key={g.href}><i className="stop" aria-hidden="true" /><h2><Link href={g.href}>{g.name}</Link></h2><p>{g.text}</p></li>)}
      </ul>
    </div>
  );
}
