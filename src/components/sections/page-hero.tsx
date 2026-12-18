import type { ReactNode } from "react";
import { cn } from "cn";
import { ClubPhoto } from "@/components/media/club-photo";
import { TextReveal } from "@/components/motion/text-reveal";
import { CrownMark } from "@/components/brand/crown-mark";
import type { PhotoSlug } from "@/lib/photos";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

type PageHeroProps = {
  eyebrow: string;
  /** Headline lines; each animates in as its own masked line. */
  title: readonly string[];
  lead?: ReactNode;
  photo?: PhotoSlug;
  crumbs?: readonly Crumb[];
  children?: ReactNode;
  className?: string;
  /** Tall editorial hero vs compact utility hero (legal, search). */
  variant?: "feature" | "compact";
};

/**
 * Dark cinematic opener for every inner page. The header floats over it, so
 * the hero reserves header space at the top.
 */
export function PageHero({ eyebrow, title, lead, photo, crumbs, children, className, variant = "feature" }: PageHeroProps) {
  const feature = variant === "feature";
  return (
    <section
      className={cn(
        "surface-dark grain relative isolate overflow-hidden bg-navy-950 text-ivory-50",
        feature ? "min-h-[min(78svh,46rem)]" : "",
        className,
      )}
    >
      {photo ? (
        <div className="absolute inset-0 -z-10">
          <ClubPhoto slug={photo} sizes="100vw" priority className="animate-ken-burns opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-950/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/60" />
        </div>
      ) : (
        <CrownMark className="pointer-events-none absolute -right-24 -bottom-20 -z-10 w-[34rem] text-white/[0.03]" />
      )}

      <div
        className={cn(
          "relative z-10 container-site flex flex-col justify-end pt-[calc(var(--header-h)+3.5rem)]",
          feature ? "min-h-[min(78svh,46rem)] pb-16 md:pb-24" : "pb-14 md:pb-20",
        )}
      >
        {crumbs?.length ? <Breadcrumbs items={crumbs} className="mb-8" /> : null}
        <p className="eyebrow flex items-center gap-3 text-gold-300">
          <span aria-hidden className="rule-gold w-8" />
          {eyebrow}
        </p>
        <h1 className={cn("mt-6 font-extrabold uppercase", feature ? "text-display-xl" : "text-display-lg")}>
          <TextReveal
            lines={title.map((text, i) => ({ text, className: i % 2 === 1 ? "text-gold-300" : undefined }))}
            immediate
          />
        </h1>
        {lead ? <div className="mt-8 max-w-2xl animate-fade text-lead text-navy-100 [animation-delay:400ms]">{lead}</div> : null}
        {children}
      </div>
    </section>
  );
}
