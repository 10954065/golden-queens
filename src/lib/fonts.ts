import { Big_Shoulders, Instrument_Serif, Manrope, Sora } from "next/font/google";

/**
 * Typography pairing (see docs/DESIGN-SYSTEM.md):
 *  - Sora: display headlines. Geometric, echoing the crest lettering.
 *  - Manrope: body copy and interface text.
 *  - Instrument Serif: editorial accents, pull quotes.
 *  - Big Shoulders: athletic numerals (scores, shirt numbers, statistics).
 *
 * Only the two critical families are preloaded; the accent faces load on demand
 * with `display: swap` so they never block first paint on slower connections.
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

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
  preload: false,
});

export const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-big-shoulders",
  display: "swap",
  preload: false,
  // No metric data exists for this family; fall back to condensed system faces.
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "Roboto Condensed", "sans-serif"],
});

export const fontVariables = [sora.variable, manrope.variable, instrumentSerif.variable, bigShoulders.variable].join(" ");
