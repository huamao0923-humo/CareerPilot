'use client';

import { usePathname } from 'next/navigation';

interface SiteChromeProps {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}

/** 前台的導覽列與頁尾；後台有自己的版面（app/admin/layout.tsx） */
export function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return children;
  return (
    <>
      {header}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      {footer}
    </>
  );
}
