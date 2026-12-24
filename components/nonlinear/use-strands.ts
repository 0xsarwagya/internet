import { useEffect, useRef, useState } from "react";

import type { Idea } from "@/lib/nonlinear";

import type { StrandRenderer } from "./strand-renderer";

const isMotionReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays the renderer only while its canvas is on screen and motion is welcome. */
function playWhileVisible(canvas: HTMLCanvasElement, renderer: StrandRenderer) {
  const observer = new IntersectionObserver(([entry]) => {
    renderer.setPlaying(Boolean(entry?.isIntersecting) && !isMotionReduced());
  });
  observer.observe(canvas);
  return () => observer.disconnect();
}

/** Reports whether the GPU is drawing, so the caller can keep its SVG when it is not. */
export function useStrands(ideas: readonly Idea[], selectedId: string | null) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<StrandRenderer | null>(null);
  const sceneRef = useRef({ ideas, selectedId });
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    sceneRef.current = { ideas, selectedId };
    rendererRef.current?.show(sceneRef.current);
  }, [ideas, selectedId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !("gpu" in navigator)) return;
    let isUnmounted = false;
    let stopWatching = () => {};

    const start = async () => {
      const { createStrandRenderer } = await import("./strand-renderer");
      if (isUnmounted) return;
      const renderer = await createStrandRenderer(canvas, sceneRef.current);
      if (isUnmounted) return renderer.dispose();
      rendererRef.current = renderer;
      stopWatching = playWhileVisible(canvas, renderer);
      setIsDrawing(true);
      void renderer.lost.then(() => {
        stopWatching();
        if (!isUnmounted) setIsDrawing(false);
      });
    };
    start().catch((error: unknown) => {
      console.info("WebGPU unavailable, keeping the SVG", { reason: String(error) });
    });

    return () => {
      isUnmounted = true;
      stopWatching();
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, []);

  return { canvasRef, isDrawing };
}
