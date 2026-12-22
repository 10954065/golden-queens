import { describe, expect, it } from "vitest";
import { isExternalHref, standaloneVideoLink, type MarkdownNode } from "./markdown";

const text = (value: string): MarkdownNode => ({ type: "text", value });
const link = (href: string, label = href): MarkdownNode => ({
  type: "element",
  tagName: "a",
  properties: { href },
  children: [text(label)],
});
const paragraph = (...children: MarkdownNode[]): MarkdownNode => ({ type: "element", tagName: "p", children });

describe("standaloneVideoLink", () => {
  it("turns a paragraph holding only a video link into an embed", () => {
    expect(standaloneVideoLink(paragraph(link("https://youtu.be/dQw4w9WgXcQ")))).toEqual({
      provider: "youtube",
      id: "dQw4w9WgXcQ",
      label: "",
    });
  });

  it("keeps the link text as the video title when it differs from the address", () => {
    expect(
      standaloneVideoLink(paragraph(text("  "), link("https://vimeo.com/76979871", "Training highlights"), text("\n"))),
    ).toEqual({ provider: "vimeo", id: "76979871", label: "Training highlights" });
  });

  it("leaves video links inside a sentence as ordinary links", () => {
    expect(standaloneVideoLink(paragraph(text("Watch "), link("https://youtu.be/dQw4w9WgXcQ"), text(" now.")))).toBeNull();
  });

  it("ignores paragraphs with other links or no node", () => {
    expect(standaloneVideoLink(paragraph(link("https://example.com/video")))).toBeNull();
    expect(standaloneVideoLink(paragraph(text("Just text.")))).toBeNull();
    expect(standaloneVideoLink(undefined)).toBeNull();
  });
});

describe("isExternalHref", () => {
  it("treats web addresses as external and site paths as internal", () => {
    expect(isExternalHref("https://example.com")).toBe(true);
    expect(isExternalHref("http://example.com")).toBe(true);
    expect(isExternalHref("/fixtures")).toBe(false);
    expect(isExternalHref("#section")).toBe(false);
    expect(isExternalHref("mailto:club@example.com")).toBe(false);
  });
});
