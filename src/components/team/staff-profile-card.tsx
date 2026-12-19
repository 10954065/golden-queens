import Image from "next/image";
import { Check } from "lucide-react";
import { DemoBadge } from "@/components/feedback/demo-badge";
import type { StaffProfile } from "@/features/staff/repository";
import { initials, toParagraphs } from "@/lib/text";

/**
 * One technical team profile: consented photo (or initials), role, biography
 * and the qualifications exactly as the club recorded them.
 */
export function StaffProfileCard({ member }: { member: StaffProfile }) {
  const paragraphs = toParagraphs(member.bio);
  const headingId = `staff-${member.slug}`;
  return (
    <article
      aria-labelledby={headingId}
      className="grid h-full gap-6 rounded-[4px] border border-navy-950/10 bg-white p-5 sm:grid-cols-[10rem_1fr] sm:p-6"
    >
      <div className="relative aspect-[4/5] w-full max-w-48 overflow-hidden rounded-[3px] bg-linear-to-b from-navy-800 to-navy-950 sm:max-w-none">
        {member.photo ? (
          <Image
            src={member.photo.url}
            alt={member.photo.alt}
            fill
            sizes="(min-width: 640px) 10rem, 12rem"
            placeholder={member.photo.blurDataUrl ? "blur" : "empty"}
            blurDataURL={member.photo.blurDataUrl ?? undefined}
            className="object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center font-athletic text-6xl font-extrabold text-white/15"
          >
            {initials(member.name)}
          </span>
        )}
      </div>

      <div className="min-w-0">
        {member.isDemo ? <DemoBadge className="mb-3" /> : null}
        <p className="font-display text-xs font-semibold tracking-[0.16em] text-gold-700 uppercase">{member.roleTitle}</p>
        <h3 id={headingId} className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-navy-950 uppercase">
          {member.name}
        </h3>
        {paragraphs.length ? (
          <div className="mt-4 space-y-3 leading-relaxed text-stone-700">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ) : null}
        {member.qualifications.length ? (
          <div className="mt-5 border-t border-navy-950/10 pt-4">
            <p className="font-display text-[0.68rem] font-semibold tracking-[0.16em] text-stone-500 uppercase">
              Qualifications
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-navy-900">
              {member.qualifications.map((qualification) => (
                <li key={qualification} className="flex gap-2">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-600" />
                  {qualification}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  );
}
