import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { pageWay, type Way } from '@/lib/ways';
import type { GuideStepId } from '@/lib/guideSteps';
import HubGuide, { GuideStop, useNoteRoom, type Scroller } from '@/components/HubGuide';
import { DOOR_ART } from '@/ui/sectionPicture';
import PictureDoor, { DOOR_GAP } from '@/ui/PictureDoor';
import { counted } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { searchPeople } from '@/lib/tarajim';
import ProphetCard from '@/components/tarajim/ProphetCard';
import PersonRows from '@/components/tarajim/PersonRows';
import { SECTION_LINE } from '@/lib/sectionLines';

type DoorLink = { label: string; line: string; picture: number; way: Way; step?: GuideStepId; skyLight?: boolean };

const EVENTS: readonly DoorLink[] = [
  { label: 'قصص السيرة', line: 'قصص من حياة النبي ﷺ', picture: DOOR_ART.stories, way: pageWay('/stories'), step: 'story', skyLight: true },
  { label: 'الغزوات والمعارك', line: SECTION_LINE.battles, picture: DOOR_ART.battles, way: pageWay('/battles'), step: 'battle', skyLight: true },
  { label: 'الخريطة', line: 'أين وقعت الأحداث وأين عاشوا', picture: DOOR_ART.map, way: pageWay('/atlas'), step: 'map' },
];
const PEOPLE: readonly DoorLink[] = [
  { label: 'كل التراجم', line: SECTION_LINE.people, picture: DOOR_ART.people, way: pageWay('/people'), step: 'person' },
  { label: 'النسب', line: SECTION_LINE.nasab, picture: DOOR_ART.nasab, way: pageWay('/nasab'), step: 'nasab' },
  { label: 'العلاقات', line: SECTION_LINE.ties, picture: DOOR_ART.ties, way: pageWay('/between'), step: 'between' },
  { label: 'حياتهم معًا', line: SECTION_LINE.life, picture: DOOR_ART.life, way: pageWay('/life'), step: 'life' },
];

const Doors = ({ links, scroll }: { links: readonly DoorLink[]; scroll: Scroller }) => (
  <View style={{ gap: DOOR_GAP }}>
    {links.map(({ label, line, picture, way, step, skyLight }) => <GuideStop key={label} step={step} scroll={scroll} edge={skyLight}><PictureDoor way={way} picture={picture} name={label} line={line} /></GuideStop>)}
  </View>
);

function HubHeading({ text, palette }: { text: string; palette: Palette }) {
  return <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16, textAlign: 'right', marginTop: 8 }}>{text}</Text>;
}

export default function TarajimScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace() + useNoteRoom('tarajim');
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('tarajim', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  const [query, setQuery] = useState('');
  const found = useMemo(() => (query.trim() ? searchPeople(query) : []), [query]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث باسم أو كنية أو لقب', label: 'ابحث في التراجم' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: 16, paddingTop: query.trim() ? topSpace + 16 : topSpace, paddingBottom: bottom, gap: 10 }}>
        {query.trim() ? (
          found.length === 0
            ? <Empty text="لا أحد بهذا الاسم في التراجم المضافة بعد" palette={palette} />
            : <>
                <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{counted(found.length, ['ترجمة', 'ترجمتان', 'تراجم'])}</Text>
                <PersonRows people={found} among={{ find: query.trim() }} palette={palette} />
              </>
        ) : (
          <>
            <HubGuide hub="tarajim" scroll={scroll} palette={palette} />
            <ProphetCard palette={palette} />
            <HubHeading text="الأحداث والأماكن" palette={palette} />
            <Doors links={EVENTS} scroll={scroll} />
            <HubHeading text="الأعلام" palette={palette} />
            <Doors links={PEOPLE} scroll={scroll} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
