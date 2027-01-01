/** Collects what ffmpeg reads and does, and keeps the two in step. */
export class Graph {
  readonly inputs: string[][] = [];
  readonly steps: string[] = [];
  #top = "";

  read(...input: string[]): number {
    return this.inputs.push(input) - 1;
  }

  still(path: string, seconds: number): number {
    return this.read(..."-loop 1 -framerate 30 -t".split(" "), String(seconds), "-i", path);
  }

  /** Puts a layer over everything so far. */
  over(layer: string, place: string): void {
    const next = `over${this.steps.length}`;

    this.steps.push(`[${this.#top}][${layer}]overlay=${place}:eof_action=pass[${next}]`);
    this.#top = next;
  }

  start(layer: string): void {
    this.#top = layer;
  }

  get top(): string {
    return this.#top;
  }
}
