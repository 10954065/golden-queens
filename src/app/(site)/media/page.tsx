import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { ClubPhotoLibrary } from "@/components/media/club-photo-library";
import { GalleryBrowser } from "@/components/media/gallery-browser";
import { MediaConsentNote } from "@/components/media/media-consent-note";
import { VideoPlayer } from "@/components/media/video-player";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { GALLERY_CATEGORIES } from "@/content/gallery-categories";
import { buildClubLibrary } from "@/features/media/club-library";
import { getMediaOverview } from "@/features/media/queries";
import type { GalleryCard, VideoHighlight } from "@/features/media/repository";
import { allPhotos } from "@/lib/photos";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

/** The club's own photography, from the processed manifest. Static, so it shows even when the database cannot. */
const CLUB_LIBRARY = buildClubLibrary(allPhotos());

const FIRST_SECTION = "bg-ivory-50 pt-section-sm pb-section";
const NEXT_SECTION = "border-t border-navy-950/10 bg-ivory-100 py-section";

export async function generateMetadata(): Promise<Metadata> {
  const { galleries, videos } = await getMediaOverview();
  return withDemoRobots(
    pageMetadata({
      title: "Media",
      description:
        "Photo galleries and video from Golden Queens Sporting Club in Greater Accra, Ghana: matches, training, the team, events and the community.",
      path: "/media",
    }),
    galleries.some((gallery) => gallery.isDemo) || videos.some((video) => video.isDemo),
  );
}

function VideoTile({ video, sizes, className }: { video: VideoHighlight; sizes: string; className?: string }) {
  return (
    <figure className={className}>
      <VideoPlayer video={video.video} title={video.title} poster={video.poster} sizes={sizes} />
      <figcaption className="mt-4 space-y-2">
        {video.title ? <p className="font-display text-lg leading-snug font-bold text-ivory-50">{video.title}</p> : null}
        {video.caption ? <p className="text-sm leading-relaxed text-ivory-50/70">{video.caption}</p> : null}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
          <Link
            href={`/media/${video.gallery.slug}`}
            className="group inline-flex items-center gap-2 font-display text-[0.68rem] font-semibold tracking-[0.14em] text-gold-300 uppercase"
          >
            <span className="link-underline">From {video.gallery.title}</span>
            <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
          {video.credit ? <span className="text-xs text-ivory-50/60">Video: {video.credit}</span> : null}
          {video.isDemo ? <DemoBadge /> : null}
        </div>
      </figcaption>
    </figure>
  );
}

function VideoHighlights({ videos }: { videos: readonly VideoHighlight[] }) {
  const [lead, ...rest] = videos;
  if (!lead) return null;
  return (
    <section aria-labelledby="videos-heading" className="surface-dark grain relative bg-navy-950 py-section text-ivory-50">
      <div className="container-site">
        <SectionHeading
          id="videos-heading"
          eyebrow="Watch"
          title="Video and highlights"
          size="sm"
          lead="The latest clips from our galleries. Nothing loads from the video service until you press play."
        />
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <Reveal className={rest.length ? "lg:col-span-8" : "lg:col-span-10"}>
            <VideoTile video={lead} sizes="(min-width: 1024px) 60vw, 100vw" />
          </Reveal>
          {rest.length ? (
            <div className="grid content-start gap-10 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              {rest.map((video, index) => (
                <Reveal key={video.id} delay={0.06 * (index + 1)}>
                  <VideoTile video={video} sizes="(min-width: 1024px) 28vw, (min-width: 640px) 47vw, 100vw" />
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ClubPhotography({ className, children }: { className: string; children?: ReactNode }) {
  return (
    <section aria-labelledby="club-photos-heading" className={className}>
      <div className="container-site">
        <SectionHeading
          id="club-photos-heading"
          eyebrow="Club photography"
          title="Life on the pitch"
          size="sm"
          lead="The club's own photographs of training, games and conditioning work, and of the players together."
        />
        <div className="mt-10">
          <ClubPhotoLibrary photos={CLUB_LIBRARY} />
        </div>
        {children}
      </div>
    </section>
  );
}

function MediaEmpty() {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <SectionHeading
          id="galleries-heading"
          eyebrow="Coming soon"
          title="Match and event galleries"
          size="sm"
          lead="Galleries from individual matches and club events will appear here as the club publishes them. Each one is checked for permission before it goes live."
        />
      </div>
      <ul className="grid gap-px overflow-hidden rounded-[4px] border border-navy-950/10 bg-navy-950/10 sm:grid-cols-2 lg:col-span-7">
        {GALLERY_CATEGORIES.map((category) => (
          <li key={category.value} className="bg-white p-6">
            <p className="font-display text-sm font-bold tracking-[0.08em] text-navy-950 uppercase">{category.label}</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{category.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MediaUnavailable() {
  return (
    <div role="status" className="max-w-2xl rounded-[4px] border border-navy-950/10 bg-white p-8">
      <h2 id="galleries-heading" className="font-display text-lg font-bold text-navy-950">
        Galleries unavailable
      </h2>
      <p className="mt-2 text-stone-600">The galleries can&apos;t be loaded right now. Please try again in a few minutes.</p>
    </div>
  );
}

function GalleryGridSkeleton() {
  return (
    <div aria-hidden className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index}>
          <div className="aspect-[4/3] animate-pulse rounded-[4px] bg-navy-950/5" />
          <div className="mt-5 h-3 w-24 animate-pulse rounded bg-navy-950/5" />
          <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-navy-950/5" />
        </div>
      ))}
    </div>
  );
}

/** Published galleries, the "coming soon" panel when there are none, or a notice when they cannot be loaded. */
function GalleriesSection({
  galleries,
  ok,
  className,
  children,
}: {
  galleries: readonly GalleryCard[];
  ok: boolean;
  className: string;
  children?: ReactNode;
}) {
  let body: ReactNode = <MediaEmpty />;
  if (!ok) body = <MediaUnavailable />;
  else if (galleries.length) {
    body = (
      <>
        <SectionHeading id="galleries-heading" eyebrow="Galleries" title="Matchdays, training and more" size="sm" />
        <div className="mt-10">
          <GalleryBrowser galleries={galleries} />
        </div>
      </>
    );
  }
  return (
    <section aria-labelledby="galleries-heading" className={className}>
      <div className="container-site">
        {body}
        {children}
      </div>
    </section>
  );
}

/**
 * Published galleries lead when there are any, with the club's photography
 * after them; otherwise the photography leads. The consent note closes the
 * last light section, or follows the video band.
 */
async function MediaContent() {
  const { galleries, videos, ok } = await getMediaOverview();
  const hasVideos = ok && videos.length > 0;
  const note = hasVideos ? null : <MediaConsentNote className="mt-16" />;

  return (
    <>
      {ok && galleries.length ? (
        <>
          <GalleriesSection galleries={galleries} ok={ok} className={FIRST_SECTION} />
          <ClubPhotography className={NEXT_SECTION}>{note}</ClubPhotography>
        </>
      ) : (
        <>
          <ClubPhotography className={FIRST_SECTION} />
          <GalleriesSection galleries={galleries} ok={ok} className={NEXT_SECTION}>
            {note}
          </GalleriesSection>
        </>
      )}
      {hasVideos ? (
        <>
          <VideoHighlights videos={videos} />
          <div className="bg-ivory-50 py-section-sm">
            <div className="container-site">
              <MediaConsentNote />
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

/** The media hub: galleries by category, the club's photography, the latest video, and how images are published. */
export default function MediaPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Media", path: "/media" }])} />
      <PageHero
        variant="compact"
        eyebrow="Media"
        title={["Photos and", "video."]}
        photo="high-five"
        crumbs={[{ label: "Media" }]}
        lead={<p>Galleries from matchdays, training and club events, with video from the pitch.</p>}
      />
      <Suspense
        fallback={
          <>
            <ClubPhotography className={FIRST_SECTION} />
            <section aria-label="Galleries" className={NEXT_SECTION}>
              <div className="container-site">
                <GalleryGridSkeleton />
              </div>
            </section>
          </>
        }
      >
        <MediaContent />
      </Suspense>
    </>
  );
}
