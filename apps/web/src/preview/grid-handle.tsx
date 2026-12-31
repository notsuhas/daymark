import { activeDesign, layoutOf, type TDay, type TDesign } from "@daymark/core";
import type { KeyboardEvent } from "react";

import { PREVIEW } from "../content/strings";
import type { TChange } from "../design/use-draft";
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

/** The grid's box as shares of the screen. */
function boxOf(design: TDesign, today: TDay) {
  const { strips, pitch } = layoutOf(activeDesign(design, today), today);
  const cells = strips.flatMap((strip) => strip.cells.map((cell) => cell.x));
  const left = cells.reduce((least, x) => Math.min(least, x), design.w);
  const right = cells.reduce((most, x) => Math.max(most, x), 0) + pitch;
  const top = strips[0]?.y ?? 0;
  const bottom = (strips.at(-1)?.y ?? 0) + pitch;

  return {
    left: left / design.w,
    top: top / design.h,
    width: (right - left) / design.w,
    height: (bottom - top) / design.h,
  };
}

export function GridHandle(props: IGridHandle) {
  const { design, today, onChange } = props;
  const { dx, dy, size, w, h } = design;
  const box = boxOf(design, today);
  const percent = (share: number) => `${share * 100}%`;

  const move = (x: number, y: number) =>
    onChange({ dx: within(x, -LIMIT, LIMIT), dy: within(y, -LIMIT, LIMIT) });
  const resize = (next: number) => onChange({ size: within(next, SIZE.min, SIZE.max) });

  const moving = useDrag({ dx, dy }, (start, by) =>
    move(start.dx + by.x * 100, start.dy + by.y * 100),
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
  );
}
