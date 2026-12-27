import { describe, expect, it } from "vitest";

import { keepNumberOrder, removeMarks } from "../src/bidi";

describe("keepNumberOrder", () => {
  it("puts marks around every number with a fraction", () => {
    expect(keepNumberOrder("קמח: 1½ כוסות + 2¼ כפות")).toBe(
      "קמח: \u200E1½\u200E כוסות + \u200E2¼\u200E כפות",
    );
  });

  it.each(["4 ביצים", "½ כוס סוכר", "1.5 ליטר חלב", "מלח"])("does not change '%s'", (text) => {
    expect(keepNumberOrder(text)).toBe(text);
  });

  it("can be undone before saving", () => {
    expect(removeMarks(keepNumberOrder("16½ עגבניות"))).toBe("16½ עגבניות");
  });
});
