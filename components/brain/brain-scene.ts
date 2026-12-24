import {
  AddEquation,
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  Group,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  QuadraticBezierCurve3,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from "three";

import atlas from "@/lib/brain-regions.json";
import { BRAIN_LAYERS } from "@/lib/adhd-brain";

import { LINK_FRAGMENT, LINK_VERTEX, SURFACE_FRAGMENT, SURFACE_VERTEX } from "./shaders";

const MESH_URL = "/brain/brain.bin";
const POSITION_BYTES = Math.ceil((atlas.vertexCount * 6) / 4) * 4;
const LINK_RADIUS = 0.0055;
const LINK_LIFT = 1.3;

export type Surface = { structure: string; mesh: Mesh<BufferGeometry, ShaderMaterial> };
export type Link = { topicId: string; mesh: Mesh<TubeGeometry, ShaderMaterial> };
export type BrainScene = { root: Group; surfaces: Surface[]; links: Link[] };

const premultiplied = {
  transparent: true,
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
} as const;

const withoutHemisphere = (name: string) => name.replace(/^[lr]h\./, "");

async function loadAttributes() {
  const response = await fetch(MESH_URL);
  if (!response.ok) throw new Error(`The brain mesh answered ${response.status}`);
  const bytes = await response.arrayBuffer();
  const positions = new BufferAttribute(new Int16Array(bytes, 0, atlas.vertexCount * 3), 3, true);
  const indices = new BufferAttribute(new Uint16Array(bytes, POSITION_BYTES, atlas.indexCount), 1);
  const whole = new BufferGeometry().setAttribute("position", positions).setIndex(indices);
  whole.computeVertexNormals();
  return { positions, indices, normals: whole.getAttribute("normal") };
}

function createSurfaces({ positions, indices, normals }: Awaited<ReturnType<typeof loadAttributes>>) {
  return atlas.regions.map(({ name, start, count }): Surface => {
    const geometry = new BufferGeometry()
      .setAttribute("position", positions)
      .setAttribute("normal", normals)
      .setIndex(indices);
    geometry.setDrawRange(start, count);
    const material = new ShaderMaterial({
      ...premultiplied,
      vertexShader: SURFACE_VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
      uniforms: { lit: { value: 0 } },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    return { structure: withoutHemisphere(name), mesh };
  });
}

function centersOf(structures: readonly string[], hemisphere: "lh" | "rh") {
  return structures.flatMap((structure) => {
    const region = atlas.regions.find(({ name }) => name === `${hemisphere}.${structure}`);
    return region ? [new Vector3(...region.center)] : [];
  });
}

function createLink(topicId: string, from: Vector3, to: Vector3, phase: number): Link {
  const middle = from.clone().add(to).multiplyScalar(LINK_LIFT / 2);
  const curve = new QuadraticBezierCurve3(from, middle, to);
  const material = new ShaderMaterial({
    ...premultiplied,
    depthTest: false,
    depthWrite: false,
    vertexShader: LINK_VERTEX,
    fragmentShader: LINK_FRAGMENT,
    uniforms: { lit: { value: 0 }, time: { value: 0 }, phase: { value: phase } },
  });
  const mesh = new Mesh(new TubeGeometry(curve, 32, LINK_RADIUS, 6), material);
  mesh.renderOrder = 2;
  return { topicId, mesh };
}

/** Joins every pair of regions a network has in each hemisphere, and its twin across the middle. */
function createLinks(): Link[] {
  const networks = BRAIN_LAYERS.find(({ id }) => id === "networks")?.topics ?? [];
  return networks.flatMap(({ id, structures }) => {
    const left = centersOf(structures, "lh");
    const right = centersOf(structures, "rh");
    const pairs = [left, right].flatMap((centers) =>
      centers.flatMap((from, index) => centers.slice(index + 1).map((to) => [from, to] as const)),
    );
    const twins = left.flatMap((from, index) => {
      const to = right[index];
      return to ? [[from, to] as const] : [];
    });
    return [...pairs, ...twins].map(([from, to], index) => createLink(id, from, to, index * 0.618));
  });
}

export async function createBrainScene(): Promise<BrainScene> {
  const surfaces = createSurfaces(await loadAttributes());
  const links = createLinks();
  const root = new Group();
  root.rotation.order = "XYZ";
  root.add(...surfaces.map(({ mesh }) => mesh), ...links.map(({ mesh }) => mesh));
  return { root, surfaces, links };
}
