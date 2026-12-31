import type { TDay, TDesign } from "@daymark/core";
import { useState, type KeyboardEvent } from "react";

import { PREVIEW } from "../content";
import type { TChange } from "../design/use-draft";
import { boxOf } from "./grid-box";
import { reached, snap, stopsFor } from "./snap";
import { useDrag } from "./use-drag";

const LIMIT = 60;
const SIZE = { min: 40, max: 140, step: 5 };
const CORNERS = ["top-left", "top-right", "bottom-left", "bottom-right"] as const;

interface IGridHandle {
  design: TDesign;
  today: TDay;
  onChange: TChange;
}

function within(value: number, min: number, max: number): string {
  return String(Math.round(Math.min(Math.max(value, min), max) * 10) / 10);
}

export function GridHandle(props: IGridHandle) {
  const { design, today, onChange } = props;
  const { dx, dy, size, w, h } = design;
  const box = boxOf(design, today);
  const stops = stopsFor(boxOf({ ...design, dx: 0, dy: 0 }, today));
  const [isMoving, setIsMoving] = useState(false);
  const percent = (share: number) => `${share * 100}%`;

  const move = (x: number, y: number) =>
    onChange({ dx: within(x, -LIMIT, LIMIT), dy: within(y, -LIMIT, LIMIT) });
  const resize = (next: number) => onChange({ size: within(next, SIZE.min, SIZE.max) });

  const moving = useDrag(
    { dx, dy },
    (start, by) => {
      setIsMoving(true);
      move(snap(start.dx + by.x * 100, "x", stops), snap(start.dy + by.y * 100, "y", stops));
    },
    () => setIsMoving(false),
  );

  // Pulling a corner scales the grid by how much further it gets from the middle.
  const resizing = useDrag(
    { size, x: box.left + box.width / 2, y: box.top + box.height / 2 },
    (start, by, from) => {
      const reach = (x: number, y: number) => Math.hypot((x - start.x) * w, (y - start.y) * h);

      resize(start.size * (reach(from.x + by.x, from.y + by.y) / reach(from.x, from.y)));
    },
  );

  // The preview runs a moment behind, so quick presses build on the draft instead.
  const nudge = (x: number, y: number) =>
    onChange((draft) => ({
      dx: within((Number(draft.dx) || 0) + x, -LIMIT, LIMIT),
      dy: within((Number(draft.dy) || 0) + y, -LIMIT, LIMIT),
    }));
  const grow = (by: number) =>
    onChange((draft) => ({
      size: within((Number(draft.size) || size) + by, SIZE.min, SIZE.max),
    }));

  const onKeyDown = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => nudge(-1, 0),
      ArrowRight: () => nudge(1, 0),
      ArrowUp: () => nudge(0, -1),
      ArrowDown: () => nudge(0, 1),
      "+": () => grow(SIZE.step),
      "=": () => grow(SIZE.step),
      "-": () => grow(-SIZE.step),
    };
    const action = actions[event.key];

    if (!action) return;

    event.preventDefault();
    action();
  };

  return (
    <>
      {isMoving &&
        reached(box, stops).map(({ axis, at, kind }) => (
          <span
            key={`${axis}-${kind}`}
            className={`snap-line snap-${axis} snap-${kind}`}
            style={{ [axis === "x" ? "left" : "top"]: percent(at) }}
          />
        ))}
      <div
        className="grid-handle"
        role="group"
        tabIndex={0}
        aria-label={PREVIEW.grid}
        style={{
          left: percent(box.left),
          top: percent(box.top),
          width: percent(box.width),
          height: percent(box.height),
        }}
        onKeyDown={onKeyDown}
        {...moving}
      >
        {CORNERS.map((corner) => (
          <span
            key={corner}
            className={`grid-corner ${corner}`}
            title={PREVIEW.corner}
            {...resizing}
          />
        ))}
      </div>
    </>
  );
}
