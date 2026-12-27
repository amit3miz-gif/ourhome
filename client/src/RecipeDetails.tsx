import { useState } from "react";

import { hasAmount, scaleIngredient } from "../../shared/ingredients";
import { keepNumberOrder } from "./bidi";
import CategoryTags from "./CategoryTags";
import { toSteps } from "./instructions";
import MultiplierHint from "./MultiplierHint";
import QuantityPicker from "./QuantityPicker";
import type { Recipe } from "./RecipesPage";

export default function RecipeDetails({ recipe }: { recipe: Recipe }) {
  // Only for this popup; the saved recipe does not change.
  const [multiplier, setMultiplier] = useState(1);
  const steps = toSteps(recipe.instructions ?? "");

  return (
    <>
      <CategoryTags categories={recipe.categories} />
      {recipe.prepTimeMinutes !== undefined && <p>זמן הכנה: {recipe.prepTimeMinutes} דק׳</p>}
      <QuantityPicker multiplier={multiplier} label="כמות" onChange={setMultiplier} />
      <h3>מצרכים</h3>
      <ul>
        {recipe.ingredients.map((ingredient, index) => (
          <li key={index}>
            {keepNumberOrder(scaleIngredient(ingredient, multiplier))}{" "}
            {!hasAmount(ingredient) && <MultiplierHint multiplier={multiplier} />}
          </li>
        ))}
      </ul>
      {steps.length > 0 && (
        <>
          <h3>אופן הכנה</h3>
          <ol className="steps">
            {steps.map((step, index) => (
              <li key={index}>{keepNumberOrder(step)}</li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
