import { Wallet } from "lucide-react";
import { describe, expect, it } from "vitest";

import { NAVIGATION, pageAt, type NavItem } from "../src/navigation";

describe("navigation", () => {
  it("has home first, then the schedule, recipes and shopping", () => {
    expect(NAVIGATION.map((item) => item.label)).toEqual(["בית", "לו״ז", "מתכונים", "קניות"]);
  });

  it("finds the page of an address", () => {
    expect(pageAt("/")?.label).toBe("בית");
    expect(pageAt("/recipes")?.label).toBe("מתכונים");
    expect(pageAt("/recipes/")?.label).toBe("מתכונים");
  });

  it("finds no page for an unknown address", () => {
    expect(pageAt("/nothing")).toBeUndefined();
    expect(pageAt("/recipes/5")).toBeUndefined();
  });

  it("finds a page inside a group", () => {
    const Page = () => null;
    const expenses = { path: "/money/expenses", label: "הוצאות", title: "הוצאות", Icon: Wallet, Page };
    const items: NavItem[] = [...NAVIGATION, { label: "כספים", Icon: Wallet, pages: [expenses] }];
    expect(pageAt("/money/expenses", items)).toBe(expenses);
    expect(pageAt("/money", items)).toBeUndefined();
  });
});
