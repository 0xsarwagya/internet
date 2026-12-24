const VESICLES = [
  [196, 84],
  [232, 62],
  [270, 88],
  [214, 124],
  [256, 128],
  [292, 122],
] as const;

const RECEPTORS = [168, 204, 240, 276, 312] as const;
const TRANSPORTERS = [142, 338] as const;

/** Where each released messenger starts, and how late it leaves. */
const RELEASED = [
  [176, 0],
  [196, 1.3],
  [212, 0.6],
  [232, 1.9],
  [250, 0.3],
  [266, 1.5],
  [284, 0.9],
  [304, 2.2],
] as const;

const MESSENGERS: Record<string, string> = {
  dopamine: "dopamine",
  norepinephrine: "norepinephrine",
};

function Messenger({ x, y, isRing }: { x: number; y: number; isRing: boolean }) {
  return isRing ? (
    <circle cx={x} cy={y} r="4" fill="none" stroke="currentColor" strokeWidth="2" />
  ) : (
    <circle cx={x} cy={y} r="4.5" fill="currentColor" />
  );
}

function Transporter({ x, isBlocked }: { x: number; isBlocked: boolean }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <path d={`M${x - 11} 158v34M${x + 11} 158v34`} />
      {isBlocked ? (
        <rect x={x - 7} y="180" width="14" height="14" rx="2" fill="currentColor" stroke="none" />
      ) : (
        <path d={`M${x} 190v-26m-5 6 5-6 5 6`} />
      )}
    </g>
  );
}

/** Both messengers behave alike here. Filled dots are dopamine, rings are norepinephrine. */
export function Synapse({ topicId }: { topicId: string | null }) {
  const isBlocked = topicId === "stimulants";
  const isRing = (index: number) =>
    topicId === "norepinephrine" || (topicId !== "dopamine" && index % 2 === 1);
  return (
    <svg
      viewBox="0 0 480 360"
      className="synapse"
      data-blocked={isBlocked || undefined}
      role="img"
      aria-label={`A synapse: ${MESSENGERS[topicId ?? ""] ?? "dopamine and norepinephrine"} crossing the gap to receptors, with transporters ${isBlocked ? "blocked" : "carrying the rest back"}`}
    >
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M214 0v18c0 22-94 24-94 92v64h11M266 0v18c0 22 94 24 94 92v64h-11M153 174h174" />
        <path d="M112 270h256c22 0 22 44-6 50l-88 14v26M112 270c-22 0-22 44 6 50l88 14v26" />
      </g>
      {VESICLES.map(([x, y], index) => (
        <g key={x}>
          <circle cx={x} cy={y} r="15" fill="none" stroke="currentColor" strokeOpacity="0.5" />
          <Messenger x={x - 4} y={y - 3} isRing={isRing(index)} />
          <Messenger x={x + 5} y={y + 5} isRing={isRing(index)} />
        </g>
      ))}
      {TRANSPORTERS.map((x) => (
        <Transporter key={x} x={x} isBlocked={isBlocked} />
      ))}
      {RECEPTORS.map((x) => (
        <path
          key={x}
          d={`M${x - 9} 254v7a9 9 0 0 0 18 0v-7`}
          fill="var(--color-paper)"
          stroke="currentColor"
          strokeWidth="2"
        />
      ))}
      {RELEASED.map(([x, delay], index) => (
        <g key={x} className="synapse__messenger" style={{ animationDelay: `${-delay}s` }}>
          <Messenger x={x} y={222} isRing={isRing(index)} />
        </g>
      ))}
      {TRANSPORTERS.map((x, index) => (
        <g key={x} className="synapse__returning" style={{ animationDelay: `${-index * 1.2}s` }}>
          <Messenger x={x} y={222} isRing={isRing(index)} />
        </g>
      ))}
      <Messenger x={8} y={10} isRing={false} />
      <Messenger x={8} y={34} isRing />
      <g className="synapse__labels">
        <text x="20" y="16">dopamine</text>
        <text x="20" y="40">norepinephrine</text>
        <text x="370" y="110">sends</text>
        <text x="370" y="178">carries back</text>
        <text x="370" y="228">the gap</text>
        <text x="396" y="288">receives</text>
      </g>
    </svg>
  );
}
