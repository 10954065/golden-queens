import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { CrownMark } from "@/components/brand/crown-mark";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="surface-dark grain relative isolate overflow-hidden bg-navy-950 text-ivory-50">
        <CrownMark className="pointer-events-none absolute -right-20 bottom-0 -z-10 w-[40rem] text-white/[0.03]" />
        <div className="container-site flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header-h)+4rem)] pb-24">
          <p className="font-athletic text-[clamp(7rem,20vw,16rem)] leading-none font-extrabold text-gold-400 tabular">
            404
          </p>
          <h1 className="mt-4 text-display-md font-extrabold uppercase">Out of play.</h1>
          <p className="mt-6 max-w-xl text-lead text-navy-100">
            The page you were looking for has moved or no longer exists. Let&apos;s get you back into the game.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/">Back to home</Link>
            </Button>
            <Button asChild variant="outline-light" size="lg">
              <Link href="/search">Search the site</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
