import Link from 'next/link';
import { Compass, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex size-24 items-center justify-center rounded-full bg-gradient-cta shadow-glow-primary">
          <Compass className="size-12 text-white" />
        </div>
        <div className="mb-2 text-6xl font-extrabold tracking-tight text-gradient-brand">404</div>
        <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-foreground">
          找不到這個頁面
        </h1>
        <p className="mb-8 text-sm text-muted-foreground">
          您要找的頁面可能已經被移除，或網址有誤。
        </p>
        <Button asChild variant="gradient" size="lg">
          <Link href="/">
            <ArrowLeft className="size-4" /> 返回首頁
          </Link>
        </Button>
      </div>
    </main>
  );
}
