import { describe, expect, it } from "vitest";

import { hasAmount, scaleIngredient } from "../../shared/ingredients.js";
import { describeMultiplier, formatMultiplier, isMultiplier } from "../../shared/multiplier.js";
import { scaleItems } from "../src/ingredients.js";

describe("scaleIngredient", () => {
  it.each([
    // text, multiplier, result
    ["4 ביצים", 1.5, "6 ביצים"],
    ["4 ביצים", 0.5, "2 ביצים"],
    ["שתי ביצים", 2.5, "5 ביצים"],
    ["1 כוס סוכר", 1.5, "1½ כוסות סוכר"],
    ["3 כוסות קמח", 1.5, "4½ כוסות קמח"],
    // Fractions in the recipe.
    ["חצי כוס סוכר", 2, "1 כוס סוכר"],
    ["חצי כוס סוכר", 0.5, "¼ כוס סוכר"],
    ["1/2 כפית מלח", 1.5, "¾ כפית מלח"],
    ["1½ כוסות מים", 2, "3 כוסות מים"],
    ["⅓ כוס שמן", 2, "⅔ כוס שמן"],
    ["⅓ כוס שמן", 3, "1 כוס שמן"],
    ["1.5 ליטר חלב", 2, "3 ליטר חלב"],
    // Rounding.
    ["1 כוס שמן", 1 / 3, "⅓ כוס שמן"],
    ["⅓ כוס שמן", 0.5, "0.17 כוס שמן"],
    ["333 גרם קמח", 0.5, "167 גרם קמח"],
    ["125 מ״ל שמנת", 1.5, "188 מ״ל שמנת"],
    ["5 גרם שמרים", 0.5, "2½ גרם שמרים"],
    ["¼ כפית קינמון", 0.01, "0.003 כפית קינמון"],
    // No amount written before the unit, or a short unit.
    ["כוס סוכר", 2, "2 כוסות סוכר"],
    ['2 ק"ג תפוחי אדמה', 0.5, "1 קילו תפוחי אדמה"],
  ])("multiplies '%s' by %d", (text, multiplier, expected) => {
    expect(scaleIngredient(text, multiplier)).toBe(expected);
    expect(hasAmount(text)).toBe(true);
  });

  it.each(["מלח לפי הטעם", "מלח", "חלב 3%", "2-3 עגבניות", "קמח 200 גרם"])(
    "leaves '%s' as it is, and says it has no amount",
    (text) => {
      expect(scaleIngredient(text, 1.5)).toBe(text);
      expect(hasAmount(text)).toBe(false);
    },
  );

  it.each(["חצי  כוס סוכר", "0.333 כוס שמן", "4 ביצים"])("does not touch '%s' at ×1", (text) => {
    expect(scaleIngredient(text, 1)).toBe(text);
  });
});

describe("multiplier", () => {
  it.each([
    [0.5, "חצי", "×½"],
    [1, "רגילה", "×1"],
    [1.5, "×1½", "×1½"],
    [2, "כפולה", "×2"],
    [2.5, "×2½", "×2½"],
    [3, "משולשת", "×3"],
    [4, "×4", "×4"],
    [10, "×10", "×10"],
  ])("shows %d as '%s'", (multiplier, words, sign) => {
    expect(describeMultiplier(multiplier)).toBe(words);
    expect(formatMultiplier(multiplier)).toBe(sign);
    expect(isMultiplier(multiplier)).toBe(true);
  });

  it.each([0, 0.25, 1.2, 10.5, -1, NaN, Infinity, "2", null, undefined])("does not accept %s", (value) => {
    expect(isMultiplier(value)).toBe(false);
  });
});

describe("scaleItems", () => {
  const item = { id: "1", text: "4 ביצים", bought: false };
  const multipliers = [{ recipeId: "a", multiplier: 1.5 }];

  it("multiplies only the items of a recipe that has a multiplier", () => {
    const items = [{ ...item, recipeId: "a" }, { ...item, recipeId: "b" }, item];
    expect(scaleItems(items, multipliers).map(({ text }) => text)).toEqual(["6 ביצים", "4 ביצים", "4 ביצים"]);
  });

  it("does not multiply an edited item", () => {
    const edited = { ...item, recipeId: "a", edited: true };
    expect(scaleItems([edited], multipliers)).toEqual([edited]);
  });
});
