import { describe, expect, it } from "vitest";
import { footerNav, legalNav, mainNav, type NavLink } from "./navigation";

const allLinks: readonly NavLink[] = [
  ...mainNav,
  ...mainNav.flatMap((item) => item.children ?? []),
  ...footerNav.flatMap((group) => group.links),
  ...legalNav,
];

describe("navigation", () => {
  it("follows the order set in the club brief", () => {
    expect(mainNav.map((item) => item.label)).toEqual([
      "Home",
      "Club",
      "Team",
      "Fixtures",
      "News",
      "Academy",
      "Media",
      "Partnerships",
      "Contact",
    ]);
  });

  it("only links to internal, root-relative paths", () => {
    for (const link of allLinks) {
      expect(link.href, link.label).toMatch(/^\/[a-z0-9/#?=-]*$/);
    }
  });

  it("keeps dropdown items inside their parent section and describes each one", () => {
    for (const item of mainNav) {
      for (const child of item.children ?? []) {
        expect(child.description.length, child.label).toBeGreaterThan(10);
        const childPath = child.href.split(/[?#]/)[0] ?? "";
        // The Academy menu also surfaces /join, the recruitment entry point.
        if (child.href !== "/join") expect(childPath.startsWith(item.href), child.label).toBe(true);
      }
    }
  });

  it("offers the recruitment journey and the legal pages", () => {
    expect(allLinks.some((link) => link.href === "/join")).toBe(true);
    expect(legalNav.map((link) => link.href)).toEqual(["/privacy", "/terms", "/safeguarding"]);
  });
});
