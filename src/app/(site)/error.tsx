"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surface to the browser console for diagnostics; details never render to visitors.
    console.error(error);
  }, [error]);

  return (
    <section className="surface-dark bg-navy-950 text-ivory-50">
      <div className="container-site flex min-h-[70svh] flex-col justify-center pt-[calc(var(--header-h)+4rem)] pb-24">
        <p className="eyebrow text-gold-300">Something went wrong</p>
        <h1 className="mt-6 text-display-md font-extrabold uppercase">We couldn&apos;t load this page.</h1>
        <p className="mt-6 max-w-xl text-lead text-navy-100">
          Please try again. If the problem continues, contact the club and let us know.
        </p>
        {error.digest ? <p className="mt-4 text-xs text-navy-300">Reference: {error.digest}</p> : null}
        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="gold" size="lg" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
