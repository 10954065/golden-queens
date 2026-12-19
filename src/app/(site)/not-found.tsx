import { NotFoundContent } from "@/components/feedback/not-found-content";

/**
 * Rendered inside the site layout when a page calls `notFound()` (for example an
 * unknown player profile), so the header and footer are not duplicated. Next.js
 * adds the noindex robots tag.
 */
export default function SiteNotFound() {
  return <NotFoundContent />;
}
