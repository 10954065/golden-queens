import { cn } from "cn";

/**
 * Unmissable label for demonstration records, so sample content is never
 * mistaken for real club information. `compact` shortens the visible label to
 * "Demo" on small screens (for narrow cards); assistive technology always hears
 * the full label.
 */
export function DemoBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-dashed border-crimson-400 bg-crimson-50 px-2.5 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.14em] text-crimson-700 uppercase",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-crimson-500" />
      {compact ? (
        <>
          <span aria-hidden className="sm:hidden">
            Demo
          </span>
          <span className="max-sm:sr-only">Demonstration content</span>
        </>
      ) : (
        "Demonstration content"
      )}
    </span>
  );
}
