import { formatMultiplier } from "../../shared/multiplier";

// A small "(×2)", or nothing for the recipe as written.
export default function MultiplierHint({ multiplier }: { multiplier: number }) {
  if (multiplier === 1) return null;
  // <bdi> keeps the "×" before the number inside the Hebrew text.
  return <bdi className="multiplier-hint">({formatMultiplier(multiplier)})</bdi>;
}
