import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHero } from "@/components/sections/page-hero";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmSubscriptionPanel } from "@/features/newsletter/components/newsletter-action-panels";

export const metadata: Metadata = {
  title: "Confirm your subscription",
  robots: { index: false, follow: false },
};

type SearchParams = PageProps<"/newsletter/confirm">["searchParams"];

async function ConfirmContent({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || token === "") {
    return (
      <EmptyState
        title="This link is incomplete"
        description="Please open the confirmation link exactly as it appears in your email, or sign up again from the newsletter form at the bottom of this page."
      />
    );
  }
  return <ConfirmSubscriptionPanel token={token} />;
}

export default function NewsletterConfirmPage({ searchParams }: PageProps<"/newsletter/confirm">) {
  return (
    <>
      <PageHero variant="compact" eyebrow="Club newsletter" title={["Confirm your", "subscription"]} />
      <section className="container-site py-section-sm">
        <Suspense fallback={<Skeleton className="h-40 max-w-xl" />}>
          <ConfirmContent searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
