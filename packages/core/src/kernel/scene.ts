import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { fillGaps, sceneOf, type IDaily } from "../drawing/bands";
import type { ILabel } from "../drawing/labels";
import { INK } from "../drawing/inks";
import type { ISegment } from "../drawing/marks";
import { LEVELS } from "../drawing/stencils";
import { placeText } from "../text/text";

/** The same numbers as in `kernel/draw.blood`. */
const BAND = { blank: 0, strip: 1, repeat: 2, text: 3, sky: 4 };
const encoder = new TextEncoder();

/** Describes a wallpaper to the kernel as a list of numbers, plus the outlines of its letters. */
export class SceneWriter {
  length = 0;
  outlineBytes = 0;

  constructor(
    private readonly scene: Float64Array<ArrayBuffer>,
    private readonly outlines: Uint8Array<ArrayBuffer>,
  ) {}

  write(design: TDesign, today: TDay, daily: IDaily) {
    const { labels, strips, pitch, sky } = sceneOf(design, today, daily);
    const texts = labels.map((label) => ({ y: label.line.y, height: label.line.height, label }));
    const marks = strips.map((strip) => ({ y: strip.y, height: pitch, strip }));
    const dots = sky?.pitch ?? 0;
    const nights = (sky?.rows ?? []).map(({ y, segments }) => ({
      y,
      height: dots,
      night: segments,
    }));
    const bands = fillGaps([...texts, ...marks, ...nights], design.h);
    const drawn = new Map<string, number>();

    this.clear();
    this.put(design.w, design.h, pitch, bands.length, dots);

    for (const [index, band] of bands.entries()) {
      if ("label" in band) {
        this.put(BAND.text);
        this.text(band.label, design.w);
      } else if ("strip" in band) {
        const first = drawn.get(band.strip.key);

        if (first === undefined) this.strip(BAND.strip, band.strip.segments);
        else this.put(BAND.repeat, first);

        drawn.set(band.strip.key, first ?? index);
      } else if ("night" in band) {
        this.strip(BAND.sky, band.night);
      } else {
        this.put(BAND.blank, band.height);
      }
    }
  }

  /** Describes one line of text on its own. */
  writeText(label: ILabel, width: number) {
    this.clear();
    this.text(label, width);
  }

  private clear() {
    this.length = 0;
    this.outlineBytes = 0;
  }

  private put(...values: number[]) {
    if (this.length + values.length > this.scene.length) throw new Error("The scene is too long");

    for (const value of values) this.scene[this.length++] = value;
  }

  private strip(kind: number, segments: readonly ISegment[]) {
    this.put(kind, segments.length);

    for (const { x, count, ink, isToday } of segments)
      this.put(x, count, ink * LEVELS, isToday ? 1 : 0);
  }

  private text({ line, spans: [first, second] }: ILabel, width: number) {
    const texts = [first.text, second?.text] as const;
    const { glyphs, baseline, size, left, right, split } = placeText(texts, width, line);

    this.put(line.height, baseline, size, left, right);
    this.put(INK[first.color] * LEVELS, split, INK[(second ?? first).color] * LEVELS);
    this.put(glyphs.length);

    for (const { x, outline } of glyphs) {
      const start = this.outlineBytes;
      const { read, written } = encoder.encodeInto(outline, this.outlines.subarray(start));

      if (read < outline.length) throw new Error("The outlines are too long");

      this.outlineBytes += written;
      this.put(x, start, this.outlineBytes);
    }
  }
}
