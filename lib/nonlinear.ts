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
    label: "open source & security",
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
    label: "Indian art & culture",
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
    label: "history & philosophy",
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
    y: 0.23,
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
  { from: "software", to: "games", through: "systems with rules", curl: 0.08 },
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
  { from: "history", to: "cultures", through: "how societies work", curl: -0.08 },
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

/** Where the curve is halfway along. */
export const connectionMiddle = (from: Position, to: Position, curl: number): Position => ({
  x: (from.x + to.x) / 2 - (to.y - from.y) * curl * 0.6,
  y: (from.y + to.y) / 2 + (to.x - from.x) * curl * 0.6,
});
