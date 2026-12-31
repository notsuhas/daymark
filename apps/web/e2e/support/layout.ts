/// <reference lib="dom" />
import type { Page } from "@playwright/test";

interface ILayoutProblems {
  sideways: number;
  short: string[];
  clipped: string[];
}

const CONTROLS = "button, a[href], input, select, textarea, summary, [role=option]";

/** Measures the page as it is drawn. Text only screen readers get is left out. */
export function layoutProblems(page: Page): Promise<ILayoutProblems> {
  return page.evaluate((controls) => {
    const root = document.documentElement;
    const nameOf = (element: Element, detail: string) =>
      `${element.tagName.toLowerCase()}.${element.className} "${element.textContent.trim().slice(0, 40)}" ${detail}`;

    const isShown = (element: Element) => {
      const { width, height } = element.getBoundingClientRect();

      return element.checkVisibility({ visibilityProperty: true }) && width > 1 && height > 1;
    };

    /** A radio or switch is pressed through the label around it. */
    const targetOf = (control: Element) =>
      control.matches("[type=radio], [type=checkbox], [type=file]")
        ? (control.closest("label") ?? control)
        : control;

    const targets = new Set([...document.querySelectorAll(controls)].map(targetOf));
    const short = [...targets].filter(isShown).flatMap((target) => {
      const { height } = target.getBoundingClientRect();

      return height < 43.5 ? [nameOf(target, `${Math.round(height)}px`)] : [];
    });

    const hasText = (element: Element) =>
      [...element.childNodes].some((node) => node.nodeType === 3 && node.nodeValue?.trim());

    /** A row made for swiping keeps some of its items past the edge. */
    const isInSwipeRow = (element: Element) => {
      for (let box = element.parentElement; box && box !== document.body; box = box.parentElement) {
        const isRow = ["auto", "scroll"].includes(getComputedStyle(box).overflowX);

        if (isRow && box.scrollWidth > box.clientWidth) return true;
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

          if (position === "fixed") break;
        }

        return [];
      });

    return { sideways: root.scrollWidth - root.clientWidth, short, clipped };
  }, CONTROLS);
}
