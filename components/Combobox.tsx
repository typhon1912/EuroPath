"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Option } from "@/lib/places";
import { Chevron } from "./icons";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

interface Props {
  id: string;
  options: Option[];
  value: string | null;
  onChange: (id: string | null) => void;
  placeholder: string;
  labelledBy: string;
  describedBy?: string;
  invalid?: boolean;
  size?: "large" | "small";
}

/** A searchable list that follows the ARIA combobox pattern: type to filter, arrows to move, Enter to choose. */
export function Combobox({ id, options, value, onChange, placeholder, labelledBy, describedBy, invalid, size = "large" }: Props) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const chosen = options.find((o) => o.id === value)?.label ?? "";
  const text = typed ?? chosen;

  const matches = useMemo(() => {
    const q = plain(typed ?? "").trim();
    if (!q) return options;
    const starts = options.filter((o) => plain(o.label).startsWith(q));
    return [...starts, ...options.filter((o) => !starts.includes(o) && plain(o.label).includes(q))];
  }, [options, typed]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show() {
    if (open) return;
    setActive(Math.max(0, matches.findIndex((o) => o.id === value)));
    setOpen(true);
  }
  function choose(option: Option) {
    onChange(option.id);
    setTyped(null);
    setOpen(false);
  }
  function leave() {
    setOpen(false);
    if (typed === null) return;
    const exact = options.find((o) => plain(o.label) === plain(typed).trim());
    if (exact) onChange(exact.id);
    else if (typed.trim() === "") onChange(null);
    setTyped(null);
  }

  return (
    <span className="combo" data-size={size} data-empty={!text} data-invalid={invalid || undefined}>
      <span className="combo-field" onClick={() => input.current?.focus()}>
        {/* The hidden copy of the text gives the field its width. */}
        <span className="combo-ghost" aria-hidden="true">{text || placeholder}</span>
        <input
          ref={input}
          id={id}
          type="text"
          size={1}
          role="combobox"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[active] ? `${listId}-${matches[active].id}` : undefined}
          placeholder={placeholder}
          value={text}
          onClick={show}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={leave}
          onChange={(e) => {
            setTyped(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) return show();
              const step = e.key === "ArrowDown" ? 1 : -1;
              setActive((a) => (matches.length ? (a + step + matches.length) % matches.length : 0));
            } else if (e.key === "Enter" && open) {
              e.preventDefault();
              if (matches[active]) choose(matches[active]);
            } else if (e.key === "Escape" && open) {
              e.preventDefault();
              e.stopPropagation();
              setOpen(false);
              setTyped(null);
            }
          }}
        />
        <Chevron />
      </span>
      <ul ref={list} id={listId} role="listbox" aria-labelledby={labelledBy} hidden={!open} className="combo-list">
        {matches.map((o, i) => (
          <li
            key={o.id}
            id={`${listId}-${o.id}`}
            role="option"
            aria-selected={o.id === value}
            data-active={i === active || undefined}
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => i !== active && setActive(i)}
            onClick={() => choose(o)}
          >
            {o.label}
            {o.note && <span className="combo-note">{o.note}</span>}
          </li>
        ))}
        {matches.length === 0 && (
          <li role="option" aria-selected={false} aria-disabled="true" className="combo-none">
            No match. Check the spelling.
          </li>
        )}
      </ul>
    </span>
  );
}
