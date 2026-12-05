import { recentSearches } from './settings';

export const RECENT_KEPT = 10;

export const typedSearch = (query: string) => query.trim().replace(/\s+/g, ' ');

export function withSearch(list: readonly string[], query: string): string[] {
  const typed = typedSearch(query);
  if (!typed) return [...list];
  return [typed, ...list.filter(search => search !== typed)].slice(0, RECENT_KEPT);
}

export function useRecentSearches(scope: string) {
  const [all, set] = recentSearches.use();
  const searches = all[scope] ?? [];
  const put = (list: string[]) => {
    const { [scope]: _dropped, ...rest } = recentSearches.get();
    set(list.length ? { ...rest, [scope]: list } : rest);
  };
  return {
    searches,
    remember: (query: string) => { if (typedSearch(query)) put(withSearch(recentSearches.get()[scope] ?? [], query)); },
    forget: (search: string) => put((recentSearches.get()[scope] ?? []).filter(item => item !== search)),
    forgetAll: () => put([]),
  };
}
