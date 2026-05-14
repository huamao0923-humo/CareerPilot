import { cn } from '@/lib/utils';

interface MeshGradientProps {
  className?: string;
  intensity?: 'subtle' | 'normal' | 'vivid';
  tone?: 'light' | 'dark';
}

export function MeshGradient({ className, intensity = 'normal', tone = 'light' }: MeshGradientProps) {
  const opacity = {
    subtle: 'opacity-40',
    normal: 'opacity-70',
    vivid: 'opacity-100',
  }[intensity];

  const meshClass = tone === 'dark' ? 'bg-hero-dark' : 'bg-mesh-hero';

  return (
    <div
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div className={cn('absolute inset-0', meshClass, opacity)} />
      {/* 藍色 blob 點綴 */}
      <div
        className={cn(
          'absolute top-0 -left-20 size-105 rounded-full blur-3xl [animation:var(--animate-blob)]',
          tone === 'dark' ? 'bg-brand-icy/30' : 'bg-brand-career-blue/25'
        )}
      />
      <div
        className={cn(
          'absolute top-20 right-0 size-95 rounded-full blur-3xl [animation:var(--animate-blob)] [animation-delay:-4s]',
          tone === 'dark' ? 'bg-brand-sky/30' : 'bg-brand-sky/20'
        )}
      />
      <div
        className={cn(
          'absolute bottom-0 left-1/3 size-115 rounded-full blur-3xl [animation:var(--animate-blob)] [animation-delay:-8s]',
          tone === 'dark' ? 'bg-brand-light/20' : 'bg-brand-light/25'
        )}
      />
    </div>
  );
}
