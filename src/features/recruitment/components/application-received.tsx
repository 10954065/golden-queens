"use client";

import { useState, type Ref } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleCheck, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ApplicationReceivedProps {
  ref?: Ref<HTMLDivElement>;
  reference: string;
  onApplyAgain: () => void;
}

/** Shown in place of the form once an application is stored. */
export function ApplicationReceived({ ref, reference, onApplyAgain }: ApplicationReceivedProps) {
  const [copied, setCopied] = useState(false);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
    } catch {
      // Clipboard access can be refused; the reference stays on screen to copy by hand.
      setCopied(false);
    }
  }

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

      <div className="mt-8 flex flex-wrap items-center gap-4 rounded-[4px] bg-navy-950 px-6 py-5 text-ivory-50">
        <div>
          <p className="eyebrow text-[0.62rem] text-gold-300">Application reference</p>
          <p className="tabular mt-1.5 font-display text-2xl font-bold tracking-[0.12em] sm:text-3xl">{reference}</p>
        </div>
        <Button type="button" variant="outline-light" size="sm" onClick={copyReference} className="ml-auto">
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <span role="status" className="sr-only">
          {copied ? "Reference copied" : ""}
        </span>
      </div>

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
