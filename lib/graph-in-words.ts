import type { Graph3DProps } from "@/components/graph3d/types";

export type NodeInWords = { label: string; text: string };

/** What a Graph3D diagram shows, for readers who cannot see it. */
export function describeGraph({ nodes, edges = [] }: Pick<Graph3DProps, "nodes" | "edges">): NodeInWords[] {
  const labels = new Map(nodes.map(({ id, label }) => [id, label]));
  return nodes.map(({ id, label, sub, desc }) => {
    const targets = edges.filter(({ from }) => from === id).flatMap(({ to }) => labels.get(to) ?? []);
    const connection = targets.length > 0 ? `leads to ${targets.join(", ")}` : undefined;
    return { label, text: [sub, desc, connection].filter(Boolean).join("; ") };
  });
}
