import { Skeleton } from '@/components/ui/Skeleton';
import { Container } from '@/components/blocks/Container';

export default function Loading() {
  return (
    <Container size="content" className="py-10 space-y-6">
      <header className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6">
        <div className="mb-3 flex justify-between">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="mb-2 h-9 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </header>
      <div className="rounded-[var(--radius-lg)] border border-emerald-brand/20 bg-emerald-brand/5 p-6 space-y-2">
        <Skeleton className="h-3 w-16 bg-emerald-brand/20" />
        <Skeleton className="h-10 w-32 bg-emerald-brand/20" />
        <Skeleton className="h-3 w-24 bg-emerald-brand/20" />
      </div>
      <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 space-y-2">
        <Skeleton className="mb-3 h-6 w-32" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-3" />
        ))}
      </section>
    </Container>
  );
}
