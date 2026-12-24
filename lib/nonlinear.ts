export type Position = { x: number; y: number };

/** An interest at a position between 0 and 1 on both axes. */
export type Idea = Position & { id: string; label: string; title: string; note: string };

/** Two interests and the subject they share. */
export type Connection = { from: string; to: string; through: string; curl: number };

/** What I build sits on the left, what I wander through on the right. */
export const IDEAS: readonly Idea[] = [
  {
    id: "software",
    label: "software",
    title: "Software and systems",
    x: 0.28,
    y: 0.44,
    note: "Full-stack work, distributed systems, databases, APIs and the infrastructure under them. The harder the problem, the better the evening.",
  },
  {
    id: "startups",
    label: "startups",
    title: "Startups and products",
    x: 0.33,
    y: 0.69,
    note: "Taking an idea from zero to something people pay for: pricing, first customers, growth and all the parts that aren’t code.",
  },
  {
    id: "hardware",
    label: "hardware",
    title: "Hardware and embedded systems",
    x: 0.09,
    y: 0.3,
    note: "ESP32 boards, Raspberry Pis, Bluetooth and firmware. Software gets more interesting when it can touch something.",
  },
  {
    id: "ai",
    label: "AI",
    title: "AI and automation",
    x: 0.39,
    y: 0.24,
    note: "Agents, language models and workflows that run themselves. I treat AI as a multiplier for engineering, not as a chatbot.",
  },
  {
    id: "health",
    label: "health tech",
    title: "Health tech and biohacking",
    x: 0.17,
    y: 0.79,
    note: "Digital health, FHIR and remote monitoring at work. Sleep, heart rate variability and wearables out of curiosity.",
  },
  {
    id: "security",
    label: "open source",
    title: "Open source, security and Web3",
    x: 0.25,
    y: 0.1,
    note: "Application security, decentralised systems, and software that respects the people using it.",
  },
  {
    id: "design",
    label: "design",
    title: "Design and brand",
    x: 0.63,
    y: 0.74,
    note: "Typography, interfaces and identity. How a thing looks, feels and speaks is part of whether it works.",
  },
  {
    id: "culture",
    label: "Indian culture",
    title: "Indian art and culture",
    x: 0.84,
    y: 0.36,
    note: "Bihar’s heritage, Madhubani and Gond art, and the stories that made the place I come from.",
  },
  {
    id: "making",
    label: "photos & music",
    title: "Photography, music and making",
    x: 0.79,
    y: 0.86,
    note: "A camera, a guitar, a journal and a scrapbook. Making things nobody asked for.",
  },
  {
    id: "history",
    label: "history",
    title: "History, philosophy and curiosity",
    x: 0.89,
    y: 0.1,
    note: "Indian and European history, geopolitics, economics and philosophy. Mostly the question of how the world came to work like this.",
  },
  {
    id: "games",
    label: "games",
    title: "Games and interactive worlds",
    x: 0.49,
    y: 0.58,
    note: "RPGs and open worlds: rules you can feel, and stories you walk through.",
  },
  {
    id: "cultures",
    label: "cultures",
    title: "Cultures and anthropology",
    x: 0.7,
    y: 0.25,
    note: "Customs, beliefs, food and social norms. How people elsewhere live, and what they take for granted.",
  },
  {
    id: "travel",
    label: "travel",
    title: "Travel and exploration",
    x: 0.9,
    y: 0.62,
    note: "Cities, architecture, hidden corners, and being somewhere I don’t know my way around.",
  },
  {
    id: "languages",
    label: "languages",
    title: "Languages and linguistics",
    x: 0.66,
    y: 0.48,
    note: "Etymology, accents and scripts, and how the words people have shape what they can say.",
  },
];

export const CONNECTIONS: readonly Connection[] = [
  { from: "software", to: "startups", through: "SaaS", curl: -0.08 },
  { from: "software", to: "hardware", through: "firmware", curl: 0.08 },
  { from: "software", to: "ai", through: "coding agents", curl: -0.08 },
  { from: "software", to: "security", through: "developer tools", curl: 0.08 },
  { from: "software", to: "health", through: "FHIR", curl: -0.08 },
  { from: "software", to: "games", through: "game mechanics", curl: 0.08 },
  { from: "hardware", to: "health", through: "wearables", curl: -0.08 },
  { from: "hardware", to: "ai", through: "robotics", curl: 0.08 },
  { from: "startups", to: "ai", through: "AI-native products", curl: -0.08 },
  { from: "startups", to: "design", through: "product storytelling", curl: 0.08 },
  { from: "design", to: "making", through: "photography", curl: -0.08 },
  { from: "design", to: "culture", through: "Madhubani and Gond art", curl: 0.08 },
  { from: "design", to: "languages", through: "scripts and type", curl: -0.08 },
  { from: "design", to: "games", through: "gamification", curl: 0.08 },
  { from: "ai", to: "languages", through: "translation", curl: -0.08 },
  { from: "ai", to: "history", through: "technology’s effect on society", curl: 0.08 },
  { from: "security", to: "history", through: "decentralisation", curl: 0.08 },
  { from: "health", to: "making", through: "journaling", curl: 0.08 },
  { from: "culture", to: "history", through: "Bihar’s past", curl: -0.08 },
  { from: "culture", to: "cultures", through: "traditions", curl: 0.08 },
  { from: "history", to: "cultures", through: "social history", curl: -0.08 },
  { from: "cultures", to: "travel", through: "local food", curl: 0.08 },
  { from: "cultures", to: "languages", through: "identity", curl: -0.08 },
  { from: "travel", to: "languages", through: "accents", curl: 0.08 },
  { from: "travel", to: "making", through: "visual storytelling", curl: -0.08 },
  { from: "travel", to: "history", through: "landmarks", curl: 0.08 },
  { from: "games", to: "cultures", through: "world-building", curl: -0.08 },
];

export const isConnectedTo = ({ from, to }: Connection, ideaId: string) =>
  from === ideaId || to === ideaId;

export type Bridge = { idea: Idea; through: string };

/** Every interest one step away, with what leads there. */
export function bridgesFrom(ideaId: string): Bridge[] {
  return CONNECTIONS.filter((connection) => isConnectedTo(connection, ideaId)).flatMap(
    ({ from, to, through }) => {
      const neighbourId = from === ideaId ? to : from;
      const idea = IDEAS.find(({ id }) => id === neighbourId);
      return idea ? [{ idea, through }] : [];
    },
  );
}

export const describeBridges = (ideaId: string) =>
  `Leads to ${bridgesFrom(ideaId)
    .map(({ idea, through }) => `${idea.label} through ${through}`)
    .join(", ")}.`;

type Curve = readonly [Position, Position, Position, Position];

/** The same curve strands.wgsl draws. */
function curveBetween(from: Position, to: Position, curl: number): Curve {
  const run = to.x - from.x;
  const rise = to.y - from.y;
  const leave = { x: from.x + run * 0.25 - rise * curl, y: from.y + rise * 0.25 + run * curl };
  const arrive = {
    x: from.x + run * 0.75 - rise * curl * 0.6,
    y: from.y + rise * 0.75 + run * curl * 0.6,
  };
  return [from, leave, arrive, to];
}

export function connectionPath(from: Position, to: Position, curl: number): string {
  const [start, leave, arrive, end] = curveBetween(from, to, curl);
  return `M ${start.x} ${start.y} C ${leave.x} ${leave.y}, ${arrive.x} ${arrive.y}, ${end.x} ${end.y}`;
}

function pointOn(curve: Curve, along: number): Position {
  const rest = 1 - along;
  const weights = [rest ** 3, 3 * rest ** 2 * along, 3 * rest * along ** 2, along ** 3];
  return curve.reduce(
    (sum, { x, y }, index) => ({
      x: sum.x + x * (weights[index] ?? 0),
      y: sum.y + y * (weights[index] ?? 0),
    }),
    { x: 0, y: 0 },
  );
}

/** Label sizes as a share of the narrowest graph that shows them, 904 by 508 pixels. */
const LABEL = { letterWidth: 0.0072, padding: 0.0135, height: 0.038, dropBelowDot: 0.042 };

const ALONG_THE_LINE = [0.5, 0.42, 0.58, 0.35, 0.65, 0.28, 0.72, 0.22, 0.78];

export type PlacedLabel = Position & { text: string };

const labelWidth = (text: string) => text.length * LABEL.letterWidth + LABEL.padding;

export const areLabelsTouching = (first: PlacedLabel, second: PlacedLabel) =>
  Math.abs(first.x - second.x) < (labelWidth(first.text) + labelWidth(second.text)) / 2 &&
  Math.abs(first.y - second.y) < LABEL.height;

/** The space a name and its dot take up. */
export const nameLabels = (ideas: readonly Idea[]): PlacedLabel[] =>
  ideas.flatMap(({ x, y, label }) => [
    { x, y, text: "" },
    { x, y: y + LABEL.dropBelowDot, text: label },
  ]);

type Line = { start: Idea; end: Idea; through: string; curl: number };

const lengthOf = ({ start, end }: Line) => Math.hypot(end.x - start.x, end.y - start.y);

function linesFrom(ideas: readonly Idea[], selectedId: string): Line[] {
  const ideaById = new Map(ideas.map((idea) => [idea.id, idea]));
  return CONNECTIONS.filter((connection) => isConnectedTo(connection, selectedId)).flatMap(
    ({ from, to, through, curl }) => {
      const start = ideaById.get(from);
      const end = ideaById.get(to);
      return start && end ? [{ start, end, through, curl }] : [];
    },
  );
}

/** Slides each bridge along its line until it covers nothing. Short lines have the least room, so they go first. */
export function placeBridgeLabels(ideas: readonly Idea[], selectedId: string): PlacedLabel[] {
  const taken = nameLabels(ideas);
  const lines = linesFrom(ideas, selectedId).sort((first, second) => lengthOf(first) - lengthOf(second));
  return lines.flatMap(({ start, end, through, curl }) => {
    const curve = curveBetween(start, end, curl);
    const spots = ALONG_THE_LINE.map((along) => ({ ...pointOn(curve, along), text: through }));
    const free = spots.find((spot) => !taken.some((label) => areLabelsTouching(spot, label)));
    if (!free) return [];
    taken.push(free);
    return [free];
  });
}
