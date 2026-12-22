import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { CompactStory, LeadStory } from "@/components/news/article-cards";
import { SectionHeading } from "@/components/sections/section-heading";
import { NEWS_CATEGORIES } from "@/content/news-categories";
import { getLatestArticles } from "@/features/news/queries";

function NewsComingSoon() {
  return (
    <Reveal className="mt-14 grid gap-12 border-t border-navy-950/10 pt-12 lg:grid-cols-12">
      <div className="lg:col-span-5" role="status">
        <h3 className="font-display text-display-sm font-extrabold text-navy-950 uppercase">No news published yet</h3>
        <p className="mt-4 max-w-md leading-relaxed text-stone-600">
          Club news, announcements and stories from the development programme will be published here as Golden
          Queens grows.
        </p>
        <Link
          href="#newsletter"
          className="group mt-8 inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
        >
          <span className="link-underline">Get club news by email</span>
          <ArrowRight aria-hidden className="size-4 text-gold-700 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="lg:col-span-7">
        <p className="eyebrow text-stone-500">What you will read here</p>
        <ol className="mt-5 divide-y divide-navy-950/10 border-y border-navy-950/10">
          {NEWS_CATEGORIES.map((category, index) => (
            <li key={category.slug} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-4 py-4 sm:grid-cols-[3rem_14rem_1fr]">
              <span className="tabular font-display text-xl font-bold text-gold-700">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-display font-bold text-navy-950 uppercase">{category.name}</span>
              <span className="col-start-2 text-sm text-stone-600 sm:col-start-3">{category.description}</span>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}

/** Magazine-style latest news from published articles only. */
export async function LatestNews() {
  const articles = await getLatestArticles(4);
  const [lead, ...rest] = articles;

  return (
    <section aria-labelledby="news-heading" className="bg-ivory-50 py-section">
      <div className="container-site">
        <SectionHeading
          id="news-heading"
          eyebrow="Latest news"
          title="From the club"
          action={
            lead ? (
              <Link
                href="/news"
                className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
              >
                <span className="link-underline">All news</span>
                <ArrowUpRight aria-hidden className="size-4 text-gold-700" />
              </Link>
            ) : undefined
          }
        />
        {lead ? (
          <div className="mt-14 grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <LeadStory article={lead} />
            </Reveal>
            {rest.length ? (
              <ul className="flex flex-col gap-8 lg:col-span-5 lg:border-l lg:border-navy-950/10 lg:pl-12">
                {rest.map((article, index) => (
                  <Reveal as="li" key={article.id} delay={0.06 * (index + 1)}>
                    <CompactStory article={article} />
                  </Reveal>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <NewsComingSoon />
        )}
      </div>
    </section>
  );
}
