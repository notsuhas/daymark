import { useRef, type PointerEvent } from "react";

interface IPoint {
  x: number;
  y: number;
}

/**
 * Reports how far the pointer has moved, as a share of the phone's size, together with the value
 * the drag started from. Extra fingers are ignored.
 */
export function useDrag<T>(
  value: T,
  onMove: (start: T, move: IPoint, from: IPoint) => void,
  onEnd?: () => void,
) {
  const drag = useRef<{ pointer: number; start: T; from: IPoint; box: DOMRect }>(undefined);

  const stop = (event: PointerEvent) => {
    if (drag.current?.pointer !== event.pointerId) return;

    drag.current = undefined;
    onEnd?.();
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const box = event.currentTarget.closest(".phone-screen")?.getBoundingClientRect();

      if (drag.current || !box || event.button !== 0) return;

      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);

      const from = {
        x: (event.clientX - box.left) / box.width,
        y: (event.clientY - box.top) / box.height,
      };

      drag.current = { pointer: event.pointerId, start: value, from, box };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const { current } = drag;

      if (current?.pointer !== event.pointerId) return;

      const x = (event.clientX - current.box.left) / current.box.width;
      const y = (event.clientY - current.box.top) / current.box.height;

      onMove(current.start, { x: x - current.from.x, y: y - current.from.y }, current.from);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
  };
}
