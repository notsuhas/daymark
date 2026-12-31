// The format and the rules for Blood source that Blood 0.0.28 has no tool for.
const INDENT = 4;
const MAX_WIDTH = 100;
const MAX_LINES = 250;
const MAX_FILES = 8;
const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
const SNAKE = /^_?[a-z][a-z0-9_]*$/;
const CAMEL = /^[A-Z][A-Za-z0-9]*$/;
const SCREAMING = /^[A-Z][A-Z0-9_]*$/;

interface IProblem {
  line: number;
  message: string;
}

/** Splits a line into code, text in quotes and a comment. */
function piecesOf(line: string): string[] {
  return line.match(/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'|[^"'/]+|./g) ?? [];
}

/** The same line with its text in quotes and its comment taken out. */
function codeOf(line: string): string {
  return piecesOf(line)
    .map((piece) => (piece.startsWith("//") ? "" : /^["']./.test(piece) ? '""' : piece))
    .join("");
}

function tidy(line: string): string {
  return piecesOf(line.trim())
    .map((piece) => (/^(\/\/|["'].)/.test(piece) ? piece : piece.replace(/\s+/g, " ")))
    .join("");
}

/** Sets the indentation from the brackets, and cleans up spaces and blank lines. */
export function formatBlood(source: string): string {
  if (source.includes('"""')) throw new Error("The formatter doesn't know block strings yet");

  const open: { bracket: string; indent: number }[] = [];
  const lines: string[] = [];

  for (const raw of source.split(/\r?\n/)) {
    const line = tidy(raw);
    const code = codeOf(line);
    const closers = /^[)\]}]*/.exec(code)?.[0].length ?? 0;
    const inner = open.at(-1);
    const outer = closers > 0 ? open.at(-closers) : undefined;
    const indent = outer ? outer.indent : inner ? inner.indent + INDENT : 0;

    for (const character of code) {
      if ("([{".includes(character)) open.push({ bracket: character, indent });
      else if (PAIRS[character] && open.pop()?.bracket !== PAIRS[character])
        throw new Error(`Line ${lines.length + 1} closes a bracket that isn't open`);
    }

    if (line || (lines.length > 0 && lines.at(-1) !== ""))
      lines.push(line && " ".repeat(indent) + line);
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

function namesIn(code: string): [name: string, wanted: RegExp, style: string][] {
  const all = (pattern: RegExp, wanted: RegExp, style: string) =>
    [...code.matchAll(pattern)].map(([, name = ""]): [string, RegExp, string] => [
      name,
      wanted,
      style,
    ]);

  return [
    ...all(/\b(?:fn|let|for)\s+(?:mut\s+)?(?:[A-Z]\w*\.)?(\w+)/g, SNAKE, "snake_case"),
    ...all(/(?<!\bconst\s+)\b([A-Za-z_]\w*)\s*:/g, SNAKE, "snake_case"),
    ...all(/\b(?:struct|enum|trait|service|layer)\s+(\w+)/g, CAMEL, "UpperCamel"),
    ...all(/\bconst\s+(\w+)/g, SCREAMING, "SCREAMING_SNAKE_CASE"),
  ];
}

/** Blood reports locals that are never read, but not parameters. */
function unusedParameters(lines: string[]): IProblem[] {
  const problems: IProblem[] = [];

  for (const [index, line] of lines.entries()) {
    if (!/^(?:(?:pub|priv) )?fn /.test(line)) continue;

    const length = lines.slice(index).findIndex((later) => /^(?:\}|\S.*\}$)/.test(later)) + 1;
    const text = lines.slice(index, index + length).join("\n");
    const end = text.search(/\)(?: -> [^{]+)? \{/);

    for (const [, name = ""] of text.slice(0, end).matchAll(/(\w+):/g)) {
      const isUsed = new RegExp(`\\b${name}\\b`).test(text.slice(end));

      if (!isUsed && !name.startsWith("_"))
        problems.push({ line: index + 1, message: `The parameter ${name} is never read` });
    }
  }

  return problems;
}

export function problemsIn(source: string): IProblem[] {
  const lines = source.trimEnd().split("\n");
  const code = lines.map(codeOf);
  const problems = unusedParameters(code);

  if (lines.length > MAX_LINES)
    problems.push({ line: MAX_LINES + 1, message: `Over ${MAX_LINES} lines. Split it by topic` });

  for (const [index, line] of lines.entries()) {
    if (line.length > MAX_WIDTH)
      problems.push({ line: index + 1, message: `Over ${MAX_WIDTH} characters wide` });

    for (const [name, wanted, style] of namesIn(code[index] ?? ""))
      if (!wanted.test(name))
        problems.push({ line: index + 1, message: `${name} should be ${style}` });
  }

  return problems.toSorted((a, b) => a.line - b.line);
}

/** Checks file names and how many files share a folder. Paths are relative to the kernel. */
export function layoutProblems(paths: string[]): string[] {
  const counts = new Map<string, number>();

  for (const path of paths) {
    const folder = path.split("/").slice(0, -1).join("/") || ".";

    counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }

  return [
    ...paths
      .filter((path) => !/^(?:[a-z0-9_]+\/)*[a-z0-9_]+\.blood$/.test(path))
      .map((path) => `${path} should be named in snake_case`),
    ...[...counts]
      .filter(([, count]) => count > MAX_FILES)
      .map(([folder, count]) => `${folder} has ${count} files. Split it, ${MAX_FILES} at most`),
  ];
}
