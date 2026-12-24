"use client";

import { useRef, useState } from "react";

import { useIsInView } from "@/components/desk/use-wandering-attention";

/** The icons only move while they can be seen, and stop on request. */
export function MadeGrid({ children }: { children: React.ReactNode }) {
  const grid = useRef<HTMLUListElement>(null);
  const isInView = useIsInView(grid);
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div>
      <ul ref={grid} className="made" data-playing={(isInView && !isPaused) || undefined}>
        {children}
      </ul>
      <button type="button" className="footer-link made__pause" onClick={() => setIsPaused(!isPaused)}>
        {isPaused ? "Wake the icons" : "Calm the icons"}
      </button>
    </div>
  );
}
