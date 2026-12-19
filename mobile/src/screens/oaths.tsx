import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { holdsTerms } from '@shared/quran/searchAll';
import Empty from '@/ui/Empty';
import { BY_QUOTES, OATH_BY, OATH_QUOTES, citesOf, kindQuotes, oathSections, sectionQuotes, type OathBy } from '@shared/quran/oathSources';
import { buildOaths, oathPlace, oathSearchText, type OathKind, type OathView } from '@shared/quran/oaths';
import { Text } from '@/ui/Text';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { editionsOf, mushafSource } from '@shared/quiz/sources';
import TopBar from '@/ui/TopBar';
import UnderBar, { useUnderBarSpace } from '@/ui/UnderBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { ayahMushafWords } from '@/lib/mushaf';
import { appScroll, useShrinkOnScroll } from '@/lib/chrome';
import { readAyah } from '@/lib/openReader';
import { usePalette, type Palette } from '@/lib/theme';
import OathWords from '@/components/OathWords';
import IconButton from '@/ui/IconButton';
import OpenPart from '@/ui/OpenPart';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import Tabs from '@/ui/Tabs';
import Chip from '@/ui/Chip';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';
import Animated from 'react-native-reanimated';
import { useSwitchIn } from '@/ui/switchIn';

const KINDS: { kind: OathKind; label: string }[] = [{ kind: 'allah', label: 'أقسم الله' }, { kind: 'others', label: 'أقسم غيره' }];
const BUILT = { allah: buildOaths('allah', ayahMushafWords), others: buildOaths('others', ayahMushafWords) };
const BY_ID = new Map(BUILT.allah.map(oath => [oath.id, oath]));

type Row = { head: ReturnType<typeof oathSections>[number] } | { oath: OathView };
const rowsOf = (kind: OathKind, by: OathBy | null, query = ''): Row[] => {
  const held = (oath: OathView) => !query.trim() || holdsTerms(oathSearchText(oath, num), query);
  if (kind === 'others') return BUILT.others.filter(held).map(oath => ({ oath }));
  return oathSections(by).flatMap(head => {
    const oaths = head.oaths.map(id => BY_ID.get(id)!).filter(held);
    return oaths.length ? [{ head }, ...oaths.map(oath => ({ oath }))] : [];
  });
};

function OathCard({ oath, palette }: { oath: OathView; palette: Palette }) {
  const place = oathPlace(oath, num);
  const quotes = OATH_QUOTES[oath.id];
  return (
    <View style={{ gap: 2 }}>
      <OpenPart onPress={() => readAyah(oath.id)} hint={`يفتح ${place} في المصحف`} style={{ paddingHorizontal: 4 }}>
        <Text accessibilityRole="header" style={{ fontSize: 16, fontWeight: '700', color: palette.ink }}>{place}</Text>
        {oath.who && <Text style={{ color: palette.muted, fontSize: 14 }}>{oath.who}</Text>}
      </OpenPart>
      <SharedCard palette={palette} pad={[6, 14]} source={[...(quotes ? [{ line: citesOf(quotes), quotes, editions: editionsOf(quotes) }] : []), ...sourcesOf([mushafSource(oath.id)])]}
        lead={<IconButton name="المصحف" Icon={FEATURE_ICON.mushaf} label={`افتح ${place} في المصحف`} onPress={() => readAyah(oath.id)} />}
        shareHead={<ShareHead title={place} sub={oath.who} palette={palette} />} shareLabel={`شارك ${place}`} saves={{ kind: 'oath', item: oath.id, text: place }}>
        <OathWords oath={oath} palette={palette} />
      </SharedCard>
    </View>
  );
}

// see docs/plans/quran-oaths-full.md
export default function OathsScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const [topSpace, setUnder] = useUnderBarSpace();
  const list = useRef<ComponentRef<typeof FlatList<Row>>>(null);
  const top = useRef(0);
  const { at } = useLocalSearchParams<{ at?: string }>();
  const [kind, setKind] = useState<OathKind>(() => (BUILT.others.some(oath => oath.id === at) ? 'others' : 'allah'));
  const [by, setBy] = useState<OathBy | null>(null);
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query);
  const rows = useMemo(() => rowsOf(kind, by, typed), [kind, by, typed]);
  const switchIn = useSwitchIn(kind, KINDS.map(option => option.kind));
  const reached = useRef<string | undefined>(undefined);
  const atRow = at && !typed.trim() ? rows.findIndex(row => 'oath' in row && row.oath.id === at) : -1;
  const later = useLater();
  useOnChange([atRow, at], () => {
    if (atRow < 0 || reached.current === at) return;
    reached.current = at;
    later.nextFrame(() => appScroll(() => list.current?.scrollToIndex({ index: atRow, animated: false, viewOffset: topSpace + 8 }), false));
  });
  const pick = (next: OathKind) => { setKind(next); setBy(null); list.current?.scrollToOffset({ offset: 0, animated: false }); };
  const chip = (label: string, value: OathBy | null) => <Chip key={label} label={label} on={by === value} onPress={() => setBy(value)} palette={palette} />;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الأقسام', label: 'ابحث في الأقسام' }} />
      <UnderBar onHeight={setUnder} style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        <Tabs options={KINDS.map(option => ({ key: option.kind, label: option.label }))} value={kind} onChange={pick} palette={palette} fill />
      </UnderBar>
      <FlatList ref={list} data={rows} keyExtractor={row => `${kind}|${'head' in row ? row.head.on : row.oath.id}`} onScroll={event => { top.current = event.nativeEvent.contentOffset.y; shrink(event); }} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace + 2, paddingBottom: bottom, gap: 10 }}
        ListEmptyComponent={<Empty text="لا قسم فيه هذه الكلمات" palette={palette} />}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          appScroll(() => list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false }), false);
          later.after(50, () => appScroll(() => list.current?.scrollToIndex({ index, animated: false, viewOffset: topSpace + 8 }), false));
        }}
        ListHeaderComponent={
          <View style={{ gap: 4 }}>
            <SourceLine key={kind} sources={[{ line: citesOf(kindQuotes(kind)), quotes: kindQuotes(kind) }]} palette={palette} />
            {kind === 'allah' && (
              <>
                <View style={{ direction: 'ltr', marginHorizontal: -16 }}>
                  <FlatList data={[null, ...OATH_BY.map(b => b.by)]} horizontal inverted showsHorizontalScrollIndicator={false} keyExtractor={value => value ?? 'all'}
                    style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4, gap: 6 }}
                    renderItem={({ item }) => chip(item ? OATH_BY.find(b => b.by === item)!.label : 'الكل', item)} />
                </View>
                <SourceLine sources={[{ line: citesOf(BY_QUOTES), quotes: BY_QUOTES }]} palette={palette} />
              </>
            )}
          </View>
        }
        renderItem={({ item }) => <Animated.View entering={switchIn}>{'head' in item ? (
          <View style={{ paddingTop: 8, gap: 2 }}>
            <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: palette.ink }}>{item.head.title}</Text>
            <SourceLine sources={[{ line: citesOf(sectionQuotes(item.head)), quotes: sectionQuotes(item.head) }]} palette={palette} />
          </View>
        ) : <OathCard oath={item.oath} palette={palette} />}</Animated.View>} />
    </View>
  );
}
