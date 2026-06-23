function SkeletonLine({ width }: { width: string }) {
  return (
    <div
      className="relative h-4 overflow-hidden rounded-md bg-neutral-200"
      style={{ width }}
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="space-y-3"
    >
      <span className="sr-only">Generating explanation…</span>
      <SkeletonLine width="92%" />
      <SkeletonLine width="100%" />
      <SkeletonLine width="85%" />
      <SkeletonLine width="96%" />
      <SkeletonLine width="60%" />
    </div>
  );
}
