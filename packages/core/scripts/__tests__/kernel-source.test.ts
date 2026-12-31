import { expect, test } from "bun:test";

import { formatBlood, layoutProblems, problemsIn } from "../kernel-source";

const messages = (source: string) =>
  problemsIn(source).map(({ line, message }) => `${line} ${message}`);

test("formatting sets indentation from brackets and leaves text and comments alone", () => {
  const messy = [
    "",
    "fn  a(",
    "b: u64,  ",
    ") -> u64 {",
    "\tlet c = join(b, {",
    'put(b"  {(  ")   //  two  spaces } ',
    "})",
    "",
    "",
    "if c == '{' { c } else {",
    "b",
    "}",
    "}",
  ].join("\n");
  const tidy = `fn a(
    b: u64,
) -> u64 {
    let c = join(b, {
        put(b"  {(  ") //  two  spaces }
    })

    if c == '{' { c } else {
        b
    }
}
`;

  expect(formatBlood(messy)).toBe(tidy);
  expect(formatBlood(tidy)).toBe(tidy);
});

test("formatting refuses source it could break", () => {
  expect(() => formatBlood('let a = """\n  b\n"""')).toThrow("block strings");
  expect(() => formatBlood("fn a() { ) }")).toThrow("isn't open");
});

test("names follow Blood's casing", () => {
  expect(
    messages(`const small: u64 = 1
struct snake_type { badField: u64 }
fn BadName(_someArg: u64) { let camelCase = "notChecked: here" } // norHere: x`),
  ).toEqual([
    "1 small should be SCREAMING_SNAKE_CASE",
    "2 badField should be snake_case",
    "2 snake_type should be UpperCamel",
    "3 BadName should be snake_case",
    "3 camelCase should be snake_case",
    "3 _someArg should be snake_case",
  ]);
});

test("parameters have to be read, in one line or over many", () => {
  expect(
    messages(`priv fn one(a: u64, b: u64) -> u64 { a }
@export("two")
pub fn two(
    look: [f64],
    mut out: [u8],
    _unused: u64,
) -> u32 {
    if true { look[0] }
    0
}
fn three(out: u64) -> u64 { out }`),
  ).toEqual(["1 The parameter b is never read", "3 The parameter out is never read"]);
});

test("files stay short, narrow and few to a folder", () => {
  expect(messages("// a\n".repeat(250))).toEqual([]);
  expect(messages("// a\n".repeat(251))).toEqual(["251 Over 250 lines. Split it by topic"]);
  expect(messages(`// ${"a".repeat(98)}`)).toEqual(["1 Over 100 characters wide"]);

  const eight = Array.from({ length: 8 }, (_, index) => `tests/part_${index}.blood`);

  expect(layoutProblems(eight)).toEqual([]);
  expect(layoutProblems([...eight, "tests/Bad-Name.blood"])).toEqual([
    "tests/Bad-Name.blood should be named in snake_case",
    "tests has 9 files. Split it, 8 at most",
  ]);
});
