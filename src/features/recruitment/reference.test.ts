import { describe, expect, it } from "vitest";
import { createApplicationReference, REFERENCE_PATTERN } from "./reference";

describe("createApplicationReference", () => {
  it("produces GQ-XXXX-XXXX references from the Crockford alphabet", () => {
    for (let i = 0; i < 200; i += 1) {
      const reference = createApplicationReference();
      expect(reference).toMatch(REFERENCE_PATTERN);
      expect(reference.slice(3)).not.toMatch(/[ILOU]/);
    }
  });

  it("does not repeat references across many draws", () => {
    const references = new Set(Array.from({ length: 2000 }, () => createApplicationReference()));
    expect(references.size).toBe(2000);
  });
});

describe("REFERENCE_PATTERN", () => {
  it("rejects lookalike letters, lower case and wrong shapes", () => {
    expect("GQ-7K3M-Q9TX").toMatch(REFERENCE_PATTERN);
    expect(REFERENCE_PATTERN.test("GQ-7K3M-Q9TO")).toBe(false);
    expect(REFERENCE_PATTERN.test("gq-7k3m-q9tx")).toBe(false);
    expect(REFERENCE_PATTERN.test("GQ-7K3MQ9TX")).toBe(false);
  });
});
