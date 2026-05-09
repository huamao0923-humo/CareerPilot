import { CardGridSkeleton, PageHeaderSkeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen">
      <div className="bg-gray-900 h-12 animate-pulse" />
      <div className="max-w-6xl mx-auto px-4 py-12">
        <PageHeaderSkeleton />
        <section className="mb-16">
          <div className="h-8 w-48 bg-gray-200 rounded mb-6 animate-pulse" />
          <CardGridSkeleton count={6} />
        </section>
        <section className="mb-16">
          <div className="h-8 w-48 bg-gray-200 rounded mb-6 animate-pulse" />
          <CardGridSkeleton count={6} />
        </section>
      </div>
    </div>
  );
}
