"use client";

import { useRef, useState } from "react";

import { SiteLink } from "@/components/ui/site-link";

import { useWanderingAttention } from "./use-wandering-attention";

export type DeskItem = {
  id: string;
  href: string;
  label: string;
  /** Where the thread touches it, on the 1024 by 440 desk. */
  anchor: { x: number; y: number };
  object: React.ReactNode;
};

const THREAD_SLACK = 70;

function threadBetween(from: DeskItem, to: DeskItem): string {
  const middleX = (from.anchor.x + to.anchor.x) / 2;
  const sagY = Math.max(from.anchor.y, to.anchor.y) + THREAD_SLACK;
  return `M${from.anchor.x} ${from.anchor.y}Q${middleX} ${sagY} ${to.anchor.x} ${to.anchor.y}`;
}

function Thread({ items, activeIndex }: { items: readonly DeskItem[]; activeIndex: number }) {
  return (
    <svg className="desk__thread" viewBox="0 0 1024 440" aria-hidden>
      {items.map((item, index) => {
        const previous = items.at(index - 1) ?? item;
        return (
          <path
            key={item.id}
            d={threadBetween(previous, item)}
            pathLength={1}
            data-active={index === activeIndex || undefined}
          />
        );
      })}
    </svg>
  );
}

export function Desk({ items }: { items: readonly DeskItem[] }) {
  const desk = useRef<HTMLUListElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isTouched, setIsTouched] = useState(false);
  const { activeIndex, setActiveIndex } = useWanderingAttention(desk, isPaused || isTouched);
  const hold = (index: number) => {
    setIsTouched(true);
    setActiveIndex(index);
  };
  const release = () => setIsTouched(false);

  return (
    <section className="desk" data-held={isPaused || undefined} aria-label="Things on my desk">
      <div className="desk__surface">
        <Thread items={items} activeIndex={activeIndex} />
        <ul ref={desk} className="desk__items">
          {items.map(({ id, href, label, object }, index) => (
            <li key={id} className={`desk__item desk__item--${id}`} data-active={index === activeIndex || undefined}>
              <SiteLink
                href={href}
                aria-label={label}
                onPointerEnter={() => hold(index)}
                onPointerLeave={release}
                onFocus={() => hold(index)}
                onBlur={release}
              >
                {object}
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
      <p className="desk__caption">
        <SiteLink href="/experiments/nonlinear" className="footer-link">
          It all connects, eventually
        </SiteLink>
        <button type="button" className="footer-link desk__pause" onClick={() => setIsPaused(!isPaused)}>
          {isPaused ? "Let it wander" : "Hold still"}
        </button>
      </p>
    </section>
  );
}
