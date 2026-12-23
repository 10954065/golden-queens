"use client";

import type { Ref } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleCheck } from "lucide-react";
import { ReferenceCard } from "@/components/forms/reference-card";
import { Button } from "@/components/ui/button";

interface ApplicationReceivedProps {
  ref?: Ref<HTMLDivElement>;
  reference: string;
  onApplyAgain: () => void;
}

/** Shown in place of the form once an application is stored. */
export function ApplicationReceived({ ref, reference, onApplyAgain }: ApplicationReceivedProps) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-labelledby="application-received-title"
      className="scroll-mt-32 rounded-[4px] border border-navy-950/10 bg-white p-6 shadow-card outline-none sm:p-10"
    >
      <CircleCheck aria-hidden className="size-10 text-gold-700" strokeWidth={1.6} />
      <h2 id="application-received-title" className="mt-5 font-display text-2xl font-extrabold tracking-tight text-navy-950 uppercase sm:text-3xl">
        Application received
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-stone-600">
        Thank you. Please keep the reference below and quote it if you contact the club about this application.
      </p>

      <ReferenceCard label="Application reference" reference={reference} />

      <h3 className="mt-10 font-display text-lg font-bold text-navy-950 uppercase">What happens next</h3>
      <ul className="mt-4 max-w-2xl space-y-3 text-[0.95rem] leading-relaxed text-stone-600">
        <li className="flex gap-3">
          <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" />
          The club reads every application, with the player&apos;s age and experience in mind.
        </li>
        <li className="flex gap-3">
          <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" />
          If there is a suitable place, we will contact you using the details you gave us to arrange the next step.
        </li>
        <li className="flex gap-3">
          <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" />
          If you gave an email address, we will also try to email you the reference, so keep a note of it here as well.
        </li>
      </ul>
      <p className="mt-6 max-w-2xl text-sm font-semibold text-navy-950">Submitting an application does not guarantee selection.</p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="button" variant="navy" size="lg" onClick={onApplyAgain}>
          Apply for another player
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/academy">
            About the programme <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </div>
  );
}
