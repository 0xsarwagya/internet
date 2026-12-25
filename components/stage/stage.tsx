"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useIsInView } from "@/components/desk/use-wandering-attention";

const BEAT_MS = 2800;
const CALM_QUERY = "(prefers-reduced-motion: reduce)";

export type Beat = { title: string; detail: string };

type Playback = "automatic" | "playing" | "paused";

function subscribeToCalm(onChange: () => void) {
  const query = matchMedia(CALM_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const isCalmPreferred = () => matchMedia(CALM_QUERY).matches;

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
  const [playback, setPlayback] = useState<Playback>("automatic");
  const isCalm = useSyncExternalStore(subscribeToCalm, isCalmPreferred, () => false);
  const isPlaying = playback === "automatic" ? !isCalm : playback === "playing";
  const isInView = useIsInView(stage);

  useEffect(() => {
    if (!isInView || !isPlaying) return;
    const timer = setInterval(() => setCurrent((beat) => (beat + 1) % beats.length), BEAT_MS);
    return () => clearInterval(timer);
  }, [isInView, isPlaying, beats.length]);

  const holdAt = (beat: number) => {
    setPlayback("paused");
    setCurrent(beat);
  };

  return (
    <section ref={stage} className="stage" data-playing={isPlaying || undefined} aria-labelledby="stage-heading">
      <header className="stage__bar">
        <h2 id="stage-heading">{heading}</h2>
        <button type="button" className="stage__pause" onClick={() => setPlayback(isPlaying ? "paused" : "playing")}>
          {isPlaying ? "Pause" : "Play"}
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

const GLIMPSE_BEAT_MS = 1100;
/** Low enough that a tall scene on a sideways phone still plays. */
const GLIMPSE_VISIBLE_SHARE = 0.3;

/** The same story without controls: it plays once when it is first seen, then rests on its last beat. */
export function Glimpse({ lastBeat, children }: { lastBeat: number; children: React.ReactNode }) {
  const glimpse = useRef<HTMLDivElement>(null);
  const hasPlayed = useRef(false);
  const [current, setCurrent] = useState(lastBeat);
  const isInView = useIsInView(glimpse, GLIMPSE_VISIBLE_SHARE);

  useEffect(() => {
    if (!isInView || hasPlayed.current || isCalmPreferred()) return;
    hasPlayed.current = true;
    const timers = Array.from({ length: lastBeat + 1 }, (_, beat) =>
      setTimeout(() => setCurrent(beat), beat * GLIMPSE_BEAT_MS),
    );
    return () => {
      timers.forEach(clearTimeout);
      setCurrent(lastBeat);
    };
  }, [isInView, lastBeat]);

  return (
    <div ref={glimpse} className="stage__scene glimpse" aria-hidden>
      <BeatContext value={current}>{children}</BeatContext>
    </div>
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
