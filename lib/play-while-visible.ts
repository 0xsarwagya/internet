const isMotionReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Playable = { setPlaying: (shouldPlay: boolean) => void };

/** Plays only while the element is on screen and motion is welcome. */
export function playWhileVisible(element: Element, playable: Playable) {
  const observer = new IntersectionObserver(([entry]) => {
    playable.setPlaying(Boolean(entry?.isIntersecting) && !isMotionReduced());
  });
  observer.observe(element);
  return () => observer.disconnect();
}
