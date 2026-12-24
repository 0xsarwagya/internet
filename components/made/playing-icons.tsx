"use client";

import { useRef, useState } from "react";

import { useIsInView } from "@/components/desk/use-wandering-attention";

/** The icons only move while they can be seen, and stop on request. */
export function PlayingIcons({ children }: { children: React.ReactNode }) {
  const icons = useRef<HTMLDivElement>(null);
  const isInView = useIsInView(icons);
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div ref={icons} className="playing-icons" data-playing={(isInView && !isPaused) || undefined}>
      {children}
      <button type="button" className="footer-link playing-icons__pause" onClick={() => setIsPaused(!isPaused)}>
        {isPaused ? "Wake the icons" : "Calm the icons"}
      </button>
    </div>
  );
}
