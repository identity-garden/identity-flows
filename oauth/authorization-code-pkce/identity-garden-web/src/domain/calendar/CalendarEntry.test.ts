import { describe, expect, it } from "vitest";

import { CalendarTimeRange } from "./CalendarEntry";

describe("CalendarTimeRange", () => {
  it("rejects an end before the start", () => {
    expect(() => new CalendarTimeRange(
      new Date("2026-08-10T10:00:00Z"),
      new Date("2026-08-10T09:59:00Z"),
    )).toThrow("Calendar entry end must be after its start");
  });
});
