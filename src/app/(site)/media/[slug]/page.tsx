import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ImageOff } from "lucide-react";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { MediaConsentNote } from "@/components/media/media-consent-note";
import { PhotoGallery } from "@/components/media/photo-gallery";
import { VideoPlayer } from "@/components/media/video-player";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { galleryCategoryLabel } from "@/content/gallery-categories";
import { galleryContents, galleryDate } from "@/features/media/presentation";
import { getGallery, getGallerySlugs, type GalleryLookup } from "@/features/media/queries";
import type { GalleryDetail, GalleryPhoto, GalleryVideo } from "@/features/media/repository";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";
import { isValidSlug } from "@/lib/slug";
import { headlineLines, toParagraphs } from "@/lib/text";

type GalleryPageProps = { params: Promise<{ slug: string }> };

/**
 * Cache Components needs at least one param to prerender. With no published
 * galleries this value is returned instead; it fails the slug pattern, so it
 * resolves to a 404 without a database read.
 */
const NO_GALLERIES_PLACEHOLDER = "__no-galleries__";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getGallerySlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: NO_GALLERIES_PLACEHOLDER }];
}

async function lookUp(slug: string): Promise<GalleryLookup> {
  return isValidSlug(slug) ? getGallery(slug) : { status: "missing" };
}

function splitItems(gallery: GalleryDetail): { photos: GalleryPhoto[]; videos: GalleryVideo[] } {
  return {
    photos: gallery.items.filter((item): item is GalleryPhoto => item.kind === "photo"),
    videos: gallery.items.filter((item): item is GalleryVideo => item.kind === "video"),
  };
}

function describeGallery(gallery: GalleryDetail): string {
  if (gallery.description) return gallery.description;
  const { photos, videos } = splitItems(gallery);
  const contents = galleryContents({ photoCount: photos.length, videoCount: videos.length });
  return contents
    ? `${gallery.title}: ${contents} from Golden Queens Sporting Club.`
    : `${gallery.title}: a gallery from Golden Queens Sporting Club.`;
}

export async function generateMetadata({ params }: GalleryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status !== "found") return { title: "Media", robots: { index: false } };
  const { gallery } = lookup;
  const base = pageMetadata({ title: gallery.title, description: describeGallery(gallery), path: `/media/${gallery.slug}` });
  const images = gallery.cover
    ? [{ url: gallery.cover.url, width: gallery.cover.width ?? undefined, height: gallery.cover.height ?? undefined, alt: gallery.cover.alt }]
    : undefined;
  return withDemoRobots(
    { ...base, openGraph: { ...base.openGraph, images }, twitter: { ...base.twitter, images: images?.map((image) => image.url) } },
    gallery.isDemo,
  );
}

function GalleryVideos({ videos }: { videos: readonly GalleryVideo[] }) {
  const single = videos.length === 1;
  return (
    <section aria-labelledby="gallery-videos-heading">
      <SectionHeading id="gallery-videos-heading" eyebrow="Watch" title={single ? "Video" : "Videos"} size="sm" />
      <ul className={single ? "mt-10 max-w-4xl" : "mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2"}>
        {videos.map((video, index) => (
          <Reveal as="li" key={video.id} delay={0.05 * Math.min(index, 3)}>
            <figure>
              <VideoPlayer
                video={video.video}
                title={video.title}
                poster={video.poster}
                sizes={single ? "(min-width: 1024px) 896px, 100vw" : "(min-width: 768px) 47vw, 100vw"}
              />
              {video.title || video.caption || video.credit ? (
                <figcaption className="mt-4 space-y-1">
                  {video.title ? <p className="font-display text-lg leading-snug font-bold text-navy-950">{video.title}</p> : null}
                  {video.caption ? <p className="text-sm leading-relaxed text-stone-600">{video.caption}</p> : null}
                  {video.credit ? <p className="text-xs text-stone-500">Video: {video.credit}</p> : null}
                </figcaption>
              ) : null}
            </figure>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function GalleryEmpty() {
  return (
    <div role="status" className="flex max-w-2xl gap-5 rounded-[4px] border border-navy-950/10 bg-white p-8">
      <ImageOff aria-hidden className="size-7 shrink-0 text-gold-700" strokeWidth={1.5} />
      <div>
        <p className="font-display text-lg font-bold text-navy-950">Nothing to show yet</p>
        <p className="mt-2 text-stone-600">
          The photographs and video in this gallery will appear once the club has confirmed permission to publish them.
        </p>
      </div>
    </div>
  );
}

function GalleryUnavailable() {
  return (
    <PageHero
      variant="compact"
      eyebrow="Media"
      title={["Gallery", "unavailable."]}
      crumbs={[{ label: "Media", href: "/media" }, { label: "Gallery unavailable" }]}
      lead={<p>This gallery can&apos;t be loaded right now. Please try again in a few minutes.</p>}
    />
  );
}

async function GalleryView({ params }: GalleryPageProps) {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status === "missing") notFound();
  if (lookup.status === "unavailable") return <GalleryUnavailable />;

  const { gallery } = lookup;
  const path = `/media/${gallery.slug}`;
  const { photos, videos } = splitItems(gallery);
  const date = galleryDate(gallery.eventDate);
  const contents = galleryContents({ photoCount: photos.length, videoCount: videos.length });
  const meta = [date, contents].filter((part): part is string => Boolean(part));
  const description = toParagraphs(gallery.description);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Media", path: "/media" },
          { name: gallery.title, path },
        ])}
      />
      <PageHero
        variant="compact"
        eyebrow={gallery.category ? galleryCategoryLabel(gallery.category) : "Gallery"}
        title={headlineLines(gallery.title)}
        crumbs={[{ label: "Media", href: "/media" }, { label: gallery.title }]}
        lead={
          description.length ? (
            <div className="space-y-4">
              {description.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : undefined
        }
      >
        {meta.length || gallery.isDemo ? (
          <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 font-display text-xs font-semibold tracking-[0.14em] text-ivory-50/70 uppercase">
            {meta.map((part) => (
              <span key={part}>{part}</span>
            ))}
            {gallery.isDemo ? <DemoBadge /> : null}
          </p>
        ) : null}
      </PageHero>

      <div className="bg-ivory-50 pt-section-sm pb-section">
        <div className="container-site space-y-20">
          {videos.length ? <GalleryVideos videos={videos} /> : null}
          {photos.length ? (
            <section aria-labelledby="gallery-photos-heading">
              {videos.length ? (
                <SectionHeading id="gallery-photos-heading" eyebrow="Gallery" title="Photos" size="sm" className="mb-10" />
              ) : (
                <h2 id="gallery-photos-heading" className="sr-only">
                  Photos
                </h2>
              )}
              <PhotoGallery photos={photos} galleryTitle={gallery.title} />
            </section>
          ) : null}
          {gallery.items.length === 0 ? <GalleryEmpty /> : null}
          <div className="space-y-10">
            <MediaConsentNote />
            <Link
              href="/media"
              className="group inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase"
            >
              <ArrowLeft aria-hidden className="size-3.5 text-gold-700 transition-transform group-hover:-translate-x-1" />
              <span className="link-underline">All galleries</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

function GallerySkeleton() {
  return (
    <div aria-hidden className="surface-dark bg-navy-950">
      <div className="container-site pt-[calc(var(--header-h)+3.5rem)] pb-20">
        <div className="h-3 w-32 animate-pulse rounded bg-white/10" />
        <div className="mt-10 h-3 w-20 animate-pulse rounded bg-white/10" />
        <div className="mt-6 h-12 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="mt-3 h-12 w-1/3 animate-pulse rounded bg-white/10" />
      </div>
    </div>
  );
}

/** One gallery: its videos, then its photographs in a masonry grid with a full-screen viewer. */
export default function GalleryPage({ params }: GalleryPageProps) {
  return (
    <Suspense fallback={<GallerySkeleton />}>
      <GalleryView params={params} />
    </Suspense>
  );
}
