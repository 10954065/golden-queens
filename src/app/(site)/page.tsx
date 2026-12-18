import { PageHero } from "@/components/sections/page-hero";

/** Temporary foundation homepage; replaced by the cinematic homepage in Phase 2. */
export default function HomePage() {
  return (
    <PageHero
      eyebrow="Golden Queens Sporting Club · Est. 2026"
      title={["Built to rise.", "United to win."]}
      photo="number-ten"
      lead="Developing confident footballers. Building stronger futures."
    />
  );
}
