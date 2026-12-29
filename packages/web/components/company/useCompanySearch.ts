'use client';

import { useEffect, useState } from 'react';
import type { CompanySearchItem, RegisteredCompanyItem } from '@careerpilot/shared';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';

interface SearchState {
  /** 這份結果對應的關鍵字，用來分辨「還在查」和「查過了但沒有」 */
  term: string;
  items: CompanySearchItem[];
  registered: RegisteredCompanyItem[];
  error?: string;
}

/** withRegister：一併查財政部登記、站上還沒有的公司 */
export function useCompanySearch(query: string, withRegister = false) {
  const term = query.trim();
  const [state, setState] = useState<SearchState>({ term: '', items: [], registered: [] });

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const [items, registered] = await Promise.all([
          api.searchCompanies(term, controller.signal),
          // 登記名冊只是輔助，查不到時仍可自己輸入名稱
          withRegister && term.length >= 2 ? api.searchRegister(term, controller.signal).catch(() => []) : [],
        ]);
        if (!controller.signal.aborted) setState({ term, items, registered });
      } catch (error) {
        if (!controller.signal.aborted) setState({ term, items: [], registered: [], error: readableError(error) });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, withRegister]);

  const loading = term !== '' && state.term !== term;
  return {
    term,
    loading,
    items: term && !loading ? state.items : [],
    registered: term && !loading ? state.registered : [],
    error: loading ? undefined : state.error,
  };
}
