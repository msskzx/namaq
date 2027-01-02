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
import type { GuideStepId } from '@/lib/guideSteps';
import HubGuide, { GuideStop, type Scroller } from '@/components/HubGuide';
import { usePalette, type Palette } from '@/lib/theme';
import IconTile, { ZoomTile } from '@/ui/IconTile';
import Empty from '@/ui/Empty';
import { SearchResults, useAppSearch } from '@/components/SearchResults';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import MushafCard from '@/components/MushafCard';
import PictureLink from '@/ui/PictureLink';
import { DOOR_GAP } from '@/ui/PictureDoor';
import ZoomOpen from '@/ui/ZoomOpen';
import type { HeadArt } from '@/ui/headArt';
import { SECTION_LINE } from '@/lib/sectionLines';

type QuranTile = { route: string; label: string; line: string; Icon: (props: LucideProps) => React.ReactNode; art: HeadArt; door?: string; params?: Record<string, string> };

const tile = (route: string, label: string, line: string, Icon: QuranTile['Icon'], art: HeadArt, more?: Pick<QuranTile, 'door' | 'params'>): QuranTile => ({ route, label, line, Icon, art, ...more });

export const QURAN_SECTIONS: { title?: string; tiles: QuranTile[] }[] = [
  { tiles: [
    tile('/prophets', 'قصص الأنبياء', 'قصصهم في القرآن والحديث', FEATURE_ICON.prophets, 'prophets'),
  ] },
  { title: 'القراءة والحفظ', tiles: [
    tile('/qiraat', 'القراءات', SECTION_LINE.qiraat, FEATURE_ICON.qiraat, 'qiraat'),
    tile('/ayat', 'الآيات', SECTION_LINE.ayat, FEATURE_ICON.ayat, 'ayat'),
    tile('/branches', 'متشابهات القرآن', 'آيات تتشابه ألفاظها', FEATURE_ICON.trees, 'trees'),
    tile('/compare', 'مقارنة السور', 'ما تشابه واختلف بين سورتين', FEATURE_ICON.compare, 'compare'),
    tile('/library', 'ما نسيته', SECTION_LINE.forgotten, LightbulbOff, 'forgotten', { params: { tab: 'forgotten' } }),
    tile('/tuhfa', 'تحفة الأطفال', SECTION_LINE.tuhfa, FEATURE_ICON.tuhfa, 'tuhfa'),
  ] },
  { title: 'نظم السور', tiles: [
    tile('/order', 'ترتيب السور', SECTION_LINE.order, FEATURE_ICON.order, 'order'),
    tile('/openings', 'فواتح السور', SECTION_LINE.openings, FEATURE_ICON.openings, 'openings'),
    tile('/oaths', 'القَسَم في القرآن', SECTION_LINE.oaths, FEATURE_ICON.oaths, 'oaths'),
  ] },
  { title: 'اللغة والبيان', tiles: [
    tile('/terms', 'مصطلحات البلاغة', 'حسن التعبير وأساليبه', FEATURE_ICON.balagha, 'balagha', { door: 'البلاغة' }),
    tile('/words', 'غريب القرآن', SECTION_LINE.words, FEATURE_ICON.words, 'words'),
    tile('/lexicon', 'المعجم', SECTION_LINE.lexicon, FEATURE_ICON.lexicon, 'lexicon'),
  ] },
];

export const QURAN_TILES: QuranTile[] = [tile('/read', 'المصحف', 'القرآن مكتوبًا كاملًا', FEATURE_ICON.mushaf, 'mushaf'), ...QURAN_SECTIONS.flatMap(section => section.tiles)];

const tileWay = ({ route, params }: QuranTile) => (params ? { pathname: route, params } : pageWay(route));

const ToolTile = ({ tile, palette }: { tile: QuranTile; palette: Palette }) =>
  switchesTab(tile.route)
    ? <IconTile label={tile.label} Icon={tile.Icon} palette={palette} onPress={() => goTo(tile.route as Parameters<typeof goTo>[0])} />
    : <ZoomTile way={tileWay(tile)} label={tile.label} Icon={tile.Icon} palette={palette} />;

const MUSHAF_STEPS = ['mushaf', 'recite'] as const;
const STEP_OF: Record<string, GuideStepId | undefined> = { '/prophets': 'prophet', '/qiraat': 'qiraat', '/ayat': 'ayah', '/branches': 'similar', '/compare': 'compare', '/words': 'word' };

const SectionDoors = ({ tiles, scroll, palette }: { tiles: QuranTile[]; scroll: Scroller; palette: Palette }) => (
  <View style={{ gap: DOOR_GAP }}>
    {tiles.map(tile => <GuideStop key={tile.route} step={STEP_OF[tile.route]} scroll={scroll} edge={tile.art === 'prophets'}><ZoomOpen way={tileWay(tile)} bleed>{open => <PictureLink door Icon={tile.Icon} art={tile.art} title={tile.door ?? tile.label} sub={tile.line} onPress={open} palette={palette} />}</ZoomOpen></GuideStop>)}
  </View>
);

const SectionHead = ({ title, palette }: { title: string; palette: Palette }) => (
  <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, marginTop: 4 }}>{title}</Text>
);

const tilesNamed = nameSearch<QuranTile>(({ label }) => [label]);

export const toolsNamed = (query: string) => (query.trim() ? tilesNamed(QURAN_TILES, query) : []);

const quranKind = (kind: SearchKind) => !['adhkar', 'person', 'place', 'battle', 'hadith', 'mustalah', 'lexicon'].includes(kind);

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
  const groups = found.groups.map(group => group.kind === 'book' ? {
    ...group, hits: group.hits.filter(hit => hit.kind === 'book' && !['hadith', 'tarajim', 'lexicon'].includes(hit.book.kind)),
  } : group).filter(group => group.hits.length);
  const surahs = groups[0]?.kind === 'surah' ? groups.slice(0, 1) : [];
  const rest = groups.slice(surahs.length);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في علوم القرآن', label: 'ابحث في علوم القرآن' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: 16, paddingTop: query.trim() ? topSpace + 16 : topSpace, paddingBottom: bottom, gap: 10 }}>
        {query.trim() ? <>
          {!waiting && found.query !== '' && !tools.length && !groups.length && <Empty text="لا توجد نتيجة مطابقة." palette={palette} />}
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
            <HubGuide hub="quran" scroll={scroll} palette={palette} />
            <GuideStop step={MUSHAF_STEPS} scroll={scroll}><MushafCard palette={palette} /></GuideStop>
            {QURAN_SECTIONS.map(section => (
              <View key={section.tiles[0].route} style={{ gap: 10 }}>
                {section.title ? <SectionHead title={section.title} palette={palette} /> : null}
                <SectionDoors tiles={section.tiles} scroll={scroll} palette={palette} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
