"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./icons";

const ITEMS = [
  { href: "/ask", label: "Ask" },
  { href: "/path", label: "My path" },
  { href: "/guides", label: "Guides" },
  { href: "/sources", label: "Sources" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className="header"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <Link className="logo" href="/" aria-label="EuroPath, start page">
        <Mark />
        EuroPath
      </Link>
      <button ref={button} className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="menu" aria-label="Main" data-open={open}>
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} aria-current={pathname === i.href ? "page" : pathname.startsWith(`${i.href}/`) ? "true" : undefined}>
            {i.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
