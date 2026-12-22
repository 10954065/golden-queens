import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryNewsView, ListingPageSkeleton } from "@/components/news/listing-pages";
import { categoryMetadata, categoryPageParams } from "@/features/news/page-metadata";

type CategoryPageProps = { params: Promise<{ category: string; page: string }> };

export async function generateStaticParams(): Promise<{ category: string; page: string }[]> {
  return categoryPageParams();
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category, page } = await params;
  return categoryMetadata(category, page);
}

/** A later page of one news category. */
export default function NewsCategoryPagedPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<ListingPageSkeleton />}>
      <CategoryNewsView params={params} />
    </Suspense>
  );
}
