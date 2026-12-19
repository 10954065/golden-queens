import Link from "next/link";
import { Search } from "lucide-react";
import { mainNav } from "@/config/navigation";
import { Crest } from "@/components/brand/crest";
import { Button } from "@/components/ui/button";
import { HeaderShell } from "./header-shell";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="relative container-wide flex h-full items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3" aria-label="Golden Queens Sporting Club home page">
          <Crest size={46} decorative priority className="transition-transform duration-500 ease-out-expo group-hover:scale-105" />
          <span className="flex flex-col leading-none xl:hidden 2xl:flex">
            <span className="font-display text-[0.92rem] font-extrabold tracking-[0.08em] uppercase">Golden Queens</span>
            <span className="mt-1 font-display text-[0.6rem] font-medium tracking-[0.34em] text-ivory-50/60 uppercase">
              Sporting Club
            </span>
          </span>
        </Link>

        <DesktopNav items={mainNav} />

        <div className="flex items-center gap-1.5 sm:gap-3">
          <Button asChild variant="ghost" size="icon" className="text-ivory-50 hover:bg-white/10">
            <Link href="/search" aria-label="Search the site">
              <Search aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="gold" size="lg" className="hidden h-11 px-5 sm:inline-flex">
            <Link href="/join">Join the Queens</Link>
          </Button>
          <MobileNav items={mainNav} />
        </div>
      </div>
    </HeaderShell>
  );
}
