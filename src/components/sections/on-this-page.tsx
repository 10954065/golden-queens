export type PageAnchor = { id: string; label: string };

/** Jump links to the sections of a long page, shown in its dark hero. */
export function OnThisPage({ anchors }: { anchors: readonly PageAnchor[] }) {
  return (
    <nav aria-label="On this page" className="mt-10 animate-fade [animation-delay:550ms]">
      <ul className="flex flex-wrap gap-2">
        {anchors.map((anchor) => (
          <li key={anchor.id}>
            <a
              href={`#${anchor.id}`}
              className="inline-flex min-h-10 items-center rounded-full border border-white/20 bg-white/[0.04] px-4 font-display text-[0.7rem] font-semibold tracking-[0.14em] text-ivory-50/85 uppercase backdrop-blur-sm transition-colors duration-300 hover:border-gold-300/70 hover:bg-white/10 hover:text-ivory-50"
            >
              {anchor.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
