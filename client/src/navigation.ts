import { CalendarDays, ChefHat, House, ShoppingCart, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { matchPath } from "react-router";

import HomePage from "./HomePage";
import RecipesPage from "./RecipesPage";
import SchedulePage from "./schedule/SchedulePage";
import ShoppingPage from "./shopping/ShoppingPage";

export type NavPage = {
  path: string;
  // In the menu and the browser tab.
  label: string;
  // The heading of the page.
  title: string;
  Icon: LucideIcon;
  Page: ComponentType;
};
// Opens in the menu to show its pages. It has no page of its own.
export type NavGroup = { label: string; Icon: LucideIcon; pages: NavPage[] };
export type NavItem = NavPage | NavGroup;

// The menu, in order, and the address of every page. A new page or group is added only here.
export const NAVIGATION: NavItem[] = [
  { path: "/", label: "בית", title: "הבית שלנו", Icon: House, Page: HomePage },
  { path: "/schedule", label: "לו״ז", title: "הלו״ז שלנו", Icon: CalendarDays, Page: SchedulePage },
  { path: "/recipes", label: "מתכונים", title: "המתכונים שלנו", Icon: ChefHat, Page: RecipesPage },
  { path: "/shopping", label: "קניות", title: "הקניות שלנו", Icon: ShoppingCart, Page: ShoppingPage },
];

// The page at an address, also inside a group, or undefined when there is none.
export function pageAt(pathname: string, items: NavItem[] = NAVIGATION): NavPage | undefined {
  return items
    .flatMap((item) => ("pages" in item ? item.pages : [item]))
    .find((page) => matchPath(page.path, pathname));
}
