import type { ReactNode } from "react";

interface FormSectionProps {
  /** The form's id prefix; the heading id is `${idPrefix}-step-${step}`. */
  idPrefix: string;
  step: number;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

/** A numbered group of questions in a long public form. */
export function FormSection({ idPrefix, step, title, intro, children }: FormSectionProps) {
  const headingId = `${idPrefix}-step-${step}`;
  return (
    <section aria-labelledby={headingId} className="border-t border-navy-950/10 pt-8 first:border-t-0 first:pt-0">
      <h3 id={headingId} className="flex items-baseline gap-3 font-display text-xl font-extrabold tracking-tight text-navy-950 uppercase">
        <span aria-hidden className="tabular text-base text-gold-700">
          {String(step).padStart(2, "0")}
        </span>
        {title}
      </h3>
      {intro ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">{intro}</p> : null}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}
