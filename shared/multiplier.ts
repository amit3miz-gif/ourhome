import { formatNumber } from "./ingredients.js";

// How much of a recipe to make: 1 is the recipe as written, and it changes in steps of a half.
export const MULTIPLIER_STEP = 0.5;
export const MIN_MULTIPLIER = 0.5;
export const MAX_MULTIPLIER = 10;

export function isMultiplier(value: unknown): value is number {
  return (
    typeof value === "number" &&
    value >= MIN_MULTIPLIER &&
    value <= MAX_MULTIPLIER &&
    Number.isInteger(value / MULTIPLIER_STEP)
  );
}

// "×2½"
export function formatMultiplier(multiplier: number): string {
  return `×${formatNumber(multiplier)}`;
}

const WORDS = new Map([
  [0.5, "חצי"],
  [1, "רגילה"],
  [2, "כפולה"],
  [3, "משולשת"],
]);

// In words for the common values, and otherwise like "×2½".
export function describeMultiplier(multiplier: number): string {
  return WORDS.get(multiplier) ?? formatMultiplier(multiplier);
}
