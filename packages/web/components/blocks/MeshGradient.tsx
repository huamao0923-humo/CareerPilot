import { cn } from '@/lib/utils';

interface MeshGradientProps {
  className?: string;
  intensity?: 'subtle' | 'normal' | 'vivid';
}

export function MeshGradient({ className, intensity = 'normal' }: MeshGradientProps) {
  const opacity = {
    subtle: 'opacity-40',
    normal: 'opacity-70',
    vivid: 'opacity-100',
  }[intensity];

  return (
    <div
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div className={cn('absolute inset-0 bg-mesh-hero', opacity)} />
      {/* 動畫 blob 點綴 */}
      <div className="absolute top-0 -left-20 size-[420px] rounded-full bg-violet-brand/30 blur-3xl [animation:var(--animate-blob)]" />
      <div className="absolute top-20 right-0 size-[380px] rounded-full bg-coral/25 blur-3xl [animation:var(--animate-blob)] [animation-delay:-4s]" />
      <div className="absolute bottom-0 left-1/3 size-[460px] rounded-full bg-amber-brand/25 blur-3xl [animation:var(--animate-blob)] [animation-delay:-8s]" />
    </div>
  );
}
