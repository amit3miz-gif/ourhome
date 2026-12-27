import { formatAmount, parseIngredient, plainQuotes, scaleIngredient, type Ingredient } from "../../shared/ingredients.js";
import type { RecipeMultiplier, ShoppingItem } from "./shopping.js";

// What the list shows: one item, or several items with the same name together.
export type ShoppingRow = { text: string; bought: boolean; items: ShoppingItem[] };

// The items with the amounts for the chosen quantity of each recipe. A recipe with no multiplier
// is made as written, and items added or edited by hand stay as they are.
export function scaleItems(items: ShoppingItem[], multipliers: RecipeMultiplier[]): ShoppingItem[] {
  return items.map((item) => {
    const recipe = multipliers.find(({ recipeId }) => recipeId === item.recipeId);
    if (!recipe || item.edited) return item;
    return { ...item, text: scaleIngredient(item.text, recipe.multiplier) };
  });
}

function mergedText(ingredients: Ingredient[]): string {
  const { name } = ingredients[0];
  // One total for each unit, in the order they appear. "undefined" is "no unit", as in "4 ביצים".
  const totals = new Map<string | undefined, number>();
  for (const { amount, unit } of ingredients) {
    if (amount !== undefined) totals.set(unit, (totals.get(unit) ?? 0) + amount);
  }
  const amounts = [...totals].map(([unit, amount]) => formatAmount(amount, unit));
  if (amounts.length === 0) return name;
  if (ingredients.some(({ amount }) => amount === undefined)) amounts.push("ללא כמות");
  return amounts.length === 1 ? `${amounts[0]} ${name}` : `${name}: ${amounts.join(" + ")}`;
}

// Items with the same name become one row, in the place of the first of them. Bought items
// are kept apart from the others, so a row that is not bought shows only what is still needed.
export function mergeItems(items: ShoppingItem[]): ShoppingRow[] {
  const groups = new Map<string, { items: ShoppingItem[]; ingredients: Ingredient[] }>();
  for (const item of items) {
    const ingredient = parseIngredient(item.text);
    const name = plainQuotes(ingredient.name).toLowerCase().replace(/[.,;:]+$/, "");
    const key = `${item.bought} ${name}`;
    const group = groups.get(key) ?? { items: [], ingredients: [] };
    group.items.push(item);
    group.ingredients.push(ingredient);
    groups.set(key, group);
  }
  return [...groups.values()].map((group) => ({
    // A single item is shown exactly as it was written.
    text: group.items.length === 1 ? group.items[0].text : mergedText(group.ingredients),
    bought: group.items[0].bought,
    items: group.items,
  }));
}
