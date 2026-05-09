'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader2, Search } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Company {
  id?: number;
  name: string;
  taxId?: string;
  industry?: string;
  source?: 'LOCAL' | 'GOVT';
}

export default function CompanySearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (company: Company) => void;
}) {
  const [term, setTerm] = useState(value);
  const [results, setResults] = useState<Company[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const q = term.trim();
    const timer = setTimeout(async () => {
      if (q.length < 2) {
        setResults([]);
        setOpen(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/companies/search?q=${encodeURIComponent(q)}`);
        const data = res.ok ? await res.json() : [];
        setResults(Array.isArray(data) ? data : []);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [term]);

  const handleSelect = (c: Company) => {
    setTerm(c.name);
    setOpen(false);
    onChange({
      id: c.id,
      name: c.name,
      taxId: c.taxId,
      industry: c.industry,
      source: c.source,
    });
  };

  const handleBlur = () => {
    setTimeout(() => {
      if (term.trim().length >= 2 && results.length === 0) {
        onChange({ name: term.trim(), taxId: '', industry: '' });
      }
      setOpen(false);
    }, 200);
  };

  return (
    <div className="relative space-y-1.5" ref={wrapRef}>
      <Label htmlFor="company-search">公司名稱</Label>
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="company-search"
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onBlur={handleBlur}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="輸入公司名稱（至少 2 字）"
          className={cn(
            'flex h-11 w-full rounded-[var(--radius)] border border-border bg-card px-4 pl-10 py-2 text-sm font-medium text-foreground transition-all',
            'placeholder:text-muted-foreground',
            'focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20'
          )}
          required
        />
        {loading && (
          <Loader2 className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {open && (
        <ul className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-[var(--radius-md)] border border-border/60 bg-popover shadow-lg">
          {results.length > 0 ? (
            results.map((c, i) => (
              <li
                key={`${c.taxId || c.id}-${i}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(c);
                }}
                className="cursor-pointer border-b border-border/50 px-3 py-2.5 transition-colors last:border-0 hover:bg-muted"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-foreground">{c.name}</span>
                  {c.industry && (
                    <Badge variant="primary" className="text-[10px]">
                      {c.industry}
                    </Badge>
                  )}
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">
                  統編：{c.taxId || 'N/A'}
                </span>
              </li>
            ))
          ) : (
            <li className="p-3 text-center text-xs text-muted-foreground">
              找不到，將視為{' '}
              <span className="font-bold text-primary">新公司</span>（+30 T 幣獎勵）
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
