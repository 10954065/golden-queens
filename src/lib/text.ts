/**
 * Plain text written in the admin becomes paragraphs: a blank line starts a
 * new paragraph and single line breaks are folded into spaces. Rendered as
 * text nodes, never as HTML.
 */
export function toParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n[ \t]*\r?\n/)
    .map((paragraph) => paragraph.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter((paragraph) => paragraph.length > 0);
}

/** First letters of the first and last words, for photo-less profile placeholders. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase("en-GB");
}

/**
 * Hero headline lines for a name or title: the last word on its own line,
 * closed with a full stop unless it already ends a sentence.
 */
export function headlineLines(name: string): string[] {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const lastWord = words.at(-1) ?? "";
  const last = /[.!?]$/.test(lastWord) ? lastWord : `${lastWord}.`;
  return words.length > 1 ? [words.slice(0, -1).join(" "), last] : [last];
}
