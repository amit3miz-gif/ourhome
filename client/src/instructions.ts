// "1. " or "2) " that was typed before a step. Not the start of an amount like "1.5".
const TYPED_NUMBER = /^\d{1,2}[.)]\s*(?!\d)/;

// Every non-empty line is one step. The list adds its own numbers, so typed ones are left out.
export function toSteps(instructions: string): string[] {
  return instructions
    .split("\n")
    .map((line) => line.trim().replace(TYPED_NUMBER, "").trim())
    .filter(Boolean);
}
