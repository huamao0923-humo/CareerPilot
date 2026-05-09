'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Company {
  id?: number;
  name: string;
  taxId: string;
  industry?: string;
  source?: 'LOCAL' | 'GOVT';
}

interface CompanySearchProps {
  variant?: 'hero' | 'inline';
  placeholder?: string;
  className?: string;
}

export default function CompanySearch({
  variant = 'hero',
  placeholder = '輸入公司名稱搜尋（至少 2 字）',
  className,
}: CompanySearchProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setTimeout(() => setIsOpen(false), 100);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const term = searchTerm.trim();
    const timer = setTimeout(async () => {
      if (term.length < 2) {
        setResults([]);
        setIsOpen(false);
        return;
      }
      setIsLoading(true);
      try {
        const res = await fetch(`/api/companies/search?q=${encodeURIComponent(term)}`);
        const data = res.ok ? await res.json() : [];
        setResults(Array.isArray(data) ? data : []);
        setIsOpen(true);
      } catch {
        setResults([]);
        setIsOpen(true);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSelect = (company: Company) => {
    setSearchTerm(company.name);
    setIsOpen(false);
    if (company.id) router.push(`/companies/${company.id}`);
  };

  return (
    <div className={cn('relative w-full', className)} ref={wrapperRef}>
      <div
        className={cn(
          'relative flex items-center transition-all',
          variant === 'hero' &&
            'rounded-[var(--radius-md)] border border-border/60 bg-card/90 backdrop-blur-md shadow-xl shadow-primary/10 focus-within:border-primary/50 focus-within:shadow-glow-primary',
          variant === 'inline' &&
            'rounded-[var(--radius)] border border-border bg-card focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15'
        )}
      >
        <Search className="absolute left-4 size-5 text-muted-foreground" />
        <input
          type="text"
          placeholder={placeholder}
          className={cn(
            'w-full bg-transparent pl-12 pr-12 text-foreground placeholder:text-muted-foreground outline-none font-medium',
            variant === 'hero' ? 'h-14 text-base' : 'h-11 text-sm'
          )}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
        />
        {isLoading && (
          <Loader2 className="absolute right-4 size-5 animate-spin text-muted-foreground" />
        )}
      </div>

      {isOpen && (
        <ul className="absolute z-50 mt-2 w-full max-h-72 overflow-y-auto rounded-[var(--radius-md)] border border-border/60 bg-popover shadow-xl text-left">
          {results.length > 0 ? (
            results.map((company, idx) => (
              <li
                key={`${company.taxId || company.id}-${idx}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(company);
                }}
                className="cursor-pointer border-b border-border/50 px-4 py-3 transition-colors last:border-b-0 hover:bg-muted"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-bold text-foreground break-all">{company.name}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                      company.industry
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {company.industry || '產業待標記'}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">
                  統編：{company.taxId || 'N/A'}
                </span>
              </li>
            ))
          ) : (
            !isLoading && (
              <li className="p-6 text-center text-sm text-muted-foreground">找不到相關公司</li>
            )
          )}
        </ul>
      )}
    </div>
  );
}
