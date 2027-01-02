import { formatDay, parseDay, type TDesign } from "@daymark/core";

import { TIME_ZONE, todayIn } from "../design/today";
import { dateOf, digitSize, timeOf } from "../phone/clock/time";
import { paintWallpaper } from "../preview/paint";
import { sampleRecord } from "../preview/sample-record";

// vite.config.ts bundles what this file imports apart from the rest, to keep the front page small.

const CHECK_EVERY = 60_000;
const DATES = /\d{4}-\d\d-\d\d/g;

/** What the panel knows about the visitor. */
const visitor = { born: "", timeZone: TIME_ZONE };
/** The day and birthday each phone was last drawn for. */
const drawn = new WeakMap<Element, string>();
const nearby = new Set<HTMLCanvasElement>();

/** The sample was made for a fixed day, so its dates move along with today. */
function designOf({ dataset }: HTMLCanvasElement, today: number): TDesign {
  const shift = today - Number(dataset["day"]);
  const move = (date: string) => formatDay((parseDay(date) ?? 0) + shift);
  const design: TDesign = JSON.parse((dataset["design"] ?? "").replace(DATES, move));

  // The chapters of the sample belong to a made-up life.
  return design.cal === "life" && visitor.born && !design.chapters
    ? { ...design, born: visitor.born }
    : design;
}

function draw() {
  const today = todayIn(visitor.timeZone);
  const look = `${today} ${visitor.born}`;
  const record = sampleRecord(today);

  for (const canvas of nearby) {
    if (drawn.get(canvas) === look) continue;

    drawn.set(canvas, look);
    paintWallpaper(
      canvas,
      designOf(canvas, today),
      today + Number(canvas.dataset["ahead"] ?? 0),
      undefined,
      { record },
    );
  }
}

function setClocks() {
  const now = new Date();
  const time = timeOf(now);

  for (const date of document.querySelectorAll("main .lock-date")) date.textContent = dateOf(now);

  for (const digits of document.querySelectorAll("main .lock-time")) {
    digits.textContent = time;
    digits.setAttribute("font-size", String(digitSize(time)));
  }
}

function refresh() {
  setClocks();
  draw();
}

/** Brings the phones on the front page to life. They move on at midnight, even on an open page. */
export function startHome() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target instanceof HTMLCanvasElement) nearby.add(target);
      }

      draw();
    },
    { rootMargin: "100%" },
  );

  for (const canvas of document.querySelectorAll("canvas[data-design]")) observer.observe(canvas);

  refresh();
  setInterval(refresh, CHECK_EVERY);
  document.addEventListener("visibilitychange", refresh);
}

/** Shows the visitor's own life in the first card, once they've entered a birthday. */
export function showVisitor(born: string, timeZone: string) {
  visitor.born = parseDay(born) === undefined ? "" : born;
  visitor.timeZone = timeZone;
  draw();
}
