"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowRight, Plus, X } from "lucide-react";
import { cn } from "cn";
import type { NavItem } from "@/config/navigation";
import { siteConfig, locationLabel } from "@/config/site";
import { Crest } from "@/components/brand/crest";
import { isActivePath } from "./nav-utils";

/**
 * Full-screen mobile navigation. Built on Radix Dialog for focus trapping,
 * Escape-to-close and scroll locking. Closes automatically on navigation.
 */
export function MobileNav({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  // Remember which page the menu was opened on. Routes stay mounted (React
  // Activity) between navigations, so deriving `open` closes it on route change.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const open = openedOn === pathname;
  const setOpen = (next: boolean) => setOpenedOn(next ? pathname : null);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="inline-flex h-10 items-center gap-2.5 rounded-[3px] px-2 font-display text-[0.72rem] font-semibold tracking-[0.18em] text-ivory-50 uppercase xl:hidden"
        aria-label="Open menu"
      >
        <span aria-hidden className="flex w-6 flex-col gap-[5px]">
          <span className="h-[2px] w-full bg-current" />
          <span className="h-[2px] w-2/3 self-end bg-gold-400" />
        </span>
        <span className="hidden sm:inline">Menu</span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-navy-950/70 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          className={cn(
            "surface-dark grain fixed inset-0 z-[61] flex flex-col overflow-y-auto bg-navy-950 text-ivory-50",
            "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-top-4 data-[state=open]:duration-500",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:duration-300",
          )}
        >
          <Dialog.Title className="sr-only">Site navigation</Dialog.Title>
          <Dialog.Description className="sr-only">
            Browse Golden Queens Sporting Club pages.
          </Dialog.Description>

          <div className="relative z-10 flex h-[var(--header-h)] items-center justify-between px-gutter">
            <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
              <Crest size={40} decorative />
              <span className="font-display text-sm font-extrabold tracking-[0.08em] uppercase">Golden Queens</span>
            </Link>
            <Dialog.Close
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white/40"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>

          <nav aria-label="Mobile" className="relative z-10 flex-1 px-gutter pt-6 pb-10">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {items.map((item, index) => {
                const active = isActivePath(pathname, item.href);
                const isOpen = expanded === item.href;
                const panelId = `mobile-sub-${index}`;
                return (
                  <li key={item.href}>
                    <div className="flex items-center justify-between gap-4">
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={pathname === item.href ? "page" : undefined}
                        className={cn(
                          "flex flex-1 items-baseline gap-4 py-4 font-display text-[1.75rem] leading-none font-bold tracking-tight uppercase transition-colors",
                          active ? "text-gold-300" : "text-ivory-50 hover:text-gold-200",
                        )}
                      >
                        <span className="font-athletic text-sm font-semibold text-white/35 tabular">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.label}
                      </Link>
                      {item.children?.length ? (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          aria-label={`${isOpen ? "Hide" : "Show"} ${item.label} pages`}
                          onClick={() => setExpanded(isOpen ? null : item.href)}
                          className="inline-flex size-10 items-center justify-center rounded-full border border-white/15"
                        >
                          <Plus
                            aria-hidden
                            className={cn("size-4 transition-transform duration-300", isOpen && "rotate-45")}
                          />
                        </button>
                      ) : null}
                    </div>
                    {item.children?.length ? (
                      <ul id={panelId} hidden={!isOpen} className="grid gap-1 pb-5 pl-10">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={() => setOpen(false)}
                              className="block py-2 text-base text-navy-100 transition-colors hover:text-gold-200"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <Link
              href="/join"
              onClick={() => setOpen(false)}
              className="mt-8 flex items-center justify-between rounded-[3px] bg-gold-400 px-6 py-5 font-display text-sm font-bold tracking-[0.16em] text-navy-950 uppercase"
            >
              Join the Queens
              <ArrowRight aria-hidden className="size-5" />
            </Link>

            <div className="mt-10 space-y-2 text-sm text-navy-200">
              <p className="eyebrow text-gold-300">{siteConfig.motto}</p>
              <p>{locationLabel}</p>
            </div>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
