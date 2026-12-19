import { cn } from "cn";
import { Crest } from "@/components/brand/crest";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { COMPETITION_KIND_LABELS } from "@/features/fixtures/presentation";
import type { CompetitionTable, StandingRow } from "@/features/fixtures/standings";
import { formatLongDate, toIsoString } from "@/lib/format";

type NumericColumn = {
  key: keyof Pick<StandingRow, "played" | "won" | "drawn" | "lost" | "goalsFor" | "goalsAgainst" | "goalDifference">;
  abbr: string;
  label: string;
  /** Hidden on narrow screens; goal difference still summarises them. */
  wideOnly?: boolean;
};

const COLUMNS: readonly NumericColumn[] = [
  { key: "played", abbr: "P", label: "Played" },
  { key: "won", abbr: "W", label: "Won" },
  { key: "drawn", abbr: "D", label: "Drawn" },
  { key: "lost", abbr: "L", label: "Lost" },
  { key: "goalsFor", abbr: "GF", label: "Goals for", wideOnly: true },
  { key: "goalsAgainst", abbr: "GA", label: "Goals against", wideOnly: true },
  { key: "goalDifference", abbr: "GD", label: "Goal difference" },
];

function formatCell(column: NumericColumn, row: StandingRow): string {
  const value = row[column.key];
  if (column.key !== "goalDifference" || value === 0) return String(value);
  // A true minus sign (U+2212) lines up with "+" in tabular figures.
  return value > 0 ? `+${value}` : `\u2212${Math.abs(value)}`;
}

const headCell = "px-2 py-3 font-display text-[0.68rem] font-semibold tracking-[0.12em] text-stone-600 uppercase";

/** One competition table, exactly as supplied, with the date it was correct on and its source. */
export function StandingsTable({ table }: { table: CompetitionTable }) {
  const { competition } = table;
  const headingId = `table-${competition.slug}-heading`;
  const title = [competition.name, competition.season].filter(Boolean).join(" ");
  const asOf = formatLongDate(table.asOf);
  const notes = table.rows.filter((row) => row.note);

  return (
    <section aria-labelledby={headingId} className="overflow-hidden rounded-[4px] border border-navy-950/10 bg-white">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-navy-950/10 px-5 py-6 sm:px-8">
        <div>
          <p className="eyebrow text-gold-700">{COMPETITION_KIND_LABELS[competition.kind]}</p>
          <h2 id={headingId} className="mt-2 font-display text-display-sm font-extrabold text-navy-950 uppercase">
            {title}
          </h2>
        </div>
        {table.isDemo ? <DemoBadge /> : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[21rem] text-sm text-navy-950 tabular">
          <caption className="sr-only">
            {title} table, correct on {asOf}
          </caption>
          <thead>
            <tr className="border-b border-navy-950/10">
              <th scope="col" className={cn(headCell, "w-12 pl-5 text-left sm:pl-8")}>
                <abbr title="Position" className="no-underline">
                  Pos
                </abbr>
              </th>
              <th scope="col" className={cn(headCell, "text-left")}>
                Team
              </th>
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(headCell, "text-right", column.wideOnly && "hidden sm:table-cell")}
                >
                  <abbr title={column.label} className="no-underline">
                    {column.abbr}
                  </abbr>
                </th>
              ))}
              <th scope="col" className={cn(headCell, "pr-5 text-right sm:pr-8")}>
                <abbr title="Points" className="no-underline">
                  Pts
                </abbr>
              </th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr
                key={row.teamName}
                className={cn("border-b border-navy-950/6 last:border-0", row.isGoldenQueens && "bg-gold-50")}
              >
                <td className="py-3.5 pl-5 font-display font-bold sm:pl-8">{row.position}</td>
                <th scope="row" className={cn("px-2 text-left", row.isGoldenQueens ? "font-bold" : "font-medium")}>
                  <span className="flex items-center gap-2.5">
                    {row.isGoldenQueens ? <Crest size={22} decorative /> : null}
                    {row.teamName}
                    {row.note ? (
                      <sup className="text-gold-700">
                        <span aria-hidden>*</span>
                        <span className="sr-only">(see note below the table)</span>
                      </sup>
                    ) : null}
                  </span>
                </th>
                {COLUMNS.map((column) => (
                  <td key={column.key} className={cn("px-2 text-right", column.wideOnly && "hidden sm:table-cell")}>
                    {formatCell(column, row)}
                  </td>
                ))}
                <td className="pr-5 text-right font-display font-extrabold sm:pr-8">{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 border-t border-navy-950/10 px-5 py-5 text-sm text-stone-600 sm:px-8">
        {notes.length ? (
          <ul className="space-y-1">
            {notes.map((row) => (
              <li key={row.teamName}>
                <span aria-hidden className="text-gold-700">
                  *{" "}
                </span>
                {row.teamName}: {row.note}
              </li>
            ))}
          </ul>
        ) : null}
        <p>
          Correct on <time dateTime={toIsoString(table.asOf)}>{asOf}</time>
          {table.source ? <>. Source: {table.source}</> : null}.
        </p>
      </div>
    </section>
  );
}
