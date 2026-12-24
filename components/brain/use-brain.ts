import { useEffect, useRef, useState } from "react";

import { playWhileVisible } from "@/lib/play-while-visible";

import type { BrainRenderer, Focus } from "./brain-renderer";

const PRELOAD_MARGIN = "600px";

/** Resolves once the element is close to the screen. */
function whenNear(element: Element, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        resolve();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(element);
    signal.addEventListener("abort", () => observer.disconnect());
  });
}

/** Reports whether the brain is drawn, so the caller can keep its picture when it is not. */
export function useBrain(focus: Focus) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<BrainRenderer | null>(null);
  const focusRef = useRef(focus);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    focusRef.current = focus;
    rendererRef.current?.show(focus);
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const unmount = new AbortController();
    const start = async () => {
      await whenNear(canvas, unmount.signal);
      const { createBrainRenderer } = await import("./brain-renderer");
      if (unmount.signal.aborted) return;
      const renderer = await createBrainRenderer(canvas, focusRef.current);
      if (unmount.signal.aborted) return renderer.dispose();
      rendererRef.current = renderer;
      renderer.show(focusRef.current);
      unmount.signal.addEventListener("abort", playWhileVisible(canvas, renderer));
      const { signal } = unmount;
      canvas.addEventListener("webglcontextlost", () => setIsDrawing(false), { signal });
      const redraw = () => {
        renderer.show(focusRef.current);
        setIsDrawing(true);
      };
      canvas.addEventListener("webglcontextrestored", redraw, { signal });
      setIsDrawing(true);
    };
    start().catch((error: unknown) => {
      console.info("3D brain unavailable, keeping the picture", { reason: String(error) });
    });
    return () => {
      unmount.abort();
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, []);

  return { canvasRef, rendererRef, isDrawing };
}
