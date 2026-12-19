import Link from "next/link";
import { cn } from "cn";

const TABS = [
  { key: "fixtures", label: "Fixtures", href: "/fixtures" },
  { key: "results", label: "Results", href: "/fixtures/results" },
  { key: "tables", label: "Tables", href: "/fixtures/tables" },
] as const;

export type MatchCentreTab = (typeof TABS)[number]["key"];

/** Section navigation for the match centre: each tab is its own page and URL. */
export function MatchCentreNav({ current }: { current: MatchCentreTab }) {
  return (
    <nav aria-label="Match centre" className="border-b border-navy-950/10 bg-ivory-50">
      <ul className="container-site -mb-px flex gap-8 overflow-x-auto scrollbar-none">
        {TABS.map((tab) => {
          const active = tab.key === current;
          return (
            <li key={tab.key}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex border-b-2 py-5 font-display text-sm font-semibold tracking-[0.14em] uppercase transition-colors duration-200",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-500",
                  active ? "border-gold-500 text-navy-950" : "border-transparent text-stone-600 hover:text-navy-950",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
