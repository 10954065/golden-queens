/** Placeholder rows while a fixture list streams in. */
export function FixtureListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden className="animate-pulse space-y-3">
      <div className="mb-6 h-7 w-48 rounded bg-navy-950/8" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-28 rounded-[4px] bg-navy-950/6 lg:h-24" />
      ))}
    </div>
  );
}
