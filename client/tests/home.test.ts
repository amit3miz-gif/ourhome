import { describe, expect, it } from "vitest";

import { describeLeftToBuy, itemsOn } from "../src/home";
import type { ScheduleOccurrence } from "../src/schedule/types";
import type { ShoppingRow } from "../src/shopping/types";

const occurrence = (title: string, date: string): ScheduleOccurrence => ({
  id: title,
  title,
  date,
  startDate: date,
  type: "task",
  assignee: "me",
  repeat: "none",
  done: false,
});
const row = (text: string, bought = false): ShoppingRow => ({ text, bought, items: [] });

describe("home page", () => {
  it("shows only the items of the day, in the order of the server", () => {
    const items = [
      occurrence("אתמול", "2026-12-26"),
      occurrence("בוקר", "2026-12-27"),
      occurrence("ערב", "2026-12-27"),
      occurrence("מחר", "2026-12-28"),
    ];
    expect(itemsOn("2026-12-27", items).map((item) => item.title)).toEqual(["בוקר", "ערב"]);
    expect(itemsOn("2026-12-29", items)).toEqual([]);
  });

  it("counts the rows that were not bought yet", () => {
    expect(describeLeftToBuy([row("חלב"), row("ביצים"), row("לחם", true)])).toBe("נשארו 2 פריטים לקנות");
    expect(describeLeftToBuy([row("חלב"), row("לחם", true)])).toBe("נשאר פריט אחד לקנות");
    expect(describeLeftToBuy([row("לחם", true)])).toBe("אין מה לקנות.");
    expect(describeLeftToBuy([])).toBe("אין מה לקנות.");
  });
});
