export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-(--color-border)">
      <div className="bg-(--color-bg-secondary) p-3 border-b border-(--color-border)">
        <div className="h-4 bg-(--color-border) rounded w-1/4 animate-pulse" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 border-b border-(--color-border) last:border-0">
          <div className="h-4 w-4 bg-(--color-border) rounded animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-(--color-border) rounded w-3/4 animate-pulse" />
            <div className="h-3 bg-(--color-border) rounded w-1/2 animate-pulse" />
          </div>
          <div className="h-6 w-16 bg-(--color-border) rounded-full animate-pulse" />
          <div className="h-6 w-12 bg-(--color-border) rounded-full animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-(--color-border) p-6 space-y-4">
      <div className="h-6 bg-(--color-border) rounded w-1/3 animate-pulse" />
      <div className="h-4 bg-(--color-border) rounded w-full animate-pulse" />
      <div className="h-4 bg-(--color-border) rounded w-2/3 animate-pulse" />
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-(--color-border)">
        <div className="h-4 bg-(--color-border) rounded w-1/2 animate-pulse" />
        <div className="h-4 bg-(--color-border) rounded w-1/2 animate-pulse" />
      </div>
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="p-4 rounded-xl border border-(--color-border) space-y-2">
      <div className="h-3 bg-(--color-border) rounded w-1/2 animate-pulse" />
      <div className="h-8 bg-(--color-border) rounded w-1/3 animate-pulse" />
    </div>
  );
}
