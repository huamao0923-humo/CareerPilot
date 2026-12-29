import Link from 'next/link';

export interface AdminTab {
  href: string;
  label: string;
  active: boolean;
}

interface AdminHeaderProps {
  title: string;
  description?: React.ReactNode;
  tabs?: AdminTab[];
}

/** 後台各頁的標題，以及同一種清單的狀態切換 */
export function AdminHeader({ title, description, tabs }: AdminHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {description && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>}
      {tabs && <AdminTabs label={`${title}清單`} tabs={tabs} className="mt-4" />}
    </header>
  );
}

export function AdminTabs({ label, tabs, className }: { label: string; tabs: AdminTab[]; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-1 text-sm">
        {tabs.map(({ href, label, active }) => (
          <li key={label}>
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className="block rounded-[var(--radius-sm)] px-3 py-1.5 font-medium text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
