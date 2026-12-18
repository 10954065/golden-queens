import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";

export type Crumb = { label: string; href?: string };

/** Accessible breadcrumb trail (structured data is emitted separately in JSON-LD). */
export function Breadcrumbs({ items, className }: { items: readonly Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ivory-50/60">
        <li>
          <Link href="/" className="hover:text-ivory-50">
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              <ChevronRight aria-hidden className="size-3 opacity-50" />
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-ivory-50">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn(last && "text-ivory-50/85")}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
