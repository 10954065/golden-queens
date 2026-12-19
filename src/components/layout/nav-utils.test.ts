import { describe, expect, it } from "vitest";
import { isActivePath } from "./nav-utils";

describe("isActivePath", () => {
  it("matches the home link only on the home page", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/news", "/")).toBe(false);
  });

  it("matches a section and its child pages", () => {
    expect(isActivePath("/team", "/team")).toBe(true);
    expect(isActivePath("/team/staff", "/team")).toBe(true);
  });

  it("does not match a different section sharing a prefix", () => {
    expect(isActivePath("/teams", "/team")).toBe(false);
    expect(isActivePath("/clubhouse", "/club")).toBe(false);
  });

  it("ignores query strings and hash fragments on the link", () => {
    expect(isActivePath("/fixtures", "/fixtures?view=results")).toBe(true);
    expect(isActivePath("/club", "/club#values")).toBe(true);
  });
});
