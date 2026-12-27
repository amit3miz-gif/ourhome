import {
  describeMultiplier,
  MAX_MULTIPLIER,
  MIN_MULTIPLIER,
  MULTIPLIER_STEP,
} from "../../shared/multiplier";

type Props = {
  multiplier: number;
  // For screen readers, when there are several of these on the page.
  label: string;
  onChange: (multiplier: number) => void;
};

export default function QuantityPicker({ multiplier, label, onChange }: Props) {
  return (
    <div className="quantity" role="group" aria-label={label}>
      <span>כמות:</span>
      <button
        type="button"
        aria-label="פחות"
        disabled={multiplier <= MIN_MULTIPLIER}
        onClick={() => onChange(multiplier - MULTIPLIER_STEP)}
      >
        −
      </button>
      {/* <bdi> keeps "×2½" in this order inside the Hebrew text. */}
      <bdi className="quantity-value" aria-live="polite">
        {describeMultiplier(multiplier)}
      </bdi>
      <button
        type="button"
        aria-label="יותר"
        disabled={multiplier >= MAX_MULTIPLIER}
        onClick={() => onChange(multiplier + MULTIPLIER_STEP)}
      >
        +
      </button>
    </div>
  );
}
