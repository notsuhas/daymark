import { daysInMonth, yearOf, type TDay } from "../calendar/dates";
import { activeDesign, progressOf, type IProgress } from "../calendar/progress";
import { labelsOf } from "../drawing/labels";
import type { IKernel, IStripRows } from "../kernel/kernel";
import { assemblePng, CHUNK, type ISlice } from "../png/assemble";
import type { IQuote } from "../text/quotes";
import type { IPack } from "./format";
import { inkOf, type IBand, type ILook, type IStripPlan } from "./plan";

export { readPack } from "./format";

const FEBRUARY = 1;

export interface IPhotoTools {
  kernel: IKernel;
  /** Undoes the browser's deflate, and fails unless the result has this length. */
  inflate: (deflated: Uint8Array, length: number) => Uint8Array;
}

export function composePhoto(
  pack: IPack,
  today: TDay,
  tools: IPhotoTools,
  quote?: IQuote,
): Uint8Array[] {
  const design = activeDesign(pack.design, today);
  const look = pack.plan.looks[design === pack.design ? 0 : 1];

  if (!look) throw new Error("The photo has no plan for this day");

  const isCommon = daysInMonth(yearOf(today), FEBRUARY) === 28;
  const progress = progressOf(design, today);
  const labels = labelsOf(design, today, look.layout, quote).map(({ line, spans }) => ({
    line: inkOf(line),
    spans,
  }));

  const slices = look.bands.map((band): ISlice => {
    if (band.strip)
      return stripSlice(pack, look, { band, strip: band.strip, isCommon, progress }, tools);

    const label = band.kind === "text" && labels.find(({ line }) => line.y === band.y);

    return label
      ? tools.kernel.drawText(design, label, stored(pack, band, 0))
      : stored(pack, band, 0);
  });

  return assemblePng({ width: design.w, height: design.h, colorType: 2 }, slices);
}

function stored(pack: IPack, band: IBand, version: number): ISlice {
  const slice = pack.slices[band.first + version * band.step];

  if (!slice) throw new Error("The photo is missing a band");

  return slice;
}

interface IStripDay {
  band: IBand;
  strip: IStripPlan;
  isCommon: boolean;
  progress: IProgress;
}

function stripSlice(
  pack: IPack,
  { design, layout }: ILook,
  { band, strip: { leap, common, isShared, hasBare }, isCommon, progress }: IStripDay,
  { kernel, inflate }: IPhotoTools,
): ISlice {
  const { current, lived } = progress;
  const { pitch } = layout;
  const { runs } = isCommon ? common : leap;
  const skipped = isCommon && !isShared ? leap.runs.length + 1 : 0;
  let livedRuns = 0;

  while (isLived(runs[livedRuns], lived)) livedRuns++;

  const ahead = stored(pack, band, skipped + livedRuns);
  const run = runs[livedRuns];

  // Blocks fill up in order, so today's mark can only be in the first one that isn't lived.
  if (!run || current === undefined || current < run.index) return ahead;

  const rowsOf = ({ chunk, rawLength }: ISlice) =>
    inflate(chunk.subarray(CHUNK.data, -4), rawLength);
  const x = run.x + (current - run.index) * pitch;
  const copies: IStripRows["copies"] = [];

  // Filtered marks never touch the edge of their cell, so both sides of a cut are the bare photo.
  if (x > run.x) {
    const filled = stored(pack, band, skipped + livedRuns + 1);

    copies.push({ from: rowsOf(filled), left: run.x, right: x });
  }

  if (hasBare) {
    const marked = leap.runs.length + 1 + (isShared ? 0 : common.runs.length + 1);
    const bare = stored(pack, band, marked);

    copies.push({ from: rowsOf(bare), left: x, right: x + pitch });
  }

  return kernel.drawMark(design, { x, pitch }, { rows: rowsOf(ahead), adler: ahead.adler, copies });
}

function isLived(run: { index: number; count: number } | undefined, lived: number): boolean {
  return !!run && run.index + run.count <= lived;
}
