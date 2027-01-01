import { formatDay } from "@daymark/core";
import { afterEach, expect, setSystemTime, test } from "bun:test";

import { design } from "../../../../../packages/core/src/testing/support";
import { todayFor } from "../responses";

afterEach(() => setSystemTime());

test("a phone whose clock is a little ahead gets the new day at midnight", () => {
  const today = () => formatDay(todayFor(design("cal=year&tz=Asia/Kolkata")));

  setSystemTime(new Date("2026-12-31T23:59:30+05:30"));
  expect(today()).toBe("2027-01-01");

  setSystemTime(new Date("2026-12-31T23:58:30+05:30"));
  expect(today()).toBe("2026-12-31");
});
