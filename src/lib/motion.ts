/**
 * Motion tokens shared by JavaScript animations. Mirrors the CSS tokens in
 * globals.css (--ease-out-expo etc.) so CSS and Motion feel identical.
 */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_OUT_QUART = [0.25, 1, 0.5, 1] as const;
export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;

export const DURATION = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
  reveal: 0.9,
  cinematic: 1.2,
} as const;
