import { describe, expect, test } from "bun:test";

import { designFromQuery, designToQuery } from "../design";
import { design } from "../../testing/support";

const read = (query: string) => designFromQuery(new URLSearchParams(query));

describe("links", () => {
  test("survive a round trip", () => {
    const original = design(
      "cal=goal&title=Café & bar&from=2026-01-01&to=2026-02-01&tz=Asia/Kolkata",
    );

    expect(read(designToQuery(original).toString())).toEqual({ ok: true, design: original });
  });

  test("from before clocks and widgets describe a regular clock and no widgets", () => {
    expect(design("cal=year")).toMatchObject({ clock: "regular", stretch: 100, widgets: "none" });
  });

  test.each([
    ["", "cal"],
    ["cal=life&w=400&h=868", "born"],
    ["cal=life&born=2026-02-30&w=400&h=868", "born"],
    ["cal=year&w=99999&h=99999", "w"],
    ["cal=year&w=800&h=600", "h"],
    ["cal=year&w=400&h=868&tz=Mars/Base", "tz"],
    ["cal=year&w=400&h=868&clock=huge", "clock"],
    ["cal=year&w=400&h=868&clock=tall&stretch=101", "stretch"],
    ["cal=year&w=400&h=868&widgets=left", "widgets"],
    ["cal=year&w=400&h=868&ground=red", "ground"],
    ["cal=goal&title=語&from=2026-01-01&to=2026-02-01&w=400&h=868", "title"],
    ["cal=goal&title=Back&from=2026-02-01&to=2026-01-01&w=400&h=868", "to"],
    ["cal=goal&title=Long&from=2000-01-01&to=2026-01-01&w=400&h=868", "to"],
  ])("reject %p and name the field", (query, field) => {
    expect(read(query)).toMatchObject({ ok: false, field });
  });
});
