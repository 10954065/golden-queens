import { Suspense, type ReactNode } from "react";
import { cn } from "cn";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { foundingMilestone } from "@/content/club";
import { getClubMilestones } from "@/features/club/queries";
import { formatMilestoneDate, toMilestoneDateTime } from "@/lib/format";

type EntryProps = {
  dateLabel: string;
  dateTime?: string;
  title: string;
  children?: ReactNode;
  badge?: ReactNode;
  variant?: "milestone" | "next";
};

function TimelineEntry({ dateLabel, dateTime, title, children, badge, variant = "milestone" }: EntryProps) {
  const isNext = variant === "next";
  return (
    <Reveal
      as={isNext ? "div" : "li"}
      className={cn(
        "relative grid gap-3 pl-10 md:grid-cols-[11rem_1fr] md:gap-14 md:pl-0",
        isNext ? undefined : "pb-14",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1.5 left-0 size-3.5 rounded-full md:left-[calc(11rem+1.75rem-0.4375rem)]",
          isNext ? "border-2 border-dashed border-gold-600 bg-ivory-50" : "bg-gold-500 ring-4 ring-gold-500/20",
        )}
      />
      <p
        className={cn(
          "font-athletic text-3xl leading-none font-extrabold md:text-right md:text-4xl",
          isNext ? "text-stone-400" : "text-navy-950",
        )}
      >
        {dateTime ? <time dateTime={dateTime}>{dateLabel}</time> : dateLabel}
      </p>
      <div>
        {badge}
        <h3
          className={cn(
            "font-display text-xl font-extrabold tracking-tight uppercase",
            isNext ? "text-stone-500" : "text-navy-950",
            badge ? "mt-3" : undefined,
          )}
        >
          {title}
        </h3>
        {children ? <div className="mt-3 max-w-2xl leading-relaxed text-stone-600">{children}</div> : null}
      </div>
    </Reveal>
  );
}

/** Published milestones after the founding, streamed from the database. */
async function ConfirmedMilestones() {
  const milestones = await getClubMilestones();
  return milestones.map((milestone) => (
    <TimelineEntry
      key={milestone.id}
      dateLabel={formatMilestoneDate(milestone.year, milestone.month)}
      dateTime={toMilestoneDateTime(milestone.year, milestone.month)}
      title={milestone.title}
      badge={milestone.isDemo ? <DemoBadge /> : undefined}
    >
      {milestone.summary ? <p>{milestone.summary}</p> : null}
    </TimelineEntry>
  ));
}

/**
 * Editorial timeline beginning in 2026. Only confirmed milestones appear: the
 * founding (from the official backstory) and entries the club publishes.
 */
export function ClubTimeline() {
  return (
    <section id="journey" aria-labelledby="journey-heading" className="bg-ivory-50 py-section">
      <div className="container-site">
        <SectionHeading
          id="journey-heading"
          eyebrow="Our journey"
          title={
            <>
              The story <span className="text-crimson-600">so far</span>
            </>
          }
          lead="Golden Queens is a young club. Its timeline records confirmed milestones only, and it grows as the story unfolds."
        />

        <div className="relative mt-16">
          <span
            aria-hidden
            className="absolute top-2 bottom-2 left-[0.4375rem] w-px bg-linear-to-b from-gold-500 via-gold-500/40 to-transparent md:left-[calc(11rem+1.75rem)]"
          />
          <ol className="relative">
            <TimelineEntry
              dateLabel={String(foundingMilestone.year)}
              dateTime={String(foundingMilestone.year)}
              title={foundingMilestone.title}
            >
              <p>{foundingMilestone.summary}</p>
            </TimelineEntry>
            <Suspense fallback={null}>
              <ConfirmedMilestones />
            </Suspense>
          </ol>
          {/* Outside the list: it is a placeholder, not a milestone. */}
          <TimelineEntry dateLabel="Next" title="The next chapter" variant="next">
            <p>New milestones will be added here as they are confirmed.</p>
          </TimelineEntry>
        </div>
      </div>
    </section>
  );
}
