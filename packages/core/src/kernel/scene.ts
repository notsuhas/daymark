import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { fillGaps, sceneOf } from "../drawing/bands";
import { colorOf, type ILabel } from "../drawing/labels";
import { PALETTE_OFFSET, type ISegment } from "../drawing/marks";
import type { IQuote } from "../text/quotes";
import { placeText } from "../text/text";

/** The same numbers as in `kernel/draw.blood`. */
const BAND = { blank: 0, strip: 1, repeat: 2, text: 3 };
export const MARK = { stroke: 0, square: 1, diamond: 2, dot: 3 };
const STATE = { lived: 0, today: 1, ahead: 2 };
const encoder = new TextEncoder();

/** Describes a wallpaper to the kernel as a list of numbers, plus the outlines of its letters. */
export class SceneWriter {
  length = 0;
  outlineBytes = 0;

  constructor(
    private readonly scene: Float64Array<ArrayBuffer>,
    private readonly outlines: Uint8Array<ArrayBuffer>,
  ) {}

  write(design: TDesign, today: TDay, quote: IQuote | undefined) {
    const { labels, strips, pitch } = sceneOf(design, today, quote);
    const texts = labels.map((label) => ({ y: label.line.y, height: label.line.height, label }));
    const marks = strips.map((strip) => ({ ...strip, height: pitch }));
    const bands = fillGaps([...texts, ...marks], design.h);
    const drawn = new Map<string, number>();

    this.clear();
    this.put(design.w, design.h, pitch, MARK[design.mark], design.now === "outline" ? 1 : 0);
    this.put(bands.length);

    for (const [index, band] of bands.entries()) {
      if ("label" in band) {
        this.put(BAND.text);
        this.text(band.label, design.w);
      } else if ("segments" in band) {
        const first = drawn.get(band.key);

        if (first === undefined) this.strip(band.segments);
        else this.put(BAND.repeat, first);

        drawn.set(band.key, first ?? index);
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

  private strip(segments: readonly ISegment[]) {
    this.put(BAND.strip, segments.length);

    for (const { x, count, state } of segments) this.put(x, count, STATE[state]);
  }

  private text({ line, text }: ILabel, width: number) {
    const { glyphs, baseline, size, left, right } = placeText(text, width, line);

    this.put(line.height, baseline, size, left, right, PALETTE_OFFSET[colorOf(line)]);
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
