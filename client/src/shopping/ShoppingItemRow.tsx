import { Pencil, Trash2 } from "lucide-react";
import { Fragment } from "react";

import { keepNumberOrder } from "../bidi";
import IconButton from "../IconButton";
import MultiplierHint from "../MultiplierHint";
import type { ShoppingRow } from "./types";

type Props = {
  row: ShoppingRow;
  // The recipes the row came from.
  recipes: { id: string; name: string; multiplier: number }[];
  onToggleBought: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ShoppingItemRow({ row, recipes, onToggleBought, onEdit, onDelete }: Props) {
  return (
    <li className={row.bought ? "shopping-item bought" : "shopping-item"}>
      <label>
        <input type="checkbox" checked={row.bought} onChange={onToggleBought} />
        <span className="item-body">
          <span className="item-text">{keepNumberOrder(row.text)}</span>
          {recipes.length > 0 && (
            <small>
              {recipes.map(({ id, name, multiplier }, index) => (
                <Fragment key={id}>
                  {index > 0 && " · "}
                  {name} <MultiplierHint multiplier={multiplier} />
                </Fragment>
              ))}
            </small>
          )}
        </span>
      </label>
      <IconButton icon={Pencil} label={`עריכה: ${row.text}`} className="secondary" onClick={onEdit} />
      <IconButton icon={Trash2} label={`מחיקה: ${row.text}`} className="danger" onClick={onDelete} />
    </li>
  );
}
