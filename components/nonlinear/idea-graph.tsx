"use client";

import { useRef, useState } from "react";

import {
  CONNECTIONS,
  connectionPath,
  IDEAS,
  isConnectedTo,
  type Idea,
  type Position,
} from "@/lib/nonlinear";

import { useStrands } from "./use-strands";

const EDGE_MARGIN = 0.03;
const KEYBOARD_STEP = 0.02;

const ARROW_MOVES: Record<string, Position> = {
  ArrowLeft: { x: -KEYBOARD_STEP, y: 0 },
  ArrowRight: { x: KEYBOARD_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEYBOARD_STEP },
  ArrowDown: { x: 0, y: KEYBOARD_STEP },
};

const keepInside = (coordinate: number) =>
  Math.min(1 - EDGE_MARGIN, Math.max(EDGE_MARGIN, coordinate));

function StaticConnections({ ideas, selectedId }: { ideas: readonly Idea[]; selectedId: number | null }) {
  const ideaById = new Map(ideas.map((idea) => [idea.id, idea]));
  return (
    <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="idea-graph__layer" aria-hidden>
      {CONNECTIONS.map((connection) => {
        const from = ideaById.get(connection.from);
        const to = ideaById.get(connection.to);
        if (!from || !to) return null;
        const isFaded = selectedId !== null && !isConnectedTo(connection, selectedId);
        return (
          <path
            key={`${from.id}-${to.id}`}
            d={connectionPath(from, to, connection.curl)}
            fill="none"
            stroke="currentColor"
            strokeOpacity={isFaded ? 0.12 : 0.5}
            strokeDasharray={connection.isLoose ? "5 5" : undefined}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

function IdeaHandle({
  idea,
  isSelected,
  onSelect,
  onMove,
}: {
  idea: Idea;
  isSelected: boolean;
  onSelect: () => void;
  onMove: (distance: Position) => void;
}) {
  const lastPointer = useRef<Position | null>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const plate = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!lastPointer.current || !plate) return;
    onMove({
      x: (event.clientX - lastPointer.current.x) / plate.width,
      y: (event.clientY - lastPointer.current.y) / plate.height,
    });
    lastPointer.current = { x: event.clientX, y: event.clientY };
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const move = ARROW_MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    onMove(move);
  };

  return (
    <button
      type="button"
      className="idea"
      data-kind={idea.kind}
      aria-pressed={isSelected}
      style={{ left: `${idea.x * 100}%`, top: `${idea.y * 100}%` }}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        lastPointer.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={() => (lastPointer.current = null)}
      onPointerCancel={() => (lastPointer.current = null)}
    >
      <span className="idea__label">{idea.label}</span>
    </button>
  );
}

function SelectedNote({ idea, onClear }: { idea?: Idea; onClear: () => void }) {
  return (
    <div className="idea-graph__note">
      <noscript>
        <style>{".idea-graph__note > :not(noscript) { display: none }"}</style>
      </noscript>
      <p aria-live="polite">
        {idea ? (
          <>
            <strong className="font-display font-medium">{idea.label}.</strong> {idea.note}
          </>
        ) : (
          "Choose an idea to see what it touches. Drag one, or move it with the arrow keys."
        )}
      </p>
      <button type="button" className="text-link min-h-11 shrink-0" onClick={onClear}>
        Put everything back
      </button>
    </div>
  );
}

export function IdeaGraph() {
  const [ideas, setIdeas] = useState(IDEAS);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { canvasRef, isDrawing } = useStrands(ideas, selectedId);

  const moveIdea = (ideaId: number, distance: Position) =>
    setIdeas((current) =>
      current.map((idea) =>
        idea.id === ideaId
          ? { ...idea, x: keepInside(idea.x + distance.x), y: keepInside(idea.y + distance.y) }
          : idea,
      ),
    );

  const reset = () => {
    setIdeas(IDEAS);
    setSelectedId(null);
  };

  return (
    <div>
      <div className="idea-graph" data-renderer={isDrawing ? "webgpu" : "svg"}>
        <canvas ref={canvasRef} className="idea-graph__layer" aria-hidden />
        {isDrawing ? null : <StaticConnections ideas={ideas} selectedId={selectedId} />}
        {ideas.map((idea) => (
          <IdeaHandle
            key={idea.id}
            idea={idea}
            isSelected={idea.id === selectedId}
            onSelect={() => setSelectedId(idea.id)}
            onMove={(distance) => moveIdea(idea.id, distance)}
          />
        ))}
      </div>
      <SelectedNote idea={ideas.find(({ id }) => id === selectedId)} onClear={reset} />
    </div>
  );
}
