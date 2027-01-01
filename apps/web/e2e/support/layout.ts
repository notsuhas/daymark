/// <reference lib="dom" />
import type { Page } from "@playwright/test";

interface ILayoutProblems {
  sideways: number;
  short: string[];
  /** Form controls wider than 40rem. Questions and the card of the film fill their column. */
  wide: string[];
  clipped: string[];
}

const CONTROLS = "button, a[href], input, select, textarea, summary, [role=option]";

/** Measures the page as it is drawn. Text only screen readers get is left out. */
export async function layoutProblems(page: Page): Promise<ILayoutProblems> {
  // A panel on its way in is briefly wider. Animations tied to scrolling never finish.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        ({ playState, timeline, effect }) =>
          timeline !== document.timeline ||
          effect?.getComputedTiming().endTime === Infinity ||
          playState !== "running",
      ),
  );

  return page.evaluate((controls) => {
    const root = document.documentElement;
    const nameOf = (element: Element, detail: string) =>
      `${element.tagName.toLowerCase()}.${element.className} "${element.textContent.trim().slice(0, 40)}" ${detail}`;

    const isShown = (element: Element) => {
      const { width, height } = element.getBoundingClientRect();

      return element.checkVisibility({ visibilityProperty: true }) && width > 1 && height > 1;
    };

    /** A radio or checkbox is pressed through the label around it. */
    const targetOf = (control: Element) =>
      control.matches("[type=radio], [type=checkbox], [type=file]")
        ? (control.closest("label") ?? control)
        : control;

    const targets = new Set([...document.querySelectorAll(controls)].map(targetOf));
    const wide = [...targets].filter(isShown).flatMap((target) => {
      if (target.matches(".ui-accordion-trigger, .film-card")) return [];

      const { width } = target.getBoundingClientRect();

      return width > 640.5 ? [nameOf(target, `${Math.round(width)}px`)] : [];
    });

    const hasText = (element: Element) =>
      [...element.childNodes].some((node) => node.nodeType === 3 && node.nodeValue?.trim());

    /** Scrolls up and down like the page, so nothing in it may run off the side. */
    const panel = document.querySelector(".ui-panel-scroll");

    /** A row made for swiping keeps some of its items past the edge. */
    const isInSwipeRow = (element: Element) => {
      for (let box = element.parentElement; box && box !== document.body; box = box.parentElement) {
        const isRow = ["auto", "scroll"].includes(getComputedStyle(box).overflowX);

        if (isRow && box !== panel && box.scrollWidth > box.clientWidth) return true;
      }

      return false;
    };

    const clipped = [...document.body.querySelectorAll("*")]
      .filter((element) => isShown(element) && hasText(element) && !isInSwipeRow(element))
      .flatMap((element) => {
        const range = document.createRange();

        range.selectNodeContents(element);

        const text = range.getBoundingClientRect();

        if (text.left < -1 || text.right > root.clientWidth + 1) {
          return [nameOf(element, "runs off the screen")];
        }

        for (let box: Element | null = element; box && box !== root; box = box.parentElement) {
          const { overflowX, overflowY, position } = getComputedStyle(box);
          const edge = box.getBoundingClientRect();
          const isCutX = overflowX === "hidden" || overflowX === "clip";
          const isCutY = overflowY === "hidden" || overflowY === "clip";

          if (isCutX && (text.left < edge.left - 1 || text.right > edge.right + 1)) {
            return [nameOf(element, "is cut off at the side")];
          }

          if (isCutY && (text.top < edge.top - 2 || text.bottom > edge.bottom + 2)) {
            return [nameOf(element, "is cut off at the top or bottom")];
          }

          // What is above or below the fold of a scrolling box can still be reached.
          if (position === "fixed" || ["auto", "scroll"].includes(overflowY)) break;
        }

        return [];
      });

    /** How far the box really moves, because its measured width can be a pixel off. */
    const scrollsSideways = (box: Element) => {
      box.scrollTo({ left: box.scrollWidth, behavior: "instant" });

      const distance = box.scrollLeft;

      box.scrollTo({ left: 0, behavior: "instant" });

      return distance;
    };

    const sideways = Math.max(...[root, panel].map((box) => (box ? scrollsSideways(box) : 0)));

    /** Pressing a control's label presses the control. */
    const isLabelOf = (target: Element, hit: Element) =>
      target instanceof HTMLButtonElement &&
      [...target.labels].some((label) => label.contains(hit));

    /** What a finger lands on this far above or below the middle of a control. */
    const isHitAt = (target: Element, offset: number) => {
      const { left, top, width, height } = target.getBoundingClientRect();
      const hit = document.elementFromPoint(left + width / 2, top + height / 2 + offset);

      return hit !== null && (target.contains(hit) || isLabelOf(target, hit));
    };

    const short = [...targets].filter(isShown).flatMap((target) => {
      const box = target.closest(".ui-box, .ui-choice") ?? target;
      const { height } = box.getBoundingClientRect();

      // Links within a sentence are as tall as their line.
      if (height >= 43.5 || getComputedStyle(target).display === "inline") return [];

      target.scrollIntoView({ block: "center" });

      const isCovered = !isHitAt(target, 0);
      const isTallEnough = isHitAt(target, -21) && isHitAt(target, 21);

      return isCovered || isTallEnough ? [] : [nameOf(target, `${Math.round(height)}px`)];
    });

    return { sideways, short, wide, clipped };
  }, CONTROLS);
}
