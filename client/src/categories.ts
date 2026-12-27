import type { Recipe } from "./RecipesPage";

export const DEFAULT_CATEGORIES = ["חלבי", "בשרי", "פרווה", "לחמים", "יום יומי", "סלטים", "קינוחים"];
export const MAX_CATEGORY_LENGTH = 30;

const DEFAULT_COLORS: Record<string, string> = {
  חלבי: "blue",
  בשרי: "red",
  פרווה: "green",
  לחמים: "amber",
  "יום יומי": "purple",
  סלטים: "teal",
  קינוחים: "pink",
};
// Each one is a "color-..." class in App.css.
export const CATEGORY_COLORS = [...Object.values(DEFAULT_COLORS), "slate"];

const cleanName = (text: string) => text.trim().replace(/\s+/g, " ");

// A category that was added gets a color from its name, so it is the same everywhere without saving it.
export function categoryColor(category: string): string {
  const name = cleanName(category).toLowerCase();
  if (Object.hasOwn(DEFAULT_COLORS, name)) return DEFAULT_COLORS[name];
  let sum = 0;
  for (const letter of name) sum = (sum * 31 + letter.codePointAt(0)!) % 1_000_003;
  return CATEGORY_COLORS[sum % CATEGORY_COLORS.length];
}

// The categories the form offers: the default ones, then any other that a recipe already has.
export function allCategories(recipes: Recipe[]): string[] {
  const added = new Set(recipes.flatMap((recipe) => recipe.categories));
  DEFAULT_CATEGORIES.forEach((category) => added.delete(category));
  return [...DEFAULT_CATEGORIES, ...[...added].sort((a, b) => a.localeCompare(b, "he"))];
}

// Only the categories that have recipes.
export function usedCategories(recipes: Recipe[]): string[] {
  return allCategories(recipes).filter((category) =>
    recipes.some((recipe) => recipe.categories.includes(category)),
  );
}

// null means all the recipes.
export function filterByCategory(recipes: Recipe[], category: string | null): Recipe[] {
  return category === null ? recipes : recipes.filter((recipe) => recipe.categories.includes(category));
}

export type CategoryGroup = { category: string | null; recipes: Recipe[] };

// A recipe with two categories is in both groups. Recipes with none come last, under null.
export function groupByCategory(recipes: Recipe[]): CategoryGroup[] {
  const groups: CategoryGroup[] = usedCategories(recipes).map((category) => ({
    category,
    recipes: filterByCategory(recipes, category),
  }));
  const without = recipes.filter((recipe) => recipe.categories.length === 0);
  return without.length > 0 ? [...groups, { category: null, recipes: without }] : groups;
}

// Adds a typed category to the selected ones, using the spelling of an existing one if there is one.
export function addCategory(selected: string[], text: string, options: string[]): string[] {
  const clean = cleanName(text);
  if (!clean) return selected;
  const category =
    [...options, ...selected].find((option) => option.toLowerCase() === clean.toLowerCase()) ?? clean;
  return selected.includes(category) ? selected : [...selected, category];
}
