import { House, LockKeyhole, ShieldCheck, UsersRound, type LucideIcon } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { welfareCommitments, welfareIntro, type WelfareKey } from "@/content/academy";

const commitmentIcons: Record<WelfareKey, LucideIcon> = {
  safe: ShieldCheck,
  families: UsersRound,
  privacy: LockKeyhole,
  care: House,
};

/** How the club looks after players: the anchor the application consent links to. */
export function WelfareCommitments() {
  return (
    <section id="welfare" aria-labelledby="welfare-heading" className="overflow-hidden bg-ivory-100 py-section">
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow text-gold-700">Player welfare</p>
            <h2 id="welfare-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              How we look after <span className="text-crimson-600">players</span>
            </h2>
            <p className="mt-6 text-lead text-stone-600">{welfareIntro}</p>
          </Reveal>
          <Reveal delay={0.1} className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[4px] lg:block">
            <ClubPhoto slug="stretching" sizes="(min-width: 1024px) 36vw, 0px" />
          </Reveal>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:self-center">
          {welfareCommitments.map((commitment, index) => {
            const Icon = commitmentIcons[commitment.key];
            return (
              <Reveal
                as="li"
                key={commitment.key}
                delay={index * 0.06}
                className="rounded-[4px] border border-navy-950/10 bg-white p-7 shadow-card"
              >
                <Icon aria-hidden className="size-7 text-gold-700" strokeWidth={1.6} />
                <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-navy-950 uppercase">
                  {commitment.title}
                </h3>
                <p className="mt-3 leading-relaxed text-stone-600">{commitment.body}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
