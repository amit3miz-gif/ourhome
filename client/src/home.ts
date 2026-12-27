import type { ScheduleOccurrence } from "./schedule/types";
import type { ShoppingRow } from "./shopping/types";

// The server already sorts each day by time.
export function itemsOn(date: string, items: ScheduleOccurrence[]): ScheduleOccurrence[] {
  return items.filter((item) => item.date === date);
}

// Counts the rows as they are shown in the list, where items with the same name are one row.
export function describeLeftToBuy(rows: ShoppingRow[]): string {
  const left = rows.filter((row) => !row.bought).length;
  if (left === 0) return "אין מה לקנות.";
  return left === 1 ? "נשאר פריט אחד לקנות" : `נשארו ${left} פריטים לקנות`;
}
