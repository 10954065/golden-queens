"use client";

import type { ReactNode, Ref } from "react";
import { Check, CircleCheck } from "lucide-react";
import { ReferenceCard } from "@/components/forms/reference-card";
import { Button } from "@/components/ui/button";

interface EnquiryReceivedProps {
  ref?: Ref<HTMLDivElement>;
  /** Prefix for the heading id, unique on the page. */
  id: string;
  title: string;
  referenceLabel: string;
  reference: string;
  nextSteps: readonly string[];
  sendAnotherLabel: string;
  onSendAnother: () => void;
  /** Further links, shown beside the "send another" button. */
  children?: ReactNode;
}

/** Shown in place of an enquiry form once the submission is stored. */
export function EnquiryReceived({
  ref,
  id,
  title,
  referenceLabel,
  reference,
  nextSteps,
  sendAnotherLabel,
  onSendAnother,
  children,
}: EnquiryReceivedProps) {
  const headingId = `${id}-received-title`;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-labelledby={headingId}
      className="scroll-mt-32 rounded-[4px] border border-navy-950/10 bg-white p-6 shadow-card outline-none sm:p-10"
    >
      <CircleCheck aria-hidden className="size-10 text-gold-700" strokeWidth={1.6} />
      <h3 id={headingId} className="mt-5 font-display text-2xl font-extrabold tracking-tight text-navy-950 uppercase sm:text-3xl">
        {title}
      </h3>
      <p className="mt-3 max-w-xl leading-relaxed text-stone-600">
        Thank you. Please keep the reference below and quote it if you contact the club about this again.
      </p>

      <ReferenceCard label={referenceLabel} reference={reference} />

      <h4 className="mt-10 font-display text-lg font-bold text-navy-950 uppercase">What happens next</h4>
      <ul className="mt-4 max-w-2xl space-y-3 text-[0.95rem] leading-relaxed text-stone-600">
        {nextSteps.map((step) => (
          <li key={step} className="flex gap-3">
            <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" />
            {step}
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="button" variant="navy" size="lg" onClick={onSendAnother}>
          {sendAnotherLabel}
        </Button>
        {children}
      </div>
    </div>
  );
}
