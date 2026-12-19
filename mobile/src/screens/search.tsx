import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import type { AppKind as SearchKind } from '@/lib/searchAll';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { back } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import { SearchResults, useAppSearch } from '@/components/SearchResults';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useRecentSearches } from '@/lib/recentSearches';
import RecentSearches from '@/components/RecentSearches';
import { useKeys } from '@/lib/hooks/useKeys';
import { useIsFocused } from 'expo-router';
import { SearchKinds } from '@/components/SearchKinds';

// see docs/plans/search-everything.md
export default function SearchScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const top = useRef(0);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<SearchKind | null>(null);
  useAdjustOn([query], () => setOpen(null));
  const { found, waiting } = useAppSearch(query);
  const recent = useRecentSearches('all');
  const focused = useIsFocused();
  useKeys(press => {
    if (!focused || press.key !== 'Escape' || press.meta || press.ctrl || press.alt) return false;
    if (open) setOpen(null);
    else if (query) setQuery('');
    else back();
    return true;
  });
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (open ? setOpen(null) : back())} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث', label: 'ابحث في كل شيء', onSubmitEditing: () => recent.remember(query) }} />
      <ScrollView ref={scroll} onScroll={event => { top.current = event.nativeEvent.contentOffset.y; shrink(event); }} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace + 4, paddingBottom: bottom, gap: 14 }}>
        {!waiting && found.query !== '' && !(open ? found.groups.some(group => group.kind === open) : found.groups.length) && <Empty text="لا توجد نتيجة مطابقة." palette={palette} />}
        {query.trim() === '' && (
          <>
            <RecentSearches title="بحثت مؤخرًا" searches={recent.searches} onPick={setQuery} onForget={recent.forget} onForgetAll={recent.forgetAll} palette={palette} />
            <SearchKinds palette={palette} />
          </>
        )}
        <SearchResults groups={found.groups} open={open} onOpen={setOpen} onPick={() => recent.remember(found.query)} palette={palette} />
      </ScrollView>
    </View>
  );
}
