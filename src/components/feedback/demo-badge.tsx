import { cn } from "cn";

/**
 * Unmissable label for demonstration records, so sample content is never
 * mistaken for real club information.
 */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-dashed border-crimson-400 bg-crimson-50 px-2.5 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.14em] text-crimson-700 uppercase",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-crimson-500" />
      Demonstration content
    </span>
  );
}
