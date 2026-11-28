export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton-shimmer ${className}`} aria-hidden="true" />;
}

export function WorkshopCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-[4/3] w-full rounded-[16px]" />
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-4 w-3/5 rounded-md" />
          <Skeleton className="h-4 w-9 rounded-md" />
        </div>
        <Skeleton className="h-3.5 w-2/5 rounded-md" />
        <Skeleton className="h-4 w-24 rounded-md" />
      </div>
    </div>
  );
}

export function PartCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-[4/3] w-full rounded-[16px]" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-4/5 rounded-md" />
        <Skeleton className="h-3.5 w-1/2 rounded-md" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-4 w-20 rounded-md" />
          <Skeleton className="h-8 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}
