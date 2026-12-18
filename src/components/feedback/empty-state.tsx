import type { ReactNode } from "react";
import { cn } from "cn";
import { CrownMark } from "@/components/brand/crown-mark";

type EmptyStateProps = {
  title: string;
  description: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
  /** Visual weight: a framed panel, or a quiet inline message. */
  variant?: "panel" | "inline";
};

/**
 * Honest, elegant placeholder for information the club has not published yet.
 * Used instead of inventing fixtures, players, sponsors or statistics.
 */
export function EmptyState({ title, description, action, icon, className, variant = "panel" }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        "relative flex flex-col items-center overflow-hidden text-center",
        variant === "panel" && "rounded-[4px] border border-dashed border-border px-6 py-16 sm:px-12",
        variant === "inline" && "py-10",
        className,
      )}
    >
      <div className="mb-6 text-gold-600 on-dark:text-gold-400">
        {icon ?? <CrownMark className="h-8 w-11" />}
      </div>
      <p className="font-display text-xl font-bold tracking-tight uppercase">{title}</p>
      <div className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</div>
      {action ? <div className="mt-8">{action}</div> : null}
    </div>
  );
}
