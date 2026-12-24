import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { LayoutGrid, LightbulbOff, type LucideProps } from 'lucide-react-native';
import { holdsWord, normalizeWord } from '@shared/quran/normalize';
import type { AppKind as SearchKind } from '@/lib/searchAll';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabRetap } from '@/lib/tabRetap';
import { goTo, pageWay, switchesTab } from '@/lib/ways';
import { nowPage } from '@/lib/later';
import { usePalette, type Palette } from '@/lib/theme';
import IconTile, { ZoomTile } from '@/ui/IconTile';
import Empty from '@/ui/Empty';
import { SearchResults, useAppSearch } from '@/components/SearchResults';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import MushafCard from '@/components/MushafCard';

type QuranTile = { route: string; label: string; Icon: (props: LucideProps) => React.ReactNode; params?: Record<string, string> };

const tile = (route: string, label: string, Icon: QuranTile['Icon'], params?: Record<string, string>): QuranTile => ({ route, label, Icon, ...(params ? { params } : {}) });

export const QURAN_SECTIONS: { title: string; tiles: QuranTile[] }[] = [
  { title: 'القراءة والحفظ', tiles: [
    tile('/qiraat', 'القراءات', FEATURE_ICON.qiraat),
    tile('/ayat', 'الآيات', FEATURE_ICON.ayat),
    tile('/library', 'ما نسيته', LightbulbOff, { tab: 'forgotten' }),
    tile('/branches', 'متشابهات القرآن', FEATURE_ICON.trees),
    tile('/compare', 'مقارنة السور', FEATURE_ICON.compare),
    tile('/tuhfa', 'تحفة الأطفال', FEATURE_ICON.tuhfa),
  ] },
  { title: 'نظم السور', tiles: [
    tile('/order', 'ترتيب السور', FEATURE_ICON.order),
    tile('/openings', 'فواتح السور', FEATURE_ICON.openings),
    tile('/oaths', 'الأقسام', FEATURE_ICON.oaths),
  ] },
  { title: 'اللغة والبيان', tiles: [
    tile('/terms', 'مصطلحات البلاغة', FEATURE_ICON.balagha),
    tile('/words', 'غريب القرآن', FEATURE_ICON.words),
    tile('/lexicon', 'المعجم', FEATURE_ICON.lexicon),
  ] },
].map(section => ({ ...section, tiles: section.tiles.filter(each => nowPage(each.route)) }));

export const QURAN_TILES: QuranTile[] = [tile('/read', 'المصحف', FEATURE_ICON.mushaf), ...QURAN_SECTIONS.flatMap(section => section.tiles)];

const ToolTile = ({ tile: { route, label, Icon, params }, third = false, palette }: { tile: QuranTile; third?: boolean; palette: Palette }) =>
  switchesTab(route)
    ? <IconTile label={label} Icon={Icon} third={third} palette={palette} onPress={() => goTo(route as Parameters<typeof goTo>[0])} />
    : <ZoomTile way={params ? { pathname: route, params } : pageWay(route)} label={label} Icon={Icon} third={third} palette={palette} />;

const SectionHead = ({ title, palette }: { title: string; palette: Palette }) => (
  <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, marginTop: 4 }}>{title}</Text>
);

const loose = (text: string) => normalizeWord(text).replace(/\s+/g, ' ').trim();

export const toolsNamed = (query: string) => { const typed = loose(query); return typed ? QURAN_TILES.filter(tile => holdsWord(loose(tile.label), { term: typed })) : []; };

const quranKind = (kind: SearchKind) => !['adhkar', 'person', 'battle', 'hadith', 'mustalah', 'lexicon'].includes(kind);

export default function QuranHub() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('quran', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<SearchKind | null>(null);
  useAdjustOn([query], () => setOpen(null));
  const { found, waiting } = useAppSearch(query, quranKind);
  const tools = useMemo(() => toolsNamed(found.query), [found.query]);
  const surahs = found.groups.filter(group => group.kind === 'surah');
  const rest = found.groups.filter(group => group.kind !== 'surah');
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في علوم القرآن', label: 'ابحث في علوم القرآن' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 10 }}>
        {query.trim() ? <>
          {!waiting && found.query !== '' && !tools.length && !found.groups.length && <Empty text="لا توجد نتيجة مطابقة." palette={palette} />}
          <SearchResults groups={surahs} open={open} onOpen={setOpen} palette={palette} />
          {tools.length > 0 && !open && (
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 }}>
                <LayoutGrid size={20} color={palette.ink} />
                <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700' }}>علوم القرآن</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {tools.map(each => <ToolTile key={each.route} tile={each} palette={palette} />)}
              </View>
            </View>
          )}
          <SearchResults groups={rest} open={open} onOpen={setOpen} palette={palette} />
        </> : (
          <View style={{ gap: 10 }}>
            {QURAN_SECTIONS.map((section, at) => (
              <View key={section.title} style={{ gap: 10 }}>
                <SectionHead title={section.title} palette={palette} />
                {at === 0 && <MushafCard palette={palette} />}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {section.tiles.map(each => <ToolTile key={each.route} tile={each} third palette={palette} />)}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
