import { Suspense } from "react";
import type { Metadata } from "next";
import { ListingPageSkeleton, PagedNewsView } from "@/components/news/listing-pages";
import { pagedNewsMetadata, pagedNewsParams } from "@/features/news/page-metadata";

type PagedNewsProps = { params: Promise<{ page: string }> };

export async function generateStaticParams(): Promise<{ page: string }[]> {
  return pagedNewsParams();
}

export async function generateMetadata({ params }: PagedNewsProps): Promise<Metadata> {
  return pagedNewsMetadata((await params).page);
}

/** Older news across every category, twelve stories a page. */
export default function PagedNewsPage({ params }: PagedNewsProps) {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <PagedNewsView params={params} />
    </Suspense>
  );
}
