"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import { useIsInView } from "@/components/desk/use-wandering-attention";

const BEAT_MS = 2800;
const CALM_QUERY = "(prefers-reduced-motion: reduce)";

export type Beat = { title: string; detail: string };

const BeatContext = createContext(0);

/** Plays a short story in steps. It rests on the last one, which is also all a page without scripts shows. */
export function Stage({
  heading,
  beats,
  children,
}: {
  heading: string;
  beats: readonly Beat[];
  children: React.ReactNode;
}) {
  const stage = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(beats.length - 1);
  const [isPaused, setIsPaused] = useState(false);
  const isInView = useIsInView(stage);

  useEffect(() => {
    if (!isInView || isPaused || matchMedia(CALM_QUERY).matches) return;
    const timer = setInterval(() => setCurrent((beat) => (beat + 1) % beats.length), BEAT_MS);
    return () => clearInterval(timer);
  }, [isInView, isPaused, beats.length]);

  const holdAt = (beat: number) => {
    setIsPaused(true);
    setCurrent(beat);
  };

  return (
    <section ref={stage} className="stage" aria-labelledby="stage-heading">
      <header className="stage__bar">
        <h2 id="stage-heading">{heading}</h2>
        <button type="button" className="stage__pause" onClick={() => setIsPaused(!isPaused)}>
          {isPaused ? "Play" : "Pause"}
        </button>
      </header>
      <div className="stage__scene" aria-hidden>
        <BeatContext value={current}>{children}</BeatContext>
      </div>
      <ol className="stage__beats">
        {beats.map(({ title, detail }, beat) => (
          <li key={title}>
            <button type="button" aria-current={beat === current ? "step" : undefined} onClick={() => holdAt(beat)}>
              <strong>{title}</strong>
              <span>{detail}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

type ShowProps = {
  /** The first beat it is there for. */
  from?: number;
  /** The first beat it is gone again. */
  until?: number;
  className?: string;
  children?: React.ReactNode;
};

/** Holds its place always, and is seen from one beat until another. */
export function Show({ from = 0, until = Infinity, className = "", children }: ShowProps) {
  const beat = useContext(BeatContext);
  return (
    <div className={`show ${className}`} data-on={(beat >= from && beat < until) || undefined}>
      {children}
    </div>
  );
}

/** Stands out for its own beats and steps back for the others. */
export function Focus({ from = 0, until = Infinity, className = "", children }: ShowProps) {
  const beat = useContext(BeatContext);
  return (
    <div className={`focus ${className}`} data-on={(beat >= from && beat < until) || undefined}>
      {children}
    </div>
  );
}
