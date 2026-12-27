export type ShoppingItem = {
  id: string;
  text: string;
  bought: boolean;
  recipeId?: string; // only on items that came from a recipe
  edited?: boolean; // the text was changed in the list, so it is no longer scaled
};

// One line in the list: an item, or several items with the same name that the server merged.
export type ShoppingRow = { text: string; bought: boolean; items: ShoppingItem[] };

// How much of a recipe to make this week: 2 is twice the recipe as written.
export type RecipeMultiplier = { recipeId: string; multiplier: number };

// recipeIds are the recipes checked for this week. The amounts in the rows are
// already multiplied. A checked recipe with no multiplier is made as written.
export type ShoppingList = { recipeIds: string[]; multipliers: RecipeMultiplier[]; rows: ShoppingRow[] };

export function multiplierOf(list: ShoppingList, recipeId: string): number {
  return list.multipliers.find((other) => other.recipeId === recipeId)?.multiplier ?? 1;
}
