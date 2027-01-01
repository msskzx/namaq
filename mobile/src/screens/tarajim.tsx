import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { groupWay, pageWay, type Way } from '@/lib/ways';
import type { GuideStepId } from '@/lib/guideSteps';
import HubGuide, { GuideStop, type Scroller } from '@/components/HubGuide';
import PictureDoor, { DOOR_GAP } from '@/ui/PictureDoor';
import { PICTURED_GROUPS } from '@shared/tarajimGroups';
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

type DoorLink = { label: string; line: string; picture: number; way: Way; step?: GuideStepId; skyLight?: boolean };

const GROUP_DOOR: Record<string, Omit<DoorLink, 'label' | 'way'> & { label?: string }> = {
  'the-ten-promised-paradise': { label: 'العشرة المبشرون', line: 'بشّرهم النبي ﷺ بالجنة', picture: require('../../assets/doors/the_ten.webp') },
  'mother-of-believers': { line: 'زوجات النبي ﷺ', picture: require('../../assets/doors/mothers.webp') },
  'daughter-of-prophet': { line: 'زينب ورقية وأم كلثوم وفاطمة', picture: require('../../assets/doors/daughters.webp') },
  'al-sabiqoon': { line: 'أوائل من أسلم', picture: require('../../assets/doors/sabiqun.webp') },
  naqib: { line: 'اختارهم الأنصار في بيعة العقبة', picture: require('../../assets/doors/naqibs.webp') },
};

const FIRST: readonly DoorLink[] = [
<<<<<<< HEAD
  { label: 'قصص السيرة', line: 'قصص من حياة النبي ﷺ', picture: require('../../assets/doors/stories.webp'), way: pageWay('/stories') },
  { label: 'الغزوات والمعارك', line: 'أحداثها سنة بعد سنة', picture: require('../../assets/doors/battles.webp'), way: pageWay('/battles'), step: 'battle' },
  { label: 'الخريطة', line: 'أين وقعت الأحداث وأين عاشوا', picture: require('../../assets/doors/map.webp'), way: pageWay('/atlas') },
=======
  { label: 'قصص السيرة', line: 'قصص من حياة النبي ﷺ', picture: require('../../assets/doors/stories.webp'), way: pageWay('/stories'), step: 'story', skyLight: true },
  { label: 'الغزوات والمعارك', line: 'أحداثها ومكانها وزمانها', picture: require('../../assets/doors/battles.webp'), way: pageWay('/atlas'), step: 'battle' },
>>>>>>> origin/main
];
const PEOPLE: readonly DoorLink[] = [
  { label: 'كل التراجم', line: 'سير الأعلام: قصصهم وأخبارهم', picture: require('../../assets/doors/people.webp'), way: pageWay('/people'), step: 'person' },
  ...PICTURED_GROUPS.map(({ key, name }) => ({ label: name, ...GROUP_DOOR[key], way: groupWay(key) })),
];
const TOGETHER: readonly DoorLink[] = [
  { label: 'النسب', line: 'آباء كل شخص، وأين يلتقي مع غيره', picture: require('../../assets/doors/nasab.webp'), way: pageWay('/nasab') },
  { label: 'العلاقات', line: 'ما بينهم من قرابة وزواج وغيرهما', picture: require('../../assets/doors/ties.webp'), way: pageWay('/between'), step: 'between' },
  { label: 'حياتهم معًا', line: 'أحداث اشتركوا فيها', picture: require('../../assets/doors/life.webp'), way: pageWay('/life') },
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
  const bottom = useTabBarSpace();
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
            <Doors links={FIRST} scroll={scroll} />
            <HubHeading text="الأعلام" palette={palette} />
            <Doors links={PEOPLE} scroll={scroll} />
            <HubHeading text="الصلات بينهم" palette={palette} />
            <Doors links={TOGETHER} scroll={scroll} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
