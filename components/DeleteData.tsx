"use client";
import { useState } from "react";
import { clearEverything } from "@/lib/store";

export function DeleteData() {
  const [gone, setGone] = useState(false);
  return (
    <>
      <button className="button secondary" onClick={() => { clearEverything(); setGone(true); }}>Delete my route, path and chat</button>
      <p role="status">{gone && "Deleted from this browser."}</p>
    </>
  );
}
