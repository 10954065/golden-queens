import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Reveal } from "@/components/motion/reveal";
import { STAFF_DEPARTMENT_LABELS, STAFF_DEPARTMENT_ORDER } from "@/features/staff/labels";
import { getTechnicalTeam } from "@/features/staff/queries";
import { StaffProfileCard } from "./staff-profile-card";

function TechnicalTeamComingSoon() {
  return (
    <EmptyState
      icon={<ClipboardList aria-hidden className="size-9" strokeWidth={1.5} />}
      title="Our technical team will be introduced here"
      description={
        <>
          Coaching and management profiles are published once appointments are confirmed and each person has agreed
          to appear on the site.
        </>
      }
      action={
        <Link
          href="/club/philosophy#coaching"
          className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
        >
          <span className="link-underline">Read how we plan to coach</span>
          <ArrowRight aria-hidden className="size-4 text-gold-700 transition-transform group-hover:translate-x-1" />
        </Link>
      }
    />
  );
}

/** Published staff profiles grouped by department, coaching first. */
export async function TechnicalTeam() {
  const { members, ok } = await getTechnicalTeam();
  if (!ok) {
    return (
      <EmptyState
        title="The technical team can't be shown right now"
        description="Staff profiles are temporarily unavailable. Please try again in a few minutes."
      />
    );
  }
  if (members.length === 0) return <TechnicalTeamComingSoon />;

  const departments = STAFF_DEPARTMENT_ORDER.map((department) => ({
    department,
    members: members.filter((member) => member.department === department),
  })).filter((group) => group.members.length > 0);

  return (
    <div className="space-y-20">
      {departments.map((group) => (
        <section key={group.department} aria-labelledby={`department-${group.department}`}>
          <h2
            id={`department-${group.department}`}
            className="flex items-center gap-4 font-display text-display-sm font-extrabold text-navy-950 uppercase"
          >
            <span aria-hidden className="rule-gold w-10" />
            {STAFF_DEPARTMENT_LABELS[group.department]}
          </h2>
          <ul className="mt-8 grid gap-5 lg:grid-cols-2">
            {group.members.map((member, index) => (
              <Reveal as="li" key={member.id} delay={Math.min(index, 5) * 0.06}>
                <StaffProfileCard member={member} />
              </Reveal>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
