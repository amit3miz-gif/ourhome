import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  addCategory,
  allCategories,
  CATEGORY_COLORS,
  categoryColor,
  DEFAULT_CATEGORIES,
  filterByCategory,
  groupByCategory,
  usedCategories,
} from "../src/categories";

const recipe = (name: string, ...categories: string[]) => ({ id: name, name, ingredients: ["מלח"], categories });

const cake = recipe("עוגת גבינה", "קינוחים", "חלבי");
const salad = recipe("סלט", "סלטים");
const soup = recipe("מרק");
const birthday = recipe("עוגת שוקולד", "קינוחים", "ימי הולדת");
const recipes = [cake, salad, soup, birthday];

describe("category colors", () => {
  it("gives every default category its own color", () => {
    expect(new Set(DEFAULT_CATEGORIES.map(categoryColor)).size).toBe(DEFAULT_CATEGORIES.length);
    expect(categoryColor("חלבי")).toBe("blue");
    expect(categoryColor("קינוחים")).toBe("pink");
  });

  it("gives an added category a color from the same set", () => {
    const added = ["ימי הולדת", "אירוח", "BBQ", "constructor", "", "🍕"];
    for (const name of added) expect(CATEGORY_COLORS).toContain(categoryColor(name));
    // Not all the same one.
    expect(new Set(added.map(categoryColor)).size).toBeGreaterThan(1);
  });

  it("always gives the same name the same color", () => {
    // The exact color, so a change here that would recolor saved categories is noticed.
    expect(categoryColor("ימי הולדת")).toBe("green");
    expect(categoryColor("  ימי   הולדת ")).toBe(categoryColor("ימי הולדת"));
    expect(categoryColor("BBQ")).toBe(categoryColor("bbq"));
  });

  it("has both colors of every name in the design files", () => {
    const tokens = readFileSync(new URL("../src/tokens.css", import.meta.url), "utf8");
    const styles = readFileSync(new URL("../src/App.css", import.meta.url), "utf8");
    for (const color of CATEGORY_COLORS) {
      expect(tokens).toContain(`--tag-${color}:`);
      expect(tokens).toContain(`--tag-${color}-text:`);
      expect(styles).toContain(`.color-${color} {`);
    }
  });
});

describe("categories", () => {
  it("offers the default categories, and then the ones that were added", () => {
    expect(allCategories([])).toEqual(DEFAULT_CATEGORIES);
    expect(allCategories([...recipes, recipe("פיצה", "אירוח")])).toEqual([
      ...DEFAULT_CATEGORIES,
      "אירוח",
      "ימי הולדת",
    ]);
  });

  it("lists only the categories that have recipes", () => {
    expect(usedCategories(recipes)).toEqual(["חלבי", "סלטים", "קינוחים", "ימי הולדת"]);
    expect(usedCategories([soup])).toEqual([]);
  });

  it("filters by one category, or shows all", () => {
    expect(filterByCategory(recipes, "קינוחים")).toEqual([cake, birthday]);
    expect(filterByCategory(recipes, null)).toEqual(recipes);
  });

  it("groups a recipe under each of its categories, and the rest last", () => {
    expect(groupByCategory(recipes)).toEqual([
      { category: "חלבי", recipes: [cake] },
      { category: "סלטים", recipes: [salad] },
      { category: "קינוחים", recipes: [cake, birthday] },
      { category: "ימי הולדת", recipes: [birthday] },
      { category: null, recipes: [soup] },
    ]);
  });

  it("has no group without a category when every recipe has one", () => {
    expect(groupByCategory([salad])).toEqual([{ category: "סלטים", recipes: [salad] }]);
    expect(groupByCategory([])).toEqual([]);
  });

  it("adds a typed category once, and ignores empty text", () => {
    expect(addCategory(["חלבי"], "  ימי   הולדת ", DEFAULT_CATEGORIES)).toEqual(["חלבי", "ימי הולדת"]);
    expect(addCategory(["חלבי"], " חלבי ", DEFAULT_CATEGORIES)).toEqual(["חלבי"]);
    expect(addCategory(["חלבי"], "  ", DEFAULT_CATEGORIES)).toEqual(["חלבי"]);
    expect(addCategory([], "bbq", ["BBQ"])).toEqual(["BBQ"]);
  });
});
