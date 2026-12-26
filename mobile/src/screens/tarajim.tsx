import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { groupWay, pageWay } from '@/lib/ways';
import { PICTURED_GROUPS } from '@shared/tarajimGroups';
import { counted } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { isTablet } from '@/ui/column';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { searchPeople } from '@/lib/tarajim';
import PersonCards, { ProphetCard } from '@/components/tarajim/PersonCards';
import PeoplePicture from '@/components/tarajim/PeoplePicture';
import { storyChapterList } from '@/lib/stories';
import ChapterScene from '@/components/stories/ChapterScene';
import ReliefPicture from '@/components/battles/ReliefPicture';
import PictureCard from '@/ui/PictureCard';
import SectionCards, { type SectionLink } from '@/ui/SectionCards';

const GRID = { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 } as const;
const HALF = '48.5%';
const THIRD = '32%';
const TOGETHER: readonly (readonly SectionLink[])[] = [[
  { label: 'النسب', art: 'nasab', way: pageWay('/nasab') },
  { label: 'شبكة الصلات', art: 'ties', way: pageWay('/between') },
  { label: 'حياتهم معًا', art: 'life', way: pageWay('/life') },
]];

function HubHeading({ text, palette }: { text: string; palette: Palette }) {
  return <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16, textAlign: 'right', marginTop: 8 }}>{text}</Text>;
}

export default function TarajimScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('tarajim', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  const { width, height } = useWindowDimensions();
  const tile = isTablet(width, height) ? THIRD : HALF;
  const [query, setQuery] = useState('');
  const found = useMemo(() => (query.trim() ? searchPeople(query) : []), [query]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث باسم أو كنية أو لقب', label: 'ابحث في التراجم' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 10 }}>
        {query.trim() ? (
          found.length === 0
            ? <Empty text="لا أحد بهذا الاسم في التراجم المضافة بعد" palette={palette} />
            : <>
                <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{counted(found.length, ['ترجمة', 'ترجمتان', 'تراجم'])}</Text>
                <PersonCards people={found} palette={palette} />
              </>
        ) : (
          <>
            <ProphetCard palette={palette} />
            <View style={GRID}>
              <PictureCard way={pageWay('/stories')} picture={<ChapterScene chapter={storyChapterList()[0].name} />} label="قصص السيرة" palette={palette} width={HALF} />
              <PictureCard way={pageWay('/atlas')} picture={<ReliefPicture palette={palette} />} label="الغزوات والمعارك" palette={palette} width={HALF} />
            </View>
            <HubHeading text="الأعلام" palette={palette} />
            <View style={GRID}>
              <PictureCard way={pageWay('/people')} picture={<PeoplePicture of="all" />} label="كل التراجم" palette={palette} width={tile} />
              {PICTURED_GROUPS.map(({ key, name }) => <PictureCard key={key} way={groupWay(key)} picture={<PeoplePicture of={key} />} label={name} palette={palette} width={tile} />)}
            </View>
            <HubHeading text="الصلات بينهم" palette={palette} />
            <SectionCards rows={TOGETHER} palette={palette} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
