type Playable = { setPlaying: (shouldPlay: boolean) => void };

/** Plays only while the element is on screen and motion is welcome. */
export function playWhileVisible(element: Element, playable: Playable) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let isOnScreen = false;
  const update = () => playable.setPlaying(isOnScreen && !reducedMotion.matches);
  const observer = new IntersectionObserver(([entry]) => {
    isOnScreen = entry?.isIntersecting ?? false;
    update();
  });
  observer.observe(element);
  reducedMotion.addEventListener("change", update);
  return () => {
    observer.disconnect();
    reducedMotion.removeEventListener("change", update);
  };
}
