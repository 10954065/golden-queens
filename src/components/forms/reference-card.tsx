"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReferenceCardProps {
  /** What the reference is for, such as "Application reference". */
  label: string;
  reference: string;
}

/** A submission's reference, large enough to note down, with a copy button. */
export function ReferenceCard({ label, reference }: ReferenceCardProps) {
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
    <div className="mt-8 flex flex-wrap items-center gap-4 rounded-[4px] bg-navy-950 px-6 py-5 text-ivory-50">
      <div>
        <p className="eyebrow text-[0.62rem] text-gold-300">{label}</p>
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
  );
}
