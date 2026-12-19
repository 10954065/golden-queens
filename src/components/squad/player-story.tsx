import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Reveal } from "@/components/motion/reveal";
import type { PlayerMatchStats, PlayerProfile } from "@/features/players/repository";
import { toParagraphs } from "@/lib/text";

function MatchRecord({ stats }: { stats: PlayerMatchStats }) {
  const items = [
    { label: "Goals", value: stats.goals },
    { label: "Yellow cards", value: stats.yellowCards },
    { label: "Red cards", value: stats.redCards },
  ];
  return (
    <section aria-labelledby="match-record-heading" className="surface-dark rounded-[4px] bg-navy-950 p-8 text-ivory-50">
      <h2 id="match-record-heading" className="eyebrow text-gold-300">
        Match record
      </h2>
      <dl className="mt-6 grid grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse gap-1">
            <dt className="text-xs text-navy-200">{item.label}</dt>
            <dd className="font-display text-5xl leading-none font-extrabold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-xs leading-relaxed text-navy-200">
        Counted from completed matches the club has published.
      </p>
    </section>
  );
}

/**
 * Biography, football background and development focus, each shown only when
 * the club has written it. Plain text, rendered as paragraphs.
 */
export function PlayerStory({ player, stats }: { player: PlayerProfile; stats: PlayerMatchStats | null }) {
  const sections = [
    { id: "biography", title: "Biography", text: player.bio },
    { id: "background", title: "Football background", text: player.footballBackground },
    { id: "development", title: "Development", text: player.developmentFocus },
  ]
    .map((section) => ({ ...section, paragraphs: toParagraphs(section.text) }))
    .filter((section) => section.paragraphs.length > 0);

  return (
    <div className="bg-ivory-50 py-section">
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="space-y-14 lg:col-span-7">
          {sections.length ? (
            sections.map((section) => (
              <section key={section.id} aria-labelledby={`${section.id}-heading`}>
                <Reveal>
                  <h2
                    id={`${section.id}-heading`}
                    className="font-display text-display-sm font-extrabold text-navy-950 uppercase"
                  >
                    {section.title}
                  </h2>
                  <div className="mt-6 max-w-2xl space-y-5 text-lg leading-relaxed text-stone-700">
                    {section.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </Reveal>
              </section>
            ))
          ) : (
            <EmptyState
              title="Profile in progress"
              description={`The club will add more about ${player.firstName} to this profile soon.`}
            />
          )}
        </div>

        <aside aria-label="Profile summary" className="space-y-8 lg:col-span-4 lg:col-start-9">
          {stats ? <MatchRecord stats={stats} /> : null}
          <Link
            href="/team"
            className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
          >
            <ArrowLeft aria-hidden className="size-4 text-gold-700 transition-transform group-hover:-translate-x-1" />
            <span className="link-underline">Back to the squad</span>
          </Link>
        </aside>
      </div>
    </div>
  );
}
