/** How many items fit in each buffer. The kernel checks these limits. */
const BUFFERS = {
  scene: { type: Float64Array, length: 32_768 },
  outlines: { type: Uint8Array, length: 1 << 17 },
  palette: { type: Uint8Array, length: 768 },
  look: { type: Float64Array, length: 11 },
  cells: { type: Float32Array, length: 2210 * 400 },
  levels: { type: Uint8Array, length: 244_600 },
  edges: { type: Uint32Array, length: 800 },
  bands: { type: BigUint64Array, length: 10_240 },
  out: { type: Uint8Array, length: 1 << 20 },
  /** A band of a photo, and the rows to copy into it. The largest ones are under 1.8 MB. */
  chunk: { type: Uint8Array, length: 1_801_000 },
  other: { type: Uint8Array, length: 1_800_000 },
};
const ALIGNMENT = 16;

type TName = keyof typeof BUFFERS;
/** A buffer, and how much of it is in use when that isn't all of it. */
type TPart = TName | [name: TName, used: number] | number;

interface IMemory {
  numbers: (name: "scene" | "look") => Float64Array<ArrayBuffer>;
  bytes: (name: "outlines" | "palette" | "out" | "chunk" | "other") => Uint8Array<ArrayBuffer>;
  /** Calls a function of the kernel that takes these buffers and numbers. */
  call: (name: string, ...parts: TPart[]) => number;
}

/** Starts the compiled kernel and gives it all the memory it will need. */
export function startKernel(module: WebAssembly.Module): IMemory {
  const { exports } = new WebAssembly.Instance(module);
  const run = (name: string, ...values: number[]): number => {
    const entry = exports[name];

    if (typeof entry !== "function") throw new Error(`The kernel has no ${name}`);

    return Number(entry(...values)) >>> 0;
  };

  run("__wasm_call_ctors");

  const place = (name: TName) => {
    const { type, length } = BUFFERS[name];
    const at = run("blood_alloc", length * type.BYTES_PER_ELEMENT, ALIGNMENT);

    if (at === 0) throw new Error(`No memory for ${name}`);

    return at;
  };
  const places: Record<TName, number> = {
    scene: place("scene"),
    outlines: place("outlines"),
    palette: place("palette"),
    look: place("look"),
    cells: place("cells"),
    levels: place("levels"),
    edges: place("edges"),
    bands: place("bands"),
    out: place("out"),
    chunk: place("chunk"),
    other: place("other"),
  };
  const { memory } = exports;

  // Memory moves when it grows, so this comes after the last allocation.
  if (!(memory instanceof WebAssembly.Memory) || !(memory.buffer instanceof ArrayBuffer))
    throw new Error("The kernel has no memory");

  const { buffer } = memory;

  return {
    numbers: (name) => new Float64Array(buffer, places[name], BUFFERS[name].length),
    bytes: (name) => new Uint8Array(buffer, places[name], BUFFERS[name].length),
    call: (name, ...parts) =>
      run(
        name,
        ...parts.flatMap((part) => {
          if (typeof part === "number") return [part];

          const [buffered, used] = typeof part === "string" ? [part, undefined] : part;

          return [places[buffered], used ?? BUFFERS[buffered].length];
        }),
      ),
  };
}
