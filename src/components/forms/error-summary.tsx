"use client";

import type { MouseEvent, Ref } from "react";
import { CircleAlert } from "lucide-react";

export interface SummaryError {
  /** Id of the control to move to: the field itself, or the first option of a radio group. */
  targetId: string;
  message: string;
}

interface ErrorSummaryProps {
  ref?: Ref<HTMLDivElement>;
  id: string;
  title: string;
  errors: readonly SummaryError[];
}

/**
 * The problems with a submitted form, shown above it. The form moves focus
 * here after a failed submission; as a named group, screen readers announce
 * its title. The heading is an h3, below the section heading the form sits
 * under. Each entry links to its field and focuses it, since following an
 * in-page link alone does not move keyboard focus to a form control in every
 * browser.
 */
export function ErrorSummary({ ref, id, title, errors }: ErrorSummaryProps) {
  function focusField(event: MouseEvent<HTMLAnchorElement>, targetId: string) {
    const field = document.getElementById(targetId);
    if (!field) return;
    event.preventDefault();
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-labelledby={`${id}-title`}
      className="scroll-mt-32 rounded-[4px] border-2 border-crimson-500 bg-white p-5 outline-none focus-visible:ring-3 focus-visible:ring-crimson-500/25 sm:p-6"
    >
      <h3 id={`${id}-title`} className="flex items-start gap-2.5 font-display text-lg font-bold text-navy-950">
        <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-crimson-600" />
        {title}
      </h3>
      {errors.length ? (
        <ul className="mt-4 space-y-2 pl-7.5">
          {errors.map((error) => (
            <li key={error.targetId}>
              <a
                href={`#${error.targetId}`}
                onClick={(event) => focusField(event, error.targetId)}
                className="font-medium text-crimson-700 underline underline-offset-4 hover:text-crimson-900"
              >
                {error.message}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
