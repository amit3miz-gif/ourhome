import { useState } from "react";

const remembered = new Map<string, unknown>();

// Like useState, but the value is still there when the user leaves the page and comes back.
// It is forgotten when the site is loaded again.
export function useRemembered<T>(key: string, initial: () => T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => (remembered.has(key) ? (remembered.get(key) as T) : initial()));

  function change(next: T) {
    remembered.set(key, next);
    setValue(next);
  }

  return [value, change];
}
