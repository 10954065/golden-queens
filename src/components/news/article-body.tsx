import Link from "next/link";
import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "cn";
import { VideoPlayer } from "@/components/media/video-player";
import { toVideoEmbed } from "@/features/media/video";
import { isExternalHref, standaloneVideoLink, type MarkdownNode } from "@/features/news/markdown";

/*
 * Article bodies are Markdown written in the admin. Rendering is safe by
 * construction: raw HTML is dropped (skipHtml), link and image URLs pass
 * through react-markdown's default allow-list (http, https, mailto and
 * relative), and inline images are not rendered at all, because every photo
 * on the site must come from the media library where usage consent is
 * recorded. A YouTube or Vimeo link on its own line becomes a video player.
 */

type Props<Tag extends keyof React.JSX.IntrinsicElements> = React.JSX.IntrinsicElements[Tag] & ExtraProps;

/** react-markdown passes each element its syntax-tree node; it must not reach the DOM as an attribute. */
function withoutNode<P extends ExtraProps>(props: P): Omit<P, "node"> {
  const rest: P = { ...props };
  delete rest.node;
  return rest;
}

const linkClass =
  "font-medium text-navy-950 underline decoration-gold-500 decoration-2 underline-offset-4 transition-colors hover:text-navy-700 hover:decoration-navy-700";

function Paragraph({ node, children, ...props }: Props<"p">) {
  const link = standaloneVideoLink(node as MarkdownNode | undefined);
  const video = link ? toVideoEmbed(link.provider, link.id) : null;
  if (video) {
    return (
      <figure className="my-10">
        <VideoPlayer video={video} title={link?.label ?? ""} poster={null} sizes="(min-width: 1024px) 720px, 100vw" />
        {link?.label ? <figcaption className="mt-3 text-sm text-stone-500">{link.label}</figcaption> : null}
      </figure>
    );
  }
  return (
    <p {...props} className="mt-6 text-lg leading-[1.8] text-stone-700">
      {children}
    </p>
  );
}

function Anchor(allProps: Props<"a">) {
  const { href = "", children, ...props } = withoutNode(allProps);
  // react-markdown empties a link whose address is not allowed (javascript: and the like): keep only its text.
  if (!href) return <>{children}</>;
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={linkClass}>
        {children}
      </Link>
    );
  }
  return (
    <a {...props} href={href} rel={isExternalHref(href) ? "noopener noreferrer" : undefined} className={linkClass}>
      {children}
    </a>
  );
}

const components: Components = {
  h1: (props) => (
    <h2 {...withoutNode(props)} className="mt-14 font-display text-2xl font-extrabold text-balance text-navy-950 uppercase sm:text-3xl" />
  ),
  h2: (props) => (
    <h2 {...withoutNode(props)} className="mt-14 font-display text-2xl font-extrabold text-balance text-navy-950 uppercase sm:text-3xl" />
  ),
  h3: (props) => (
    <h3 {...withoutNode(props)} className="mt-10 font-display text-xl font-bold text-balance text-navy-950" />
  ),
  h4: (props) => (
    <h4 {...withoutNode(props)} className="mt-8 font-display text-sm font-bold tracking-[0.14em] text-navy-950 uppercase" />
  ),
  h5: (props) => (
    <h4 {...withoutNode(props)} className="mt-8 font-display text-sm font-bold tracking-[0.14em] text-navy-950 uppercase" />
  ),
  h6: (props) => (
    <h4 {...withoutNode(props)} className="mt-8 font-display text-sm font-bold tracking-[0.14em] text-navy-950 uppercase" />
  ),
  p: Paragraph,
  a: Anchor,
  strong: (props) => <strong {...withoutNode(props)} className="font-semibold text-navy-950" />,
  blockquote: (props) => (
    <blockquote
      {...withoutNode(props)}
      className="my-12 border-l-4 border-gold-500 pl-6 font-display text-xl leading-snug font-bold text-navy-950 sm:pl-8 sm:text-2xl [&>p]:mt-0 [&>p]:font-display [&>p]:text-inherit [&>p]:leading-snug [&>p]:text-navy-950"
    />
  ),
  ul: (props) => (
    <ul {...withoutNode(props)} className="mt-6 list-disc space-y-2 pl-6 text-lg leading-relaxed text-stone-700 marker:text-gold-600" />
  ),
  ol: (props) => (
    <ol {...withoutNode(props)} className="mt-6 list-decimal space-y-2 pl-6 text-lg leading-relaxed text-stone-700 marker:font-display marker:font-bold marker:text-gold-700" />
  ),
  li: (props) => <li {...withoutNode(props)} className="pl-1 [&>p]:mt-2" />,
  hr: (props) => <hr {...withoutNode(props)} className="my-14 border-navy-950/10" />,
  table: (props) => (
    <div className="my-10 overflow-x-auto">
      <table {...withoutNode(props)} className="w-full min-w-[28rem] text-left text-sm text-stone-700" />
    </div>
  ),
  th: (props) => (
    <th
      {...withoutNode(props)}
      className="border-b-2 border-navy-950 py-3 pr-4 font-display text-xs font-semibold tracking-[0.14em] text-navy-950 uppercase"
    />
  ),
  td: (props) => <td {...withoutNode(props)} className="border-b border-navy-950/10 py-3 pr-4 tabular" />,
  pre: (props) => (
    <pre {...withoutNode(props)} className="my-8 overflow-x-auto rounded-[4px] bg-navy-950 p-5 text-sm text-ivory-50 [&>code]:bg-transparent [&>code]:p-0" />
  ),
  code: (props) => <code {...withoutNode(props)} className="rounded bg-navy-950/5 px-1.5 py-0.5 text-[0.9em]" />,
};

/** The article text, in a measured editorial column with a gold drop capital. */
export function ArticleBody({ markdown, className }: { markdown: string; className?: string }) {
  return (
    <div
      className={cn(
        "[&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mt-1 [&>p:first-child]:first-letter:mr-3 [&>p:first-child]:first-letter:font-display [&>p:first-child]:first-letter:text-[4.25rem] [&>p:first-child]:first-letter:leading-[0.8] [&>p:first-child]:first-letter:font-extrabold [&>p:first-child]:first-letter:text-gold-600",
        "[&>:first-child]:mt-0",
        className,
      )}
    >
      <Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={["img"]} components={components}>
        {markdown}
      </Markdown>
    </div>
  );
}
