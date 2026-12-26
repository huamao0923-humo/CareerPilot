import { cn } from '@/lib/utils';

interface ExternalLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/** 編輯內容引用的外部網站；不替對方背書，所以加 nofollow。 */
export function ExternalLink({ href, children, className }: ExternalLinkProps) {
  return (
    // relative：網址被截短時，讀屏文字才不會落在截斷範圍外把頁面撐寬
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className={cn('relative', className)}>
      {children}
      <span className="sr-only">（在新分頁開啟）</span>
    </a>
  );
}
