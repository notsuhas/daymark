import type { TDay } from "../calendar/dates";
import type { TDesign } from "../calendar/design";
import { paletteOf } from "../png/flat";
import { SceneWriter } from "./scene";

/** How many items fit in each buffer that `draw` takes, in order. The kernel checks the limits. */
const BUFFERS = [
  { name: "scene", type: Float64Array, length: 4096 },
  { name: "outlines", type: Uint8Array, length: 1 << 16 },
  { name: "palette", type: Uint8Array, length: 256 },
  { name: "cells", type: Float32Array, length: 2210 * 400 },
  { name: "levels", type: Uint8Array, length: 164_600 },
  { name: "edges", type: Uint32Array, length: 1600 },
  { name: "bands", type: BigUint64Array, length: 10_240 },
  { name: "out", type: Uint8Array, length: 1 << 20 },
] as const;
const ALIGNMENT = 16;

export type TDrawFlat = (design: TDesign, today: TDay) => Uint8Array<ArrayBuffer>;

/** Draws finished PNGs with the compiled kernel. They show the same picture as `renderFlat`. */
export function kernelOf(module: WebAssembly.Module): TDrawFlat {
  let ready: TDrawFlat | undefined;

  return (design, today) => {
    const draw = ready ?? start(module);

    // A failed call can leave half a drawing in memory, so only a finished one is used again.
    ready = undefined;

    const png = draw(design, today);

    ready = draw;

    return png;
  };
}

function start(module: WebAssembly.Module): TDrawFlat {
  const { exports } = new WebAssembly.Instance(module);
  const call = (name: string, ...values: number[]): number => {
    const entry = exports[name];

    if (typeof entry !== "function") throw new Error(`The kernel has no ${name}`);

    return Number(entry(...values)) >>> 0;
  };

  call("__wasm_call_ctors");

  const places = BUFFERS.map(({ name, type, length }) => {
    const at = call("blood_alloc", length * type.BYTES_PER_ELEMENT, ALIGNMENT);

    if (at === 0) throw new Error(`No memory for ${name}`);

    return { at, length };
  });
  const { memory } = exports;

  // Memory moves when it grows, so this comes after the last allocation.
  if (!(memory instanceof WebAssembly.Memory) || !(memory.buffer instanceof ArrayBuffer))
    throw new Error("The kernel has no memory");

  const { buffer } = memory;
  const [scene, outlines, palette, ...work] = places;
  const out = places.at(-1);

  if (!scene || !outlines || !palette || !out) throw new Error("The kernel has no buffers");

  const colors = new Uint8Array(buffer, palette.at, palette.length);
  const writer = new SceneWriter(
    new Float64Array(buffer, scene.at, scene.length),
    new Uint8Array(buffer, outlines.at, outlines.length),
  );

  return (design, today) => {
    const steps = paletteOf(design);

    writer.write(design, today);
    colors.set(steps);

    const inputs = [
      { at: scene.at, length: writer.length },
      { at: outlines.at, length: writer.outlineBytes },
      { at: palette.at, length: steps.length },
    ];
    const length = call(
      "draw",
      ...[...inputs, ...work].flatMap((place) => [place.at, place.length]),
    );

    return new Uint8Array(buffer, out.at, length).slice();
  };
}
