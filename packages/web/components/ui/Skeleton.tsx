import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-[var(--radius)] bg-muted', className)}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-card rounded-[var(--radius-lg)] border border-border/60 p-6 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="h-6 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-4" />
      <div className="bg-muted rounded-[var(--radius)] p-3 mb-3 space-y-2">
        <Skeleton className="h-3 w-12 bg-border" />
        <Skeleton className="h-5 w-24 bg-border" />
        <Skeleton className="h-3 w-20 bg-border" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-3" />
        <Skeleton className="h-3" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="text-center mb-12 animate-pulse">
      <Skeleton className="h-5 w-24 rounded-full mx-auto mb-4" />
      <Skeleton className="h-10 w-64 mx-auto mb-2" />
      <Skeleton className="h-4 w-48 mx-auto" />
    </div>
  );
}
