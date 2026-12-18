import { cn } from "cn";

type CrownMarkProps = {
  className?: string;
  title?: string;
};

/**
 * A simplified crown glyph drawn from the crest, for decorative use (dividers,
 * watermarks, bullets). Inherits `currentColor`. Decorative unless titled.
 */
export function CrownMark({ className, title }: CrownMarkProps) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="currentColor"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d="M9 34 5.2 15.5a1 1 0 0 1 1.6-.97L19.6 24.6 31.1 6.4a1.05 1.05 0 0 1 1.8 0L44.4 24.6l12.8-10.07a1 1 0 0 1 1.6.97L55 34Z" />
      <circle cx="5" cy="11.5" r="3" />
      <circle cx="59" cy="11.5" r="3" />
      <circle cx="32" cy="3.4" r="3" />
      <rect x="8" y="37" width="48" height="4.5" rx="1.4" />
      <rect x="10" y="43.5" width="44" height="2.6" rx="1.3" opacity="0.7" />
    </svg>
  );
}
