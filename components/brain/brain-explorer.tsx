"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";

import {
  BRAIN_LAYERS,
  type BrainLayer,
  type BrainTopic,
  type LayerId,
  type View,
} from "@/lib/adhd-brain";

import type { Focus } from "./brain-renderer";
import { Synapse } from "./synapse";
import { useBrain } from "./use-brain";

const RADIANS_PER_PIXEL = 0.008;
const BUTTON_TURN = Math.PI / 4;

const litNames = ({ layer, topicId }: Focus) =>
  layer.topics
    .filter(({ id }) => topicId === null || id === topicId)
    .map(({ title }) => title)
    .join(", ");

function BrainStage({ focus, isHidden }: { focus: Focus; isHidden: boolean }) {
  const { canvasRef, rendererRef, isDrawing } = useBrain(focus);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const turnBy = (change: View) => rendererRef.current?.turnBy(change);

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!lastPointer.current) return;
    const isScrolling = event.pointerType === "touch";
    turnBy({
      turn: (event.clientX - lastPointer.current.x) * RADIANS_PER_PIXEL,
      tilt: isScrolling ? 0 : (event.clientY - lastPointer.current.y) * RADIANS_PER_PIXEL,
    });
    lastPointer.current = { x: event.clientX, y: event.clientY };
  };
  const release = () => (lastPointer.current = null);

  return (
    <div className="brain__stage" hidden={isHidden} data-drawing={isDrawing || undefined}>
      {isDrawing ? null : (
        <Image
          src="/brain/brain.webp"
          alt="A brain seen from the left, with five regions lit"
          fill
          sizes="(min-width: 60rem) 36rem, 100vw"
          className="brain__still"
        />
      )}
      <canvas
        ref={canvasRef}
        className="brain__canvas"
        role="img"
        aria-label={`A 3D brain. Lit: ${litNames(focus)}`}
        aria-hidden={!isDrawing}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          lastPointer.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={release}
        onPointerCancel={release}
      />
      {isDrawing ? (
        <div className="brain__turns">
          <button type="button" aria-label="Turn left" onClick={() => turnBy({ turn: -BUTTON_TURN, tilt: 0 })}>
            ←
          </button>
          <button type="button" aria-label="Turn right" onClick={() => turnBy({ turn: BUTTON_TURN, tilt: 0 })}>
            →
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Choices<ChoiceId extends string>({
  label,
  choices,
  chosenId,
  onChoose,
}: {
  label: string;
  choices: readonly { id: ChoiceId; title: string }[];
  chosenId: string | null;
  onChoose: (id: ChoiceId) => void;
}) {
  return (
    <div className="brain__choices" role="group" aria-label={label}>
      {choices.map(({ id, title }) => (
        <button key={id} type="button" aria-pressed={id === chosenId} onClick={() => onChoose(id)}>
          {title}
        </button>
      ))}
    </div>
  );
}

function TopicText({ layer, topic }: { layer: BrainLayer; topic?: BrainTopic }) {
  return (
    <div className="brain__text" aria-live="polite">
      <p>{topic ? topic.role : layer.summary}</p>
      {topic?.finding ? <p className="brain__finding">{topic.finding}</p> : null}
    </div>
  );
}

const layerById = (layerId: LayerId) =>
  BRAIN_LAYERS.find(({ id }) => id === layerId) ?? (BRAIN_LAYERS[0] as BrainLayer);

export function BrainExplorer() {
  const [layerId, setLayerId] = useState<LayerId>("regions");
  const [topicId, setTopicId] = useState<string | null>(null);
  const layer = layerById(layerId);
  const focus = useMemo(() => ({ layer, topicId }), [layer, topicId]);

  const chooseLayer = (nextLayerId: LayerId) => {
    setLayerId(nextLayerId);
    setTopicId(null);
  };
  const toggleTopic = (nextTopicId: string) =>
    setTopicId((current) => (current === nextTopicId ? null : nextTopicId));

  return (
    <div className="brain">
      <div className="brain__picture">
        <BrainStage focus={focus} isHidden={layerId === "synapse"} />
        {layerId === "synapse" ? <Synapse topicId={topicId} /> : null}
      </div>
      <div className="brain__controls">
        <Choices label="Zoom level" choices={BRAIN_LAYERS} chosenId={layerId} onChoose={chooseLayer} />
        <Choices label={layer.title} choices={layer.topics} chosenId={topicId} onChoose={toggleTopic} />
        <TopicText layer={layer} topic={layer.topics.find(({ id }) => id === topicId)} />
      </div>
    </div>
  );
}
