import { useEffect, useState, type RefObject } from "react";

const ATTENTION_SPAN_MS = 3200;
const NOTHING = -1;
const CALM_QUERY = "(prefers-reduced-motion: reduce)";

function useIsInView(target: RefObject<HTMLElement | null>): boolean {
  const [isInView, setIsInView] = useState(false);
  useEffect(() => {
    if (!target.current) return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry?.isIntersecting ?? false), {
      threshold: 0.3,
    });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [target]);
  return isInView;
}

function isWithinViewportWidth(element: Element | undefined): boolean {
  if (!element) return false;
  const { left, right } = element.getBoundingClientRect();
  return left >= 0 && right <= window.innerWidth;
}

/** On a phone most of the desk is off to the side, so attention skips what cannot be seen. */
function findNextVisibleIndex(items: HTMLCollection, currentIndex: number): number {
  for (let step = 1; step <= items.length; step += 1) {
    const candidate = (currentIndex + step) % items.length;
    if (isWithinViewportWidth(items[candidate])) return candidate;
  }
  return currentIndex;
}

/** Moves from one thing to the next while the desk is on screen and nobody is holding it. */
export function useWanderingAttention(desk: RefObject<HTMLElement | null>, isHeld: boolean) {
  const [activeIndex, setActiveIndex] = useState(NOTHING);
  const isInView = useIsInView(desk);

  useEffect(() => {
    if (!isInView || isHeld || matchMedia(CALM_QUERY).matches) return;
    const advance = () => {
      const items = desk.current?.children;
      if (items) setActiveIndex((index) => findNextVisibleIndex(items, index));
    };
    const timer = setInterval(advance, ATTENTION_SPAN_MS);
    return () => clearInterval(timer);
  }, [desk, isInView, isHeld]);

  return { activeIndex, setActiveIndex };
}
