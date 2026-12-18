import type { ReactNode } from "react";
import { cn } from "cn";
import { Reveal } from "@/components/motion/reveal";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "start" | "center";
  /** Heading level; defaults to h2. */
  as?: "h1" | "h2" | "h3";
  id?: string;
  size?: "lg" | "md" | "sm";
  className?: string;
  /** Optional trailing slot (e.g. a "View all" link) aligned to the title baseline. */
  action?: ReactNode;
};

const sizes = {
  lg: "text-display-lg",
  md: "text-display-md",
  sm: "text-display-sm",
} as const;

/**
 * Standard section opener: gold-ruled eyebrow, a heavy Sora headline and an
 * optional lead paragraph. Colours follow the surrounding surface.
 */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "start",
  as: Heading = "h2",
  id,
  size = "md",
  className,
  action,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-6",
        action && !centered && "md:flex-row md:items-end md:justify-between",
        centered && "items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-3xl", centered && "mx-auto")}>
        {eyebrow ? (
          <p className={cn("eyebrow flex items-center gap-3 text-gold-700 on-dark:text-gold-300", centered && "justify-center")}>
            <span aria-hidden className="rule-gold w-8" />
            {eyebrow}
          </p>
        ) : null}
        <Heading id={id} className={cn("mt-5 font-extrabold uppercase", sizes[size])}>
          {title}
        </Heading>
        {lead ? (
          <p className={cn("mt-6 max-w-2xl text-lead text-muted-foreground", centered && "mx-auto")}>{lead}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}
