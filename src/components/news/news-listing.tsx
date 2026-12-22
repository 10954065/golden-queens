import { notFound } from "next/navigation";
import { pageCount } from "@/features/news/presentation";
import { getNewsListing } from "@/features/news/queries";
import { NewsEmpty, NewsGrid, NewsUnavailable } from "./news-grid";
import { Pagination } from "./pagination";

/**
 * One page of a news listing, for /news/page/<n> and the category pages.
 * A page number past the end is a 404; an empty first page says so honestly.
 */
export async function NewsListingView({
  page,
  category,
}: {
  page: number;
  category?: { slug: string; name: string };
}) {
  const { articles, total, ok } = await getNewsListing(page, category?.slug);
  if (!ok) return <NewsUnavailable />;
  const totalPages = pageCount(total);
  if (page > totalPages) notFound();
  if (articles.length === 0) return <NewsEmpty categoryName={category?.name} />;

  return (
    <>
      <p className="mb-10 font-display text-xs font-semibold tracking-[0.16em] text-stone-500 uppercase">
        {total} {total === 1 ? "story" : "stories"}
        {totalPages > 1 ? `, page ${page} of ${totalPages}` : null}
      </p>
      <NewsGrid articles={articles} />
      <Pagination page={page} totalPages={totalPages} category={category?.slug} />
    </>
  );
}
