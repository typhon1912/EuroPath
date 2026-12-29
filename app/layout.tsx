import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/familjen-grotesk";
import "@fontsource-variable/hanken-grotesk";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "EuroPath: studying in Hamburg or Munich", template: "%s | EuroPath" },
  description: "Visa, insurance, registration and work rules for international students moving to Hamburg or Munich, with the official source behind each answer. Demo.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#1F3FB5" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <section className="independent" aria-label="About this service">EuroPath is an independent service. It is not an EU or government website.</section>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="footer">
          <p><strong>This is a demo.</strong> The answers were prepared in advance and have not been legally reviewed. They are information, not legal advice.</p>
          <nav aria-label="About and legal">
            <Link href="/about">About</Link>
            <Link href="/report">Report a mistake</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/legal-notice">Legal notice</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/accessibility">Accessibility</Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
