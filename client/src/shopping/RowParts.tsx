import { Pencil, Trash2 } from "lucide-react";

import { keepNumberOrder } from "../bidi";
import IconButton from "../IconButton";
import type { ShoppingItem } from "./types";

type Props = {
  items: ShoppingItem[];
  recipeNameOf: (item: ShoppingItem) => string | undefined;
  onEdit: (item: ShoppingItem) => void;
  onDelete: (item: ShoppingItem) => void;
};

// The items inside a merged row, each with its own buttons.
export default function RowParts({ items, recipeNameOf, onEdit, onDelete }: Props) {
  return (
    <ul className="shopping-list row-parts">
      {items.map((item) => (
        <li key={item.id} className="shopping-item">
          <span className="item-body">
            <span className="item-text">{keepNumberOrder(item.text)}</span>
            <small>{recipeNameOf(item) ?? "נוסף ידנית"}</small>
          </span>
          <IconButton
            icon={Pencil}
            label={`עריכה: ${item.text}`}
            className="secondary"
            onClick={() => onEdit(item)}
          />
          <IconButton
            icon={Trash2}
            label={`מחיקה: ${item.text}`}
            className="danger"
            onClick={() => onDelete(item)}
          />
        </li>
      ))}
    </ul>
  );
}
