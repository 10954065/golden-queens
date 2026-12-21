import { Info } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { applicationNotes, applicationSteps } from "@/content/academy";

/** How an application is handled, and what every family should know first. */
export function ApplicationSteps() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="bg-white py-section">
      <div className="container-site">
        <SectionHeading
          id="how-it-works-heading"
          eyebrow="Applications"
          title={
            <>
              How applications <span className="text-crimson-600">work</span>
            </>
          }
          lead="What happens after you send the form, and what every family should know before starting."
        />

        <ol className="mt-14 grid gap-px overflow-hidden rounded-[4px] bg-navy-950/10 md:grid-cols-3">
          {applicationSteps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 0.08} className="bg-ivory-50 p-7 sm:p-9">
              <span
                aria-hidden
                className="tabular font-display text-5xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_var(--color-navy-900)]"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-display text-xl font-extrabold tracking-tight text-navy-950 uppercase">
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-stone-600">{step.body}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-6 flex gap-3 rounded-[4px] border-l-2 border-gold-500 bg-ivory-100 px-5 py-4">
          <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-700" />
          <p className="font-semibold text-navy-950">Submitting an application does not guarantee selection.</p>
        </Reveal>

        <dl className="mt-14 grid gap-8 sm:grid-cols-3">
          {applicationNotes.map((note) => (
            <div key={note.title} className="border-t-2 border-navy-950 pt-5">
              <dt className="font-display text-sm font-bold tracking-[0.12em] text-navy-950 uppercase">{note.title}</dt>
              <dd className="mt-2 leading-relaxed text-stone-600">{note.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
