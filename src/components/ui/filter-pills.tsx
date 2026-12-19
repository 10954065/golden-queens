import { cn } from "cn";

export type FilterOption<T extends string> = { value: T; label: string; count?: number };

/**
 * Native radios styled as pills: arrow keys, labels and form semantics come
 * for free. Used by the squad and fixture filters.
 */
export function FilterPills<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-semibold tracking-[0.12em] uppercase transition-colors duration-200",
              "border-navy-950/15 text-navy-900 hover:border-navy-950/40",
              "has-checked:border-navy-950 has-checked:bg-navy-950 has-checked:text-ivory-50",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-500",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
            {option.count != null ? (
              <span className="tabular-nums opacity-60">
                <span className="sr-only">(</span>
                {option.count}
                <span className="sr-only">)</span>
              </span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
