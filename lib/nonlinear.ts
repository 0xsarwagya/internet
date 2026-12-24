export type IdeaKind = "domain" | "core" | "open" | "collision";

export type Position = { x: number; y: number };

/** An idea at a position between 0 and 1 on both axes. */
export type Idea = Position & { id: number; label: string; kind: IdeaKind; note: string };

export type Connection = { from: number; to: number; curl: number; isLoose?: boolean };

export const IDEAS: readonly Idea[] = [
  {
    id: 1,
    label: "operating systems",
    x: 0.08,
    y: 0.18,
    kind: "domain",
    note: "The starting island. Everything routes back through here eventually.",
  },
  {
    id: 2,
    label: "psychology",
    x: 0.32,
    y: 0.08,
    kind: "domain",
    note: "Why the brain does what it does: the meta-layer under every other domain.",
  },
  {
    id: 3,
    label: "healthcare infra",
    x: 0.58,
    y: 0.14,
    kind: "domain",
    note: "Distributed systems in a place where they aren’t allowed to fail.",
  },
  {
    id: 4,
    label: "typography",
    x: 0.88,
    y: 0.07,
    kind: "domain",
    note: "Discovered by accident, kept by obsession.",
  },
  {
    id: 5,
    label: "software graphs",
    x: 0.14,
    y: 0.4,
    kind: "domain",
    note: "The idea that everything is a graph. Which turned out to be more literal than expected.",
  },
  {
    id: 6,
    label: "indian history",
    x: 0.44,
    y: 0.3,
    kind: "domain",
    note: "Long-range causal chains. Great practice for anyone who works with distributed systems.",
  },
  {
    id: 7,
    label: "compiler internals",
    x: 0.72,
    y: 0.34,
    kind: "domain",
    note: "Where syntax becomes structure. Where structure becomes intent.",
  },
  {
    id: 8,
    label: "startup strategy",
    x: 0.94,
    y: 0.28,
    kind: "domain",
    note: "Same puzzle as compiler design, played with people instead of grammars.",
  },
  {
    id: 9,
    label: "distributed systems",
    x: 0.06,
    y: 0.6,
    kind: "domain",
    note: "The moment ‘a computer’ becomes ‘many computers pretending’.",
  },
  {
    id: 10,
    label: "regulations",
    x: 0.28,
    y: 0.56,
    kind: "domain",
    note: "The unglamorous grammar of the real world.",
  },
  {
    id: 11,
    label: "standards",
    x: 0.55,
    y: 0.64,
    kind: "domain",
    note: "PDFs that decide what is possible.",
  },
  {
    id: 12,
    label: "product design",
    x: 0.82,
    y: 0.58,
    kind: "domain",
    note: "The place where all the other threads finally meet each other.",
  },
  {
    id: 13,
    label: "externalized memory",
    x: 0.2,
    y: 0.8,
    kind: "domain",
    note: "Notes, whiteboards, git commits, voice memos. My brain, on paper.",
  },
  {
    id: 14,
    label: "ontoly",
    x: 0.48,
    y: 0.86,
    kind: "domain",
    note: "The artifact of one very long collision between all of the above.",
  },
  {
    id: 15,
    label: "workflow architecture",
    x: 0.74,
    y: 0.84,
    kind: "domain",
    note: "Systems designed on the assumption that the mind is not orderly.",
  },
  {
    id: 16,
    label: "pattern recognition",
    x: 0.95,
    y: 0.76,
    kind: "domain",
    note: "The one thing that quietly did all the work.",
  },
  {
    id: 17,
    label: "obsession",
    x: 0.4,
    y: 0.46,
    kind: "core",
    note: "Not focus. Immersion. Hours become minutes. The rest of the world disappears.",
  },
  {
    id: 18,
    label: "abandoned thread",
    x: 0.66,
    y: 0.22,
    kind: "open",
    note: "Started, never shipped. Sometimes returns years later, changed.",
  },
  {
    id: 19,
    label: "returned months later",
    x: 0.24,
    y: 0.7,
    kind: "open",
    note: "The thread that came back attached to something it was never supposed to touch.",
  },
  {
    id: 20,
    label: "collision",
    x: 0.6,
    y: 0.48,
    kind: "collision",
    note: "Two unrelated ideas meeting. Most of what I’ve made lives here.",
  },
];

export const CONNECTIONS: readonly Connection[] = [
  { from: 1, to: 5, curl: 0.2 },
  { from: 1, to: 9, curl: -0.15 },
  { from: 5, to: 7, curl: 0.25 },
  { from: 7, to: 12, curl: -0.2 },
  { from: 2, to: 17, curl: -0.35 },
  { from: 17, to: 6, curl: 0.2 },
  { from: 17, to: 10, curl: -0.25 },
  { from: 17, to: 20, curl: 0.1 },
  { from: 17, to: 14, curl: -0.4 },
  { from: 17, to: 11, curl: 0.3 },
  { from: 17, to: 7, curl: -0.15 },
  { from: 17, to: 15, curl: 0.2 },
  { from: 3, to: 10, curl: 0.25 },
  { from: 10, to: 11, curl: -0.15 },
  { from: 11, to: 12, curl: 0.1 },
  { from: 12, to: 15, curl: -0.2 },
  { from: 6, to: 3, curl: -0.1 },
  { from: 6, to: 19, curl: 0.35 },
  { from: 19, to: 13, curl: -0.3 },
  { from: 13, to: 14, curl: 0.2 },
  { from: 8, to: 12, curl: 0.15 },
  { from: 8, to: 16, curl: 0.2 },
  { from: 16, to: 15, curl: 0.1 },
  { from: 16, to: 12, curl: -0.1 },
  { from: 4, to: 12, curl: 0.3 },
  { from: 4, to: 8, curl: -0.15 },
  { from: 9, to: 13, curl: 0.25 },
  { from: 13, to: 17, curl: -0.15 },
  { from: 14, to: 15, curl: -0.1 },
  { from: 14, to: 20, curl: 0.2 },
  { from: 20, to: 7, curl: 0.3 },
  { from: 20, to: 6, curl: -0.2 },
  { from: 5, to: 17, curl: 0.1 },
  { from: 18, to: 6, curl: 0.2, isLoose: true },
  { from: 18, to: 4, curl: -0.2, isLoose: true },
  { from: 10, to: 17, curl: 0.05 },
  { from: 1, to: 17, curl: -0.1 },
  { from: 3, to: 17, curl: 0.15 },
  { from: 12, to: 17, curl: -0.05 },
  { from: 15, to: 12, curl: 0.15 },
  { from: 15, to: 17, curl: -0.1 },
];

export const isConnectedTo = ({ from, to }: Connection, ideaId: number) =>
  from === ideaId || to === ideaId;

export function connectedIdeas(ideaId: number): Idea[] {
  const neighbourIds = new Set(
    CONNECTIONS.filter((connection) => isConnectedTo(connection, ideaId)).map(({ from, to }) =>
      from === ideaId ? to : from,
    ),
  );
  return IDEAS.filter(({ id }) => neighbourIds.has(id));
}

/** The same curve strands.wgsl draws, as an SVG path. */
export function connectionPath(from: Position, to: Position, curl: number): string {
  const run = to.x - from.x;
  const rise = to.y - from.y;
  const leave = { x: from.x + run * 0.25 - rise * curl, y: from.y + rise * 0.25 + run * curl };
  const arrive = {
    x: from.x + run * 0.75 - rise * curl * 0.6,
    y: from.y + rise * 0.75 + run * curl * 0.6,
  };
  return `M ${from.x} ${from.y} C ${leave.x} ${leave.y}, ${arrive.x} ${arrive.y}, ${to.x} ${to.y}`;
}
