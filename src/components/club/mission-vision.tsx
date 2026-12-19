import { CrownMark } from "@/components/brand/crown-mark";
import { Reveal } from "@/components/motion/reveal";
import { mission, vision } from "@/content/club";

const statements = [
  { id: "mission-heading", label: "Our mission", text: mission, note: "Our purpose" },
  { id: "vision-heading", label: "Our vision", text: vision, note: "A long-term vision" },
] as const;

/** Mission and vision side by side on a midnight surface. */
export function MissionVision() {
  return (
    <section
      id="mission"
      aria-labelledby="mission-heading vision-heading"
      className="surface-dark grain relative isolate overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(55%_65%_at_15%_20%,rgb(251_197_22/0.08),transparent_70%)]"
      />
      <CrownMark className="pointer-events-none absolute -bottom-26 -left-24 -z-10 w-136 text-white/3" />

      <div className="container-site grid gap-14 lg:grid-cols-2 lg:gap-0">
        {statements.map((statement, index) => (
          <Reveal
            key={statement.id}
            delay={index * 0.12}
            className={index === 1 ? "lg:border-l lg:border-white/12 lg:pl-16" : "lg:pr-16"}
          >
            <p className="eyebrow flex items-center gap-3 text-gold-300">
              <span aria-hidden className="rule-gold w-8" />
              {statement.note}
            </p>
            <h2 id={statement.id} className="mt-6 font-display text-display-sm font-extrabold uppercase">
              {statement.label}
            </h2>
            <p className="mt-8 font-serif text-[clamp(1.6rem,1.2rem+1.3vw,2.4rem)] leading-[1.2] text-ivory-50">
              {statement.text}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
