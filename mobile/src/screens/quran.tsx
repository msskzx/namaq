import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { LayoutGrid, LightbulbOff, type LucideProps } from 'lucide-react-native';
import { nameSearch } from '@shared/search/names';
import type { AppKind as SearchKind } from '@/lib/searchAll';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabRetap } from '@/lib/tabRetap';
import { goTo, pageWay, switchesTab } from '@/lib/ways';
import { usePalette, type Palette } from '@/lib/theme';
import IconTile, { ZoomTile } from '@/ui/IconTile';
import Empty from '@/ui/Empty';
import { SearchResults, useAppSearch } from '@/components/SearchResults';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import MushafCard from '@/components/MushafCard';
import PictureLink from '@/ui/PictureLink';
import { UNDER_PICTURE } from '@/ui/PostHead';
import SectionCards from '@/ui/SectionCards';
import ZoomOpen from '@/ui/ZoomOpen';
import type { HeadArt } from '@/ui/headArt';

type QuranTile = { route: string; label: string; Icon: (props: LucideProps) => React.ReactNode; art: HeadArt; params?: Record<string, string> };

const tile = (route: string, label: string, Icon: QuranTile['Icon'], art: HeadArt, params?: Record<string, string>): QuranTile => ({ route, label, Icon, art, ...(params ? { params } : {}) });

export const QURAN_SECTIONS: { title?: string; tiles: QuranTile[] }[] = [
  { title: 'القراءة والحفظ', tiles: [
    tile('/qiraat', 'القراءات', FEATURE_ICON.qiraat, 'qiraat'),
    tile('/ayat', 'الآيات', FEATURE_ICON.ayat, 'ayat'),
    tile('/library', 'ما نسيته', LightbulbOff, 'forgotten', { tab: 'forgotten' }),
    tile('/branches', 'متشابهات القرآن', FEATURE_ICON.trees, 'trees'),
    tile('/compare', 'مقارنة السور', FEATURE_ICON.compare, 'compare'),
    tile('/tuhfa', 'تحفة الأطفال', FEATURE_ICON.tuhfa, 'tuhfa'),
  ] },
  { tiles: [
    tile('/prophets', 'قصص الأنبياء', FEATURE_ICON.prophets, 'prophets'),
  ] },
  { title: 'نظم السور', tiles: [
    tile('/order', 'ترتيب السور', FEATURE_ICON.order, 'order'),
    tile('/openings', 'فواتح السور', FEATURE_ICON.openings, 'openings'),
    tile('/oaths', 'الأقسام', FEATURE_ICON.oaths, 'oaths'),
  ] },
  { title: 'اللغة والبيان', tiles: [
    tile('/terms', 'مصطلحات البلاغة', FEATURE_ICON.balagha, 'balagha'),
    tile('/words', 'غريب القرآن', FEATURE_ICON.words, 'words'),
    tile('/lexicon', 'المعجم', FEATURE_ICON.lexicon, 'lexicon'),
  ] },
];

export const QURAN_TILES: QuranTile[] = [tile('/read', 'المصحف', FEATURE_ICON.mushaf, 'mushaf'), ...QURAN_SECTIONS.flatMap(section => section.tiles)];

const tileWay = ({ route, params }: QuranTile) => (params ? { pathname: route, params } : pageWay(route));

const ToolTile = ({ tile, palette }: { tile: QuranTile; palette: Palette }) =>
  switchesTab(tile.route)
    ? <IconTile label={tile.label} Icon={tile.Icon} palette={palette} onPress={() => goTo(tile.route as Parameters<typeof goTo>[0])} />
    : <ZoomTile way={tileWay(tile)} label={tile.label} Icon={tile.Icon} palette={palette} />;

const IN_ROW = 3;
const ABOVE_UNTITLED = 11;
const DOOR = { marginBottom: -UNDER_PICTURE };

function SectionDoors({ tiles, palette }: { tiles: QuranTile[]; palette: Palette }) {
  const [only] = tiles;
  if (tiles.length === 1) return <View style={DOOR}><ZoomOpen way={tileWay(only)}>{open => <PictureLink Icon={only.Icon} art={only.art} title={only.label} onPress={open} palette={palette} />}</ZoomOpen></View>;
  const rows = Array.from({ length: Math.ceil(tiles.length / IN_ROW) }, (_, row) => tiles.slice(row * IN_ROW, (row + 1) * IN_ROW));
  return <SectionCards rows={rows.map(row => row.map(tile => ({ label: tile.label, art: tile.art, way: tileWay(tile) })))} palette={palette} />;
}

const SectionHead = ({ title, palette }: { title: string; palette: Palette }) => (
  <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, marginTop: 4 }}>{title}</Text>
);

const tilesNamed = nameSearch<QuranTile>(({ label }) => [label]);

export const toolsNamed = (query: string) => (query.trim() ? tilesNamed(QURAN_TILES, query) : []);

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
        contentContainerStyle={{ padding: 16, paddingTop: query.trim() ? topSpace + 16 : topSpace, paddingBottom: bottom, gap: 10 }}>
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
            <View style={DOOR}><MushafCard palette={palette} /></View>
            {QURAN_SECTIONS.map(section => (
              <View key={section.tiles[0].route} style={{ gap: 10, marginTop: section.title ? 0 : ABOVE_UNTITLED }}>
                {section.title ? <SectionHead title={section.title} palette={palette} /> : null}
                <SectionDoors tiles={section.tiles} palette={palette} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
