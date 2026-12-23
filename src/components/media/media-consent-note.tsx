import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "cn";

/**
 * How the club decides what appears in its galleries, and how to ask for an
 * image to be taken down. Shown on every media page.
 */
export function MediaConsentNote({ className }: { className?: string }) {
  return (
    <aside
      aria-label="About our photographs"
      className={cn(
        "flex flex-col gap-4 rounded-[4px] border border-navy-950/10 bg-white p-6 sm:flex-row sm:items-start sm:gap-5 sm:p-8",
        className,
      )}
    >
      <ShieldCheck aria-hidden className="size-7 shrink-0 text-gold-700" strokeWidth={1.5} />
      <div className="max-w-3xl space-y-2 text-sm leading-relaxed text-stone-600">
        <p className="font-display text-base font-bold text-navy-950">Published with permission</p>
        <p>
          Photographs and video are published only once the club has confirmed permission to use them, from each player
          or from a parent or guardian for younger players. To ask for an image to be removed,{" "}
          <Link href="/contact?topic=media#contact-form" className="link-underline font-semibold text-navy-950">
            contact the club
          </Link>
          .
        </p>
      </div>
    </aside>
  );
}
