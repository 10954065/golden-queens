import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHero } from "@/components/sections/page-hero";
import { Skeleton } from "@/components/ui/skeleton";
import { UnsubscribePanel } from "@/features/newsletter/components/newsletter-action-panels";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

type SearchParams = PageProps<"/newsletter/unsubscribe">["searchParams"];

async function UnsubscribeContent({ searchParams }: { searchParams: SearchParams }) {
  const { id, sig } = await searchParams;
  if (typeof id !== "string" || typeof sig !== "string" || !id || !sig) {
    return (
      <EmptyState
        title="This link is incomplete"
        description="Please use the unsubscribe link exactly as it appears in your Golden Queens SC email."
      />
    );
  }
  return <UnsubscribePanel id={id} signature={sig} />;
}

export default function NewsletterUnsubscribePage({ searchParams }: PageProps<"/newsletter/unsubscribe">) {
  return (
    <>
      <PageHero variant="compact" eyebrow="Club newsletter" title={["Unsubscribe from", "club news"]} />
      <section className="container-site py-section-sm">
        <Suspense fallback={<Skeleton className="h-40 max-w-xl" />}>
          <UnsubscribeContent searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
