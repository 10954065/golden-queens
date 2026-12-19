import { describe, expect, it } from "vitest";
import { escapeHtml, renderEmail } from "./template";

describe("escapeHtml", () => {
  it("escapes every HTML-significant character", () => {
    expect(escapeHtml(`<a href="x" onclick='y'>&</a>`)).toBe(
      "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
    );
  });
});

describe("renderEmail", () => {
  const base = {
    preheader: "One more step",
    heading: "Confirm your subscription",
    paragraphs: ["Hello <script>alert(1)</script>", "Thanks for joining."],
    cta: { label: "Confirm", url: "https://example.org/confirm?token=a&b" },
    footnotes: ["You received this because you signed up."],
    unsubscribeUrl: "https://example.org/unsubscribe?id=1&sig=2",
  };

  it("never injects raw user text into the HTML", () => {
    const { html } = renderEmail(base);

    expect(html).not.toContain("<script>");
    expect(html).toContain("Hello &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain('href="https://example.org/confirm?token=a&amp;b"');
  });

  it("renders the call to action, footnotes and unsubscribe link", () => {
    const { html } = renderEmail(base);

    expect(html).toContain("Confirm</a>");
    expect(html).toContain("You received this because you signed up.");
    expect(html).toContain("Unsubscribe</a>");
  });

  it("produces an equivalent plain-text version", () => {
    const { text } = renderEmail(base);

    expect(text.startsWith("Confirm your subscription")).toBe(true);
    expect(text).toContain("Hello <script>alert(1)</script>");
    expect(text).toContain("Confirm: https://example.org/confirm?token=a&b");
    expect(text).toContain("Unsubscribe: https://example.org/unsubscribe?id=1&sig=2");
  });

  it("omits optional blocks when they are not provided", () => {
    const { html, text } = renderEmail({ preheader: "p", heading: "Welcome", paragraphs: ["Hi"] });

    expect(html).not.toContain("Unsubscribe");
    expect(html).not.toContain("copy this link");
    expect(text).not.toContain("Unsubscribe:");
  });
});
