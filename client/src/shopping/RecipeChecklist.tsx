import { useState } from "react";

import QuantityPicker from "../QuantityPicker";
import type { Recipe } from "../RecipesPage";
import { multiplierOf, type ShoppingList } from "./types";

type Props = {
  recipes: Recipe[];
  list: ShoppingList;
  onToggle: (recipe: Recipe, checked: boolean) => void;
  // Resolves when the change was saved and the list was loaded again.
  onMultiplierChange: (recipe: Recipe, multiplier: number) => Promise<unknown>;
};

type SavedQuantityProps = {
  multiplier: number;
  label: string;
  onSave: (multiplier: number) => Promise<unknown>;
};

// Shows the clicked quantity right away, until the saved one arrives.
function SavedQuantity({ multiplier, label, onSave }: SavedQuantityProps) {
  const [clicked, setClicked] = useState<number | null>(null);

  async function choose(chosen: number) {
    setClicked(chosen);
    await onSave(chosen);
    // Not if there was another click in the meantime.
    setClicked((current) => (current === chosen ? null : current));
  }

  return <QuantityPicker multiplier={clicked ?? multiplier} label={label} onChange={choose} />;
}

export default function RecipeChecklist({ recipes, list, onToggle, onMultiplierChange }: Props) {
  if (recipes.length === 0) return <p className="note">אין עדיין מתכונים. אפשר להוסיף בעמוד "מתכונים".</p>;
  return (
    <ul className="recipe-checklist">
      {recipes.map((recipe) => {
        const checked = list.recipeIds.includes(recipe.id);
        return (
          <li key={recipe.id}>
            <label>
              <input type="checkbox" checked={checked} onChange={(e) => onToggle(recipe, e.target.checked)} />
              <span>{recipe.name}</span>
            </label>
            {checked && (
              <SavedQuantity
                multiplier={multiplierOf(list, recipe.id)}
                label={`כמות: ${recipe.name}`}
                onSave={(multiplier) => onMultiplierChange(recipe, multiplier)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
