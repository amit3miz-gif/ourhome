import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

import { keepNumberOrder } from "./bidi";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "title" | "children"> & {
  icon: LucideIcon;
  // Read by screen readers, and shown as the tooltip.
  label: string;
};

// A button with only an icon. The label is required, so it always has a name.
export default function IconButton({ icon: Icon, label, className = "", type = "button", ...rest }: Props) {
  return (
    <button
      {...rest}
      type={type}
      className={`icon-button ${className}`.trim()}
      aria-label={label}
      title={keepNumberOrder(label)}
    >
      <Icon aria-hidden />
    </button>
  );
}
