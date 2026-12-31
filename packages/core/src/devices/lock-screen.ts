import type { TDesign } from "../calendar/design";

/** Shares of the screen's height. */
export interface IArea {
  top: number;
  bottom: number;
}

export interface ILockScreen {
  /** The digits themselves, from the top of the tallest to the bottom of the lowest. */
  clock: IArea;
  widgets: IArea | undefined;
  /** Where the grid can go without touching anything the phone draws. */
  free: IArea;
}

/**
 * Measured on an iPhone 17 simulator with iOS 26.5 (402 x 874 pt), from locked 3x screenshots for
 * the digits and from the accessibility frames for the widget rows. The torch is from the
 * wallpaper editor, because the simulator's lock screen hides it. The small clock is estimated from
 * a 9to5Mac photo of iOS 27, and the widgets under it from the gap under a regular clock.
 */
const CLOCK = {
  small: { top: 0.1, bottom: 0.118 },
  regular: { top: 0.133, bottom: 0.235 },
  tallest: 0.539,
};
const WIDGETS = {
  small: { top: 0.135, bottom: 0.217 },
  regular: { top: 0.245, bottom: 0.327 },
  bottom: { top: 0.779, bottom: 0.862 },
};
/** Where the grid starts and ends in each case. The torch starts at 0.876. */
const FREE = { top: 0.27, underSmall: 0.15, underTallest: 0.57, bottom: 0.86 };
/** Between the widgets and the grid, on either side of it. */
const GAP = 0.035;

type TLockScreenChoices = Pick<TDesign, "clock" | "stretch" | "widgets">;

export function lockScreenOf(design: TLockScreenChoices): ILockScreen {
  const { clock, widgets } = design;
  const pull = clock === "tall" ? design.stretch / 100 : 0;
  const size = clock === "small" ? "small" : "regular";
  const digits = {
    top: CLOCK[size].top,
    bottom: CLOCK[size].bottom + (CLOCK.tallest - CLOCK.regular.bottom) * pull,
  };
  const top = size === "small" ? FREE.underSmall : FREE.top + (FREE.underTallest - FREE.top) * pull;

  if (widgets === "none") {
    return { clock: digits, widgets: undefined, free: { top, bottom: FREE.bottom } };
  }

  // iOS moves widgets to the bottom as soon as the clock is stretched, so there's no third place.
  if (widgets === "bottom" || pull > 0) {
    return {
      clock: digits,
      widgets: WIDGETS.bottom,
      free: { top, bottom: WIDGETS.bottom.top - GAP },
    };
  }

  const row = WIDGETS[size];

  return {
    clock: digits,
    widgets: row,
    free: { top: row.bottom + GAP, bottom: FREE.bottom },
  };
}
