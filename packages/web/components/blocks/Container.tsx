import * as React from 'react';
import { cn } from '@/lib/utils';

export type Size = 'wide' | 'default' | 'content' | 'narrow';

const sizeClasses: Record<Size, string> = {
  /** 與導覽列同寬 */
  wide: 'max-w-[96rem] px-4 sm:px-6 lg:px-8',
  default: 'max-w-7xl px-4 sm:px-6 lg:px-8',
  content: 'max-w-5xl px-4 sm:px-6',
  narrow: 'max-w-md px-4',
};

type ContainerProps<T extends React.ElementType = 'div'> = {
  as?: T;
  size?: Size;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>;

export function Container<T extends React.ElementType = 'div'>({
  as,
  size = 'default',
  className,
  children,
  ...props
}: ContainerProps<T>) {
  const Comp = (as ?? 'div') as React.ElementType;
  return (
    <Comp className={cn('mx-auto w-full', sizeClasses[size], className)} {...props}>
      {children}
    </Comp>
  );
}
