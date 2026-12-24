import { useEffect, useState } from 'react';
import { reportError } from '@shared/errors';
import { onlyWaits } from '@shared/search/words';
import { useDebounced } from './useDebounced';

const SETTLE_MS = 150;

export function useSearch<T>(typed: string, search: (query: string) => Promise<T>) {
  const query = typed.trim();
  const settled = useDebounced(query, SETTLE_MS);
  const [last, setLast] = useState<{ query: string; found: T } | null>(null);
  if (!settled && last) setLast(null);
  useEffect(() => {
    if (!settled) return;
    let live = true;
    search(settled).then(found => { if (live) setLast({ query: settled, found }); }, error => reportError(`search ${settled}`, error));
    return () => { live = false; };
  }, [settled, search]);
  const shown = query ? last : null;
  return { query: shown?.query ?? '', found: shown?.found ?? null, waiting: query !== (shown?.query ?? '') };
}

export const useTextSearch = <T>(typed: string, search: (query: string) => Promise<T>) => useSearch(onlyWaits(typed) ? '' : typed, search);
