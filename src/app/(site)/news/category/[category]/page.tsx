import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryNewsView, ListingPageSkeleton } from "@/components/news/listing-pages";
import { categoryMetadata, categoryParams } from "@/features/news/page-metadata";

type CategoryProps = { params: Promise<{ category: string }> };

export async function generateStaticParams(): Promise<{ category: string }[]> {
  return categoryParams();
}

export async function generateMetadata({ params }: CategoryProps): Promise<Metadata> {
  return categoryMetadata((await params).category);
}

/** One news category: Club News, Match Reports, Announcements and the rest. */
export default function NewsCategoryPage({ params }: CategoryProps) {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <CategoryNewsView params={params} />
    </Suspense>
  );
}
