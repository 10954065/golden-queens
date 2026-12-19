import Image from "next/image";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { TextReveal } from "@/components/motion/text-reveal";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { POSITION_LABELS, PREFERRED_FOOT_LABELS, SQUAD_LABELS } from "@/features/players/labels";
import type { PlayerProfile } from "@/features/players/repository";
import { formatMonthYear } from "@/lib/format";
import { initials } from "@/lib/text";

type Fact = { label: string; value: string; dateTime?: string };

function profileFacts(player: PlayerProfile): Fact[] {
  const fullName = `${player.firstName} ${player.lastName}`;
  const joined = player.joinedOn ? formatMonthYear(player.joinedOn) : null;
  const facts: (Fact | null)[] = [
    fullName !== player.displayName ? { label: "Full name", value: fullName } : null,
    { label: "Position", value: player.positionDetail ?? POSITION_LABELS[player.position] },
    player.shirtNumber != null ? { label: "Shirt number", value: String(player.shirtNumber) } : null,
    { label: "Squad", value: SQUAD_LABELS[player.squad] },
    player.preferredFoot
      ? { label: "Preferred foot", value: PREFERRED_FOOT_LABELS[player.preferredFoot] ?? player.preferredFoot }
      : null,
    player.nationality ? { label: "Nationality", value: player.nationality } : null,
    joined && player.joinedOn ? { label: "Joined", value: joined, dateTime: player.joinedOn.slice(0, 7) } : null,
  ];
  return facts.filter((fact): fact is Fact => fact !== null);
}

/** Splits the display name so the last word carries the gold accent. */
function nameLines(name: string): { text: string; className?: string }[] {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return [{ text: name }];
  return [{ text: words.slice(0, -1).join(" ") }, { text: words.at(-1) ?? "", className: "text-gold-300" }];
}

/** Profile opener: consented photo (or initials), name, number and key facts. */
export function PlayerHero({ player }: { player: PlayerProfile }) {
  const facts = profileFacts(player);
  return (
    <section className="surface-dark grain relative isolate overflow-hidden bg-navy-950 text-ivory-50">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_20%_30%,rgb(251_197_22/0.1),transparent_70%)]" />
      {player.shirtNumber != null ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 -bottom-16 -z-10 font-athletic text-[clamp(16rem,40vw,34rem)] leading-none font-extrabold text-transparent select-none [-webkit-text-stroke:2px_rgb(255_216_90/0.12)]"
        >
          {player.shirtNumber}
        </span>
      ) : null}

      <div className="container-site pt-[calc(var(--header-h)+2.5rem)] pb-16 md:pb-24">
        <Breadcrumbs items={[{ label: "Squad", href: "/team" }, { label: player.displayName }]} className="mb-10" />
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-linear-to-b from-navy-800 to-navy-950 ring-1 ring-white/10 sm:max-w-md lg:col-span-5 lg:max-w-none">
            {player.photo ? (
              <Image
                src={player.photo.url}
                alt={player.photo.alt}
                fill
                priority
                sizes="(min-width: 1024px) 38vw, (min-width: 640px) 28rem, 90vw"
                placeholder={player.photo.blurDataUrl ? "blur" : "empty"}
                blurDataURL={player.photo.blurDataUrl ?? undefined}
                className="object-cover"
              />
            ) : (
              <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-6">
                <CrownMark className="w-20 text-gold-400/25" />
                <span className="font-athletic text-[9rem] leading-none font-extrabold text-white/10">
                  {initials(player.displayName)}
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {player.isDemo ? <DemoBadge className="mb-6" /> : null}
            <p className="eyebrow flex items-center gap-3 text-gold-300">
              <span aria-hidden className="rule-gold w-8" />
              {player.positionDetail ?? POSITION_LABELS[player.position]} · {SQUAD_LABELS[player.squad]}
            </p>
            <h1 className="mt-6 text-display-xl leading-[0.92] font-extrabold uppercase">
              <TextReveal lines={nameLines(player.displayName)} immediate />
            </h1>
            <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/12 pt-8 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-display text-[0.68rem] font-semibold tracking-[0.16em] text-navy-200 uppercase">
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-lg font-bold">
                    {fact.dateTime ? <time dateTime={fact.dateTime}>{fact.value}</time> : fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
