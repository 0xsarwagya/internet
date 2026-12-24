import { clock, draw, frame, frameLoop, init, storage, surface } from "vgpu";

import { CONNECTIONS, isConnectedTo, type Idea } from "@/lib/nonlinear";

import strandShader from "./strands.wgsl";

const STRANDS_PER_CONNECTION = 9;
const VERTICES_PER_STRAND = 40 * 6;
const FLOATS_PER_CONNECTION = 8;
const EMPHASIS_EASING = 0.12;
const INK = [10 / 255, 10 / 255, 10 / 255, 1] as const;

type Scene = { ideas: readonly Idea[]; selectedId: number | null };

export type StrandRenderer = {
  show: (scene: Scene) => void;
  setPlaying: (shouldPlay: boolean) => void;
  dispose: () => void;
  lost: Promise<unknown>;
};

/** 1 pulls a connection tight, -1 fades it, 0 leaves it at rest. */
function targetEmphasis(index: number, selectedId: number | null): number {
  const connection = CONNECTIONS[index];
  if (selectedId === null || !connection) return 0;
  return isConnectedTo(connection, selectedId) ? 1 : -1;
}

function writeConnections(floats: Float32Array, { ideas, selectedId }: Scene, easing: number) {
  const ideaById = new Map(ideas.map((idea) => [idea.id, idea]));
  CONNECTIONS.forEach(({ from, to, curl, isLoose }, index) => {
    const start = ideaById.get(from);
    const end = ideaById.get(to);
    if (!start || !end) return;
    const offset = index * FLOATS_PER_CONNECTION;
    const emphasis = floats[offset + 5] ?? 0;
    const eased = emphasis + (targetEmphasis(index, selectedId) - emphasis) * easing;
    const phase = (index * 0.618) % 1;
    floats.set([start.x, start.y, end.x, end.y, curl, eased, phase, isLoose ? 1 : 0], offset);
  });
}

/** Draws every connection as a bundle of strands. Rejects where WebGPU is missing. */
export async function createStrandRenderer(
  canvas: HTMLCanvasElement,
  firstScene: Scene,
): Promise<StrandRenderer> {
  const gpu = await init({ powerPreference: "low-power" });
  const target = surface(gpu, canvas, { dpr: [1, 2], clearColor: INK, msaa: true });
  const floats = new Float32Array(CONNECTIONS.length * FLOATS_PER_CONNECTION);
  const connections = storage(gpu, floats.byteLength, "read");
  const strands = draw(gpu, {
    shader: strandShader,
    vertices: VERTICES_PER_STRAND,
    instances: CONNECTIONS.length * STRANDS_PER_CONNECTION,
    blend: "premultiplied",
    set: { connections },
  });
  const time = clock(gpu);
  let scene = firstScene;
  let loop: { stop: () => void } | null = null;

  const render = (currentFrame: ReturnType<typeof frame>, easing: number) => {
    writeConnections(floats, scene, easing);
    connections.write(floats);
    const size = [canvas.clientWidth, canvas.clientHeight];
    strands.set({ view: { size, time: time.time, strands: STRANDS_PER_CONNECTION } });
    currentFrame.pass(target, strands);
  };
  const renderOnce = () => {
    frame(gpu, (currentFrame) => render(currentFrame, 1));
  };

  await strands.compile(target);
  renderOnce();

  return {
    lost: gpu.lost,
    show(nextScene) {
      scene = nextScene;
      if (!loop) renderOnce();
    },
    setPlaying(shouldPlay) {
      if (shouldPlay === Boolean(loop)) return;
      loop?.stop();
      loop = shouldPlay
        ? frameLoop(gpu, (currentFrame) => render(currentFrame, EMPHASIS_EASING))
        : null;
    },
    dispose() {
      loop?.stop();
      gpu.dispose();
    },
  };
}
