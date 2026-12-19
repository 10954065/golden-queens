import Link from "next/link";
import { CrownMark } from "@/components/brand/crown-mark";
import { Button } from "@/components/ui/button";

/**
 * The 404 panel, without site chrome. The root `not-found.tsx` wraps it in the
 * header and footer for unmatched URLs; `(site)/not-found.tsx` renders it inside
 * the site layout when a page calls `notFound()`.
 */
export function NotFoundContent() {
  return (
    <div className="surface-dark grain relative isolate overflow-hidden bg-navy-950 text-ivory-50">
      <CrownMark className="pointer-events-none absolute -right-20 bottom-0 -z-10 w-[40rem] text-white/[0.03]" />
      <div className="container-site flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header-h)+4rem)] pb-24">
        <p className="font-display text-[clamp(5rem,15vw,11rem)] leading-none font-extrabold text-gold-400 tabular">
          404
        </p>
        <h1 className="mt-4 text-display-md font-extrabold uppercase">Page not found</h1>
        <p className="mt-6 max-w-xl text-lead text-navy-100">
          The page you were looking for has moved or no longer exists.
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
    </div>
  );
}
