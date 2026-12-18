"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavigationMenu as Nav } from "radix-ui";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "cn";
import type { NavItem } from "@/config/navigation";
import { isActivePath } from "./nav-utils";

const itemBase =
  "relative inline-flex h-10 items-center gap-1 px-2.5 font-display text-[0.74rem] font-semibold tracking-[0.14em] uppercase text-ivory-50/80 transition-colors hover:text-ivory-50 data-[active]:text-ivory-50 data-[state=open]:text-ivory-50 2xl:px-3.5";

const activeBar =
  "after:absolute after:inset-x-2.5 after:bottom-1 after:h-[2px] after:origin-left after:scale-x-0 after:bg-gold-400 after:transition-transform after:duration-500 after:ease-out-expo data-[active]:after:scale-x-100 hover:after:scale-x-100 2xl:after:inset-x-3.5";

export function DesktopNav({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();

  return (
    <Nav.Root aria-label="Main" className="relative hidden xl:block" delayDuration={80}>
      <Nav.List className="flex items-center">
        {items.map((item) => {
          const active = isActivePath(pathname, item.href);
          if (!item.children?.length) {
            return (
              <Nav.Item key={item.href}>
                <Nav.Link asChild active={active}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    data-active={active || undefined}
                    className={cn(itemBase, activeBar)}
                  >
                    {item.label}
                  </Link>
                </Nav.Link>
              </Nav.Item>
            );
          }

          return (
            <Nav.Item key={item.href} className="relative">
              <Nav.Trigger data-active={active || undefined} className={cn(itemBase, activeBar, "group outline-none")}>
                {item.label}
                <ChevronDown
                  aria-hidden
                  className="size-3 opacity-60 transition-transform duration-300 group-data-[state=open]:rotate-180"
                />
              </Nav.Trigger>
              <Nav.Content
                className={cn(
                  "absolute top-full left-1/2 z-50 w-[22rem] -translate-x-1/2 pt-3",
                  "data-[motion=from-start]:animate-in data-[motion=from-end]:animate-in data-[motion=to-start]:animate-out data-[motion=to-end]:animate-out",
                  "data-[state=open]:fade-in data-[state=open]:slide-in-from-top-2 data-[state=closed]:fade-out",
                )}
              >
                <div className="overflow-hidden rounded-[4px] border border-white/10 bg-navy-900/98 p-2 shadow-cinematic backdrop-blur-xl">
                  <ul className="grid gap-0.5">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Nav.Link asChild>
                          <Link
                            href={child.href}
                            className="group/link flex items-start justify-between gap-4 rounded-[3px] px-4 py-3 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]"
                          >
                            <span>
                              <span className="block font-display text-sm font-semibold text-ivory-50">
                                {child.label}
                              </span>
                              <span className="mt-1 block text-[0.8rem] leading-snug text-navy-200">
                                {child.description}
                              </span>
                            </span>
                            <ArrowUpRight
                              aria-hidden
                              className="mt-0.5 size-4 shrink-0 text-gold-400 opacity-0 transition-all duration-300 group-hover/link:translate-x-0.5 group-hover/link:opacity-100"
                            />
                          </Link>
                        </Nav.Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Nav.Content>
            </Nav.Item>
          );
        })}
      </Nav.List>
    </Nav.Root>
  );
}
