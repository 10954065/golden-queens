import { Manrope, Sora } from "next/font/google";

/**
 * Typography pairing (see docs/DESIGN-SYSTEM.md). The site uses exactly two
 * families so every page reads as one system:
 *  - Sora: headlines, statements and numerals (scores, shirt numbers, years).
 *    Geometric, echoing the crest lettering.
 *  - Manrope: body copy and interface text.
 */
export const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const fontVariables = [sora.variable, manrope.variable].join(" ");
