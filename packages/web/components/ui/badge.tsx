import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide whitespace-nowrap shrink-0 [&>svg]:size-3 [&>svg]:pointer-events-none transition',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground',
        secondary:
          'border-transparent bg-muted text-foreground',
        outline:
          'border-border bg-transparent text-foreground',
        coral:
          'border-transparent bg-coral/10 text-coral',
        emerald:
          'border-transparent bg-emerald-brand/10 text-emerald-brand',
        amber:
          'border-transparent bg-amber-brand/15 text-amber-brand',
        sky:
          'border-transparent bg-sky-brand/10 text-sky-brand',
        violet:
          'border-transparent bg-violet-brand/10 text-violet-brand',
        primary:
          'border-transparent bg-primary/10 text-primary',
        hot:
          'border-transparent bg-gradient-cta text-white shadow-glow-coral',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span';
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
