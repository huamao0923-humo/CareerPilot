import { CardGridSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { Container } from '@/components/blocks/Container';

export default function Loading() {
  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden border-b border-border/50 bg-mesh-hero py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Skeleton className="mx-auto mb-5 h-7 w-40 rounded-full" />
          <Skeleton className="mx-auto mb-3 h-12 w-72" />
          <Skeleton className="mx-auto mb-8 h-4 w-96" />
          <Skeleton className="mx-auto h-14 w-full max-w-xl rounded-[var(--radius-md)]" />
        </div>
      </section>

      <Container className="py-12">
        <Skeleton className="mb-8 h-32 rounded-[var(--radius-lg)]" />
        <div className="space-y-12">
          {[0, 1].map((i) => (
            <section key={i}>
              <Skeleton className="mb-6 h-7 w-48" />
              <CardGridSkeleton count={6} />
            </section>
          ))}
        </div>
      </Container>
    </div>
  );
}
