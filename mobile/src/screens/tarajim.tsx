import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { groupWay, pageWay, type Way } from '@/lib/ways';
import { groupArt } from '@/lib/personArt';
import { FEATURE_ICON } from '@/components/featureIcons';
import PictureDoor, { DOOR_GAP } from '@/ui/PictureDoor';
import PictureLink from '@/ui/PictureLink';
import ZoomOpen from '@/ui/ZoomOpen';
import { HEAD_VEIL } from '@/lib/palette';
import { HEAD_ART, type HeadArt } from '@/ui/headArt';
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
import PersonCards, { ProphetCard } from '@/components/tarajim/PersonCards';

type DoorLink = { label: string; art: HeadArt; picture?: number; way: Way };

const BATTLES_MAP = require('../../assets/tarajim/battles.webp') as number;

const FIRST: readonly DoorLink[] = [
  { label: 'قصص السيرة', art: 'stories', way: pageWay('/stories') },
  { label: 'الغزوات والمعارك', art: 'atlas', picture: BATTLES_MAP, way: pageWay('/atlas') },
];
const PEOPLE: readonly DoorLink[] = [
  { label: 'كل التراجم', art: 'person', way: pageWay('/people') },
  ...PICTURED_GROUPS.map(({ key, name }) => ({ label: name, art: groupArt(key), way: groupWay(key) })),
];
const TOGETHER: readonly DoorLink[] = [
  { label: 'النسب', art: 'nasab', way: pageWay('/nasab') },
  { label: 'شبكة الصلات', art: 'ties', way: pageWay('/between') },
  { label: 'حياتهم معًا', art: 'life', way: pageWay('/life') },
];

const Doors = ({ links, palette }: { links: readonly DoorLink[]; palette: Palette }) => (
  <View style={{ gap: DOOR_GAP }}>
    {links.map(({ label, art, picture = HEAD_ART[art], way }) => (art in HEAD_VEIL ? <PictureDoor key={label} way={way} picture={picture} tone={HEAD_VEIL[art as keyof typeof HEAD_VEIL]} name={label} /> : <ZoomOpen key={label} way={way}>{open => <PictureLink door Icon={FEATURE_ICON.stories} art={art} title={label} onPress={open} palette={palette} />}</ZoomOpen>))}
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
                <PersonCards people={found} palette={palette} />
              </>
        ) : (
          <>
            <ProphetCard palette={palette} />
            <Doors links={FIRST} palette={palette} />
            <HubHeading text="الأعلام" palette={palette} />
            <Doors links={PEOPLE} palette={palette} />
            <HubHeading text="الصلات بينهم" palette={palette} />
            <Doors links={TOGETHER} palette={palette} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
