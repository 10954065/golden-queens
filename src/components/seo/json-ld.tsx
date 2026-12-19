import { serializeJsonLd, type JsonLdObject } from "@/lib/seo";

/**
 * Inline structured data. Only ever pass verified information: search engines
 * read this as a statement of fact about the club.
 */
export function JsonLd({ data }: { data: JsonLdObject }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
