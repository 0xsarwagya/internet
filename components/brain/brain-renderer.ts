import { PerspectiveCamera, Scene, WebGLRenderer } from "three";

import { RESTING_VIEW, type BrainLayer, type View } from "@/lib/adhd-brain";

import { createBrainScene, type BrainScene } from "./brain-scene";

const EASING = 0.09;
const MAX_TILT = 0.9;
const SWAY = 0.22;
const SWAY_SPEED = 0.35;
const TURN_TAKING_SPEED = 0.8;
const OVERVIEW_LIGHT = 0.62;
const SHARED_LIGHT = 0.4;
const MAX_PIXEL_RATIO = 2;
const CAMERA_DISTANCE = 4.1;

export type Focus = { layer: BrainLayer; topicId: string | null };

export type BrainRenderer = {
  show: (focus: Focus) => void;
  turnBy: (change: View) => void;
  setPlaying: (shouldPlay: boolean) => void;
  dispose: () => void;
};

const toward = (current: number, target: number, easing: number) =>
  current + (target - current) * easing;

/** The same angle, counted from the turn nearest to the target. */
const nearestTurn = (angle: number, target: number) =>
  target + Math.atan2(Math.sin(angle - target), Math.cos(angle - target));

/** In the overview the first two networks take turns, as they do at rest. */
function topicLight({ layer, topicId }: Focus, index: number, seconds: number): number {
  const topic = layer.topics[index];
  if (!topic) return 0;
  if (topicId !== null) return topic.id === topicId ? 1 : 0;
  if (layer.id !== "networks") return OVERVIEW_LIGHT;
  const swing = Math.sin(seconds * TURN_TAKING_SPEED) * 0.45;
  return [0.55 + swing, 0.55 - swing, SHARED_LIGHT][index] ?? 0;
}

function lightScene({ surfaces, links }: BrainScene, focus: Focus, seconds: number, easing: number) {
  const lights = focus.layer.topics.map((_, index) => topicLight(focus, index, seconds));
  for (const { structure, mesh } of surfaces) {
    const target = focus.layer.topics.reduce(
      (light, { structures }, index) =>
        structures.includes(structure) ? Math.max(light, lights[index] ?? 0) : light,
      0,
    );
    const { lit } = mesh.material.uniforms;
    if (!lit) continue;
    lit.value = toward(lit.value, target, easing);
    mesh.material.depthWrite = lit.value > 0.3;
    mesh.renderOrder = lit.value > 0.3 ? 0 : 1;
  }
  for (const { topicId, mesh } of links) {
    const { lit, time } = mesh.material.uniforms;
    if (!lit || !time) continue;
    const index = focus.layer.topics.findIndex(({ id }) => id === topicId);
    lit.value = toward(lit.value, lights[index] ?? 0, easing);
    time.value = seconds;
    mesh.visible = lit.value > 0.01;
  }
}

function fitToCanvas(renderer: WebGLRenderer, camera: PerspectiveCamera) {
  const { clientWidth, clientHeight } = renderer.domElement;
  if (clientWidth === 0 || clientHeight === 0) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.setSize(clientWidth, clientHeight, false);
  camera.aspect = clientWidth / clientHeight;
  camera.position.z = CAMERA_DISTANCE * Math.max(1, 1.25 / camera.aspect);
  camera.updateProjectionMatrix();
}

const viewOf = ({ layer, topicId }: Focus): View =>
  layer.topics.find(({ id }) => id === topicId)?.view ?? RESTING_VIEW;

/** Draws the brain. Rejects where WebGL or the mesh is missing. */
export async function createBrainRenderer(
  canvas: HTMLCanvasElement,
  firstFocus: Focus,
): Promise<BrainRenderer> {
  const brain = await createBrainScene();
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  const camera = new PerspectiveCamera(27, 1, 0.1, 20);
  const scene = new Scene().add(brain.root);
  let focus = firstFocus;
  let target = viewOf(focus);
  let isPlaying = false;

  const render = (milliseconds: number, easing: number) => {
    const seconds = milliseconds / 1000;
    const sway = isPlaying ? Math.sin(seconds * SWAY_SPEED) * SWAY : 0;
    brain.root.rotation.y = toward(brain.root.rotation.y, target.turn + sway, easing);
    brain.root.rotation.x = toward(brain.root.rotation.x, target.tilt, easing);
    lightScene(brain, focus, seconds, easing);
    renderer.render(scene, camera);
  };
  const renderStill = () => {
    if (!isPlaying) render(0, 1);
  };
  const resizing = new ResizeObserver(() => {
    fitToCanvas(renderer, camera);
    renderStill();
  });

  fitToCanvas(renderer, camera);
  render(0, 1);
  resizing.observe(canvas);

  return {
    show(nextFocus) {
      focus = nextFocus;
      target = viewOf(focus);
      brain.root.rotation.y = nearestTurn(brain.root.rotation.y, target.turn);
      renderStill();
    },
    turnBy({ turn, tilt }) {
      const nextTilt = Math.min(MAX_TILT, Math.max(-MAX_TILT, target.tilt + tilt));
      target = { turn: target.turn + turn, tilt: nextTilt };
      renderStill();
    },
    setPlaying(shouldPlay) {
      isPlaying = shouldPlay;
      renderer.setAnimationLoop(shouldPlay ? (time) => render(time, EASING) : null);
      renderStill();
    },
    dispose() {
      resizing.disconnect();
      renderer.setAnimationLoop(null);
      brain.surfaces.forEach(({ mesh }) => mesh.geometry.dispose());
      brain.links.forEach(({ mesh }) => mesh.geometry.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
