import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * House style for site copy (docs/DESIGN-SYSTEM.md, "Copy style"): no em or
 * en dashes anywhere in the source, so none can reach a page, an email or a
 * log line. Commas, colons, full stops or parentheses read better.
 */
const SRC_DIR = fileURLToPath(new URL("..", import.meta.url));
const SCANNED = /\.(ts|tsx|css|mdx?)$/;
// This file spells the entities out in its patterns, so it skips itself.
const SELF = fileURLToPath(import.meta.url);
const FORBIDDEN = [
  { name: "em dash", pattern: /—|&mdash;/ },
  { name: "en dash", pattern: /–|&ndash;/ },
];

function sourceFiles(): string[] {
  return readdirSync(SRC_DIR, { recursive: true, encoding: "utf8" }).filter(
    (file) => SCANNED.test(file) && join(SRC_DIR, file) !== SELF,
  );
}

describe("site copy style", () => {
  it("finds source files to scan", () => {
    expect(sourceFiles().length).toBeGreaterThan(50);
  });

  it.each(FORBIDDEN)("contains no $name in src", ({ pattern }) => {
    const offenders = sourceFiles().flatMap((file) =>
      readFileSync(join(SRC_DIR, file), "utf8")
        .split("\n")
        .flatMap((line, index) => (pattern.test(line) ? [`${file}:${index + 1}`] : [])),
    );

    expect(offenders).toEqual([]);
  });
});
