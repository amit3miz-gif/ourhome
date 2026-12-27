import { Check, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { MAX_INSTRUCTIONS_LENGTH } from "../../shared/instructions";
import { addCategory } from "./categories";
import CategoryPicker from "./CategoryPicker";
import type { Recipe } from "./RecipesPage";

type Props = {
  // The recipe being edited, or null when the form adds a new one.
  editing: Recipe | null;
  categoryOptions: string[];
  // Resolves to an error message, or null when the recipe was saved.
  onSave: (fields: Omit<Recipe, "id">) => Promise<string | null>;
  onCancel: () => void;
};

export default function RecipeForm({ editing, categoryOptions, onSave, onCancel }: Props) {
  const [name, setName] = useState(editing?.name ?? "");
  const [prepTime, setPrepTime] = useState(editing?.prepTimeMinutes?.toString() ?? "");
  const [ingredientsText, setIngredientsText] = useState(editing?.ingredients.join("\n") ?? "");
  const [instructions, setInstructions] = useState(editing?.instructions ?? "");
  const [categories, setCategories] = useState(editing?.categories ?? []);
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    // Checked here and not with maxLength, which cuts a long pasted text without saying so.
    const length = instructions.trim().length;
    if (length > MAX_INSTRUCTIONS_LENGTH) {
      const [max, actual] = [MAX_INSTRUCTIONS_LENGTH, length].map((count) => count.toLocaleString("he"));
      setError(`אופן ההכנה ארוך מדי: אפשר עד ${max} תווים, ויש ${actual}.`);
      return;
    }
    // One ingredient per line in the text box.
    const ingredients = ingredientsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    // Prep time is optional: JSON.stringify leaves out undefined fields.
    const prepTimeMinutes = prepTime === "" ? undefined : Number(prepTime);
    // A category that was typed but not added yet is saved too.
    const allSelected = addCategory(categories, newCategory, categoryOptions);
    setError((await onSave({ name, ingredients, instructions, prepTimeMinutes, categories: allSelected })) ?? "");
  }

  return (
    <form onSubmit={submit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="שם המתכון"
        aria-label="שם המתכון"
      />
      <input
        type="number"
        min={1}
        step={1}
        value={prepTime}
        onChange={(e) => setPrepTime(e.target.value)}
        placeholder="זמן הכנה בדקות (לא חובה)"
        aria-label="זמן הכנה בדקות"
      />
      <textarea
        value={ingredientsText}
        onChange={(e) => setIngredientsText(e.target.value)}
        placeholder={"מצרך בכל שורה, למשל:\n4 ביצים\n6 עגבניות"}
        aria-label="מצרכים, אחד בכל שורה"
        rows={5}
      />
      <textarea
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        placeholder={"אופן הכנה (לא חובה), שלב בכל שורה, למשל:\nלטגן את הבצל עד הזהבה\nלהוסיף עגבניות ולבשל 10 דקות"}
        aria-label="אופן הכנה, שלב בכל שורה (לא חובה)"
        rows={8}
      />
      <CategoryPicker
        options={categoryOptions}
        selected={categories}
        onChange={setCategories}
        newCategory={newCategory}
        onNewCategoryChange={setNewCategory}
      />
      <div className="actions">
        <button type="submit">
          {editing ? <Check aria-hidden /> : <Plus aria-hidden />}
          {editing ? "שמירה" : "הוספת מתכון"}
        </button>
        <button type="button" className="secondary" onClick={onCancel}>
          ביטול
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
