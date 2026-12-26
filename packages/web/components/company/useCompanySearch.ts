'use client';

import { useEffect, useState } from 'react';
import type { CompanySearchItem } from '@careerpilot/shared';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';

interface SearchState {
  /** 這份結果對應的關鍵字，用來分辨「還在查」和「查過了但沒有」 */
  term: string;
  items: CompanySearchItem[];
  error?: string;
}

export function useCompanySearch(query: string) {
  const term = query.trim();
  const [state, setState] = useState<SearchState>({ term: '', items: [] });

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const items = await api.searchCompanies(term, controller.signal);
        setState({ term, items });
      } catch (error) {
        if (!controller.signal.aborted) setState({ term, items: [], error: readableError(error) });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const loading = term !== '' && state.term !== term;
  return {
    term,
    loading,
    items: term && !loading ? state.items : [],
    error: loading ? undefined : state.error,
  };
}
