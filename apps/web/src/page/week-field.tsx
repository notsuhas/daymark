import { useEffect, useRef } from "react";

import { HERO } from "../content/strings";

const FILL_TIME = 1100;

interface IWeekField {
  total: number;
  current: number | undefined;
}

interface IInk {
  lived: string;
  today: string;
  ahead: string;
}

/** Whole years per row, so birthdays line up at any width. */
function columnsFor(width: number): number {
  if (width >= 1500) return 208;
  if (width >= 900) return 156;
  if (width >= 600) return 104;

  return 52;
}

function drawField(canvas: HTMLCanvasElement, total: number, filled: number, ink: IInk) {
  const context = canvas.getContext("2d");
  const density = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const columns = columnsFor(width);
  const pitch = width / columns;
  const height = Math.ceil(total / columns) * pitch;

  if (!context || width === 0) return;

  canvas.style.height = `${height}px`;
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  context.scale(density, density);

  const paint = (from: number, to: number, color: string, scale = 1) => {
    const markWidth = pitch * 0.32 * scale;
    const markHeight = pitch * 0.72 * scale;

    context.fillStyle = color;
    context.beginPath();

    for (let week = from; week < to; week++) {
      const x = ((week % columns) + 0.5) * pitch - markWidth / 2;
      const y = (Math.floor(week / columns) + 0.5) * pitch - markHeight / 2;

      context.roundRect(x, y, markWidth, markHeight, markWidth / 2);
    }

    context.fill();
  };

  paint(0, filled, ink.lived);
  paint(filled + 1, total, ink.ahead);
  paint(filled, filled + 1, filled > 0 ? ink.today : ink.ahead, filled > 0 ? 1.9 : 1);
}

function inkOf(element: Element): IInk {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(`--${name}`).trim();

  return { lived: read("lived"), today: read("today"), ahead: read("ahead") };
}

/** Every week of a life at once. Adding a birthday fills it in up to this week. */
export function WeekField(props: IWeekField) {
  const { total, current } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const filled = useRef(0);

  useEffect(() => {
    const element = canvas.current;

    if (!element) return;

    const target = current ?? 0;
    const from = filled.current;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;

    const redraw = () => drawField(element, total, filled.current, inkOf(element));

    const step = (now: number) => {
      const progress = isStill ? 1 : Math.min((now - start) / FILL_TIME, 1);
      const eased = 1 - (1 - progress) ** 4;

      filled.current = Math.round(from + (target - from) * eased);
      redraw();

      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);

    const resizing = new ResizeObserver(redraw);
    const recoloring = new MutationObserver(redraw);

    resizing.observe(element.parentElement ?? element);
    recoloring.observe(document.documentElement, { attributeFilter: ["style"] });

    return () => {
      cancelAnimationFrame(frame);
      resizing.disconnect();
      recoloring.disconnect();
    };
  }, [total, current]);

  return <canvas ref={canvas} className="week-field" role="img" aria-label={HERO.field} />;
}
