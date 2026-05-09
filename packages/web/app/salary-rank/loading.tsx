import { Skeleton } from '@/components/ui/Skeleton';
import { Container } from '@/components/blocks/Container';

export default function Loading() {
  return (
    <div className="min-h-screen pb-20">
      <section className="relative overflow-hidden border-b border-border/50 bg-mesh-hero py-14">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Skeleton className="mx-auto mb-5 h-7 w-32 rounded-full" />
          <Skeleton className="mx-auto mb-3 h-10 w-64" />
          <Skeleton className="mx-auto h-4 w-72" />
        </div>
      </section>

      <Container className="py-10 space-y-10">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-[var(--radius-lg)]" />
          ))}
        </div>

        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-8">
          <Skeleton className="mb-6 h-8 w-48" />
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="mb-3.5">
              <div className="mb-1.5 flex justify-between">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-3 rounded-full" />
            </div>
          ))}
        </section>

        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-8">
          <Skeleton className="mb-6 h-8 w-48" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 16 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-[var(--radius-md)]" />
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
