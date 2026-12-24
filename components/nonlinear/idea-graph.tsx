"use client";

import { useRef, useState } from "react";

import {
  bridgesFrom,
  CONNECTIONS,
  connectionPath,
  IDEAS,
  isConnectedTo,
  placeBridgeLabels,
  type Idea,
  type Position,
} from "@/lib/nonlinear";

import { useStrands } from "./use-strands";

const EDGE_MARGIN = 0.06;
const KEYBOARD_STEP = 0.02;

const ARROW_MOVES: Record<string, Position> = {
  ArrowLeft: { x: -KEYBOARD_STEP, y: 0 },
  ArrowRight: { x: KEYBOARD_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEYBOARD_STEP },
  ArrowDown: { x: 0, y: KEYBOARD_STEP },
};

const placeAt = ({ x, y }: Position) => ({ left: `${x * 100}%`, top: `${y * 100}%` });

const keepInside = (coordinate: number) =>
  Math.min(1 - EDGE_MARGIN, Math.max(EDGE_MARGIN, coordinate));

function StaticConnections({ ideas, selectedId }: { ideas: readonly Idea[]; selectedId: string | null }) {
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
      aria-pressed={isSelected}
      style={{ ...placeAt(idea), "--links": bridgesFrom(idea.id).length } as React.CSSProperties}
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

function BridgeLabels({ ideas, selectedId }: { ideas: readonly Idea[]; selectedId: string }) {
  return placeBridgeLabels(ideas, selectedId).map(({ x, y, text }) => (
    <span key={text} className="idea-graph__bridge" style={placeAt({ x, y })} aria-hidden>
      {text}
    </span>
  ));
}

function SelectedNote({ idea, onSelect }: { idea?: Idea; onSelect: (ideaId: string) => void }) {
  const noteRef = useRef<HTMLParagraphElement>(null);

  const walkTo = (ideaId: string) => {
    onSelect(ideaId);
    noteRef.current?.focus({ preventScroll: true });
  };

  return (
    <div>
      <p ref={noteRef} tabIndex={-1} aria-live="polite">
        {idea ? (
          <>
            <strong className="font-display font-medium">{idea.title}.</strong> {idea.note}
          </>
        ) : (
          "Every line is something two interests share. Mostly, what I build is on the left and what I wander through is on the right. Choose an interest to see where it leads. Drag it, or move it with the arrow keys."
        )}
      </p>
      {idea ? (
        <ul className="idea-graph__bridges">
          {bridgesFrom(idea.id).map(({ idea: neighbour, through }) => (
            <li key={neighbour.id}>
              <button type="button" onClick={() => walkTo(neighbour.id)}>
                <span className="text-link">{neighbour.label}</span> through {through}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function IdeaGraph() {
  const [ideas, setIdeas] = useState(IDEAS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { canvasRef, isDrawing } = useStrands(ideas, selectedId);

  const moveIdea = (ideaId: string, distance: Position) =>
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
        {selectedId ? <BridgeLabels ideas={ideas} selectedId={selectedId} /> : null}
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
      <div className="idea-graph__note">
        <noscript>
          <style>{".idea-graph__note { display: none }"}</style>
        </noscript>
        <SelectedNote idea={ideas.find(({ id }) => id === selectedId)} onSelect={setSelectedId} />
        <button type="button" className="text-link min-h-11 shrink-0" onClick={reset}>
          Put everything back
        </button>
      </div>
    </div>
  );
}
