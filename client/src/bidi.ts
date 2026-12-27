// In Hebrew text the browser shows "1½" with the fraction on the wrong side of the number.
// An invisible left-to-right mark on both sides keeps them in order.
const MARK = "\u200E";

// For showing text. The marks should not be saved.
export function keepNumberOrder(text: string): string {
  return text.replace(/\d+[½¼¾⅓⅔]/g, `${MARK}$&${MARK}`);
}

export function removeMarks(text: string): string {
  return text.replace(/\u200E/g, "");
}
