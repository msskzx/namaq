import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { OPENING_KINDS, inKind, openingCardOf, openingFound } from '@shared/quran/openingKinds';
import { OATH_SCHOLARS, SUYUTI_OATH_CARDS, oathGroups, type OathScholar } from '@shared/quran/oathReadings';
import Opening, { OPENING_ART } from '@/components/OpeningCard';
import { ayahOf, surahNames } from '@/lib/branches';
import { appScroll } from '@/lib/chrome';
import { openingList } from '@/lib/quranViews';
import { back, replaceInTab } from '@/lib/ways';
import { useLater } from '@/lib/hooks/useLater';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import InTurn from '@/ui/InTurn';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import PrevNext from '@/ui/PrevNext';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';

const FIRST_CARDS = 3;

export default function OpeningKindScreen() {
  const { palette, onScroll, atHead } = usePicturePage('openings');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { at, kind: asked } = useLocalSearchParams<{ at?: string; kind?: string }>();
  const [by, setBy] = useState<OathScholar | null>(at && SUYUTI_OATH_CARDS.has(at) ? 'suyuti' : null);
  const cards = useMemo(() => [...openingList().filter(card => card.kind !== 'oath'), ...oathGroups(by).map(group => openingCardOf(group, ayahOf))], [by]);
  const id = at && SUYUTI_OATH_CARDS.has(at) ? 'oath' : openingList().find(card => card.id === at)?.kind ?? asked;
  const place = Math.max(0, OPENING_KINDS.findIndex(each => each.id === id));
  const kind = OPENING_KINDS[place];
  const step = (to: number, name: string) => {
    const other = OPENING_KINDS[to];
    return other ? { name, label: other.label, onPress: () => replaceInTab({ pathname: '/opening-kind', params: { kind: other.id } }) } : undefined;
  };
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const own = cards.filter(card => inKind(card, kind.id));
  const shown = own.filter(card => openingFound(card, typed, surah => surahNames[surah]));
  const later = useLater();
  const placed = useRef(false);
  const toCard = (y: number) => {
    if (placed.current) return;
    placed.current = true;
    later.nextFrame(() => appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, y - topSpace), animated: false }), false));
  };
  const searches = `ابحث في ${kind.label}`;
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: searches, label: searches }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}>
        <PageHead art={OPENING_ART[kind.id]} title={kind.label} palette={palette} />
        {kind.id === 'oath' && <View style={{ gap: 4, paddingBottom: 10 }}>
          <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', paddingTop: 4 }}>جمّعها على قول</Text>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip role="radio" label="بلا تجميع" on={!by} onPress={() => setBy(null)} palette={palette} />
            {OATH_SCHOLARS.map(scholar => <Chip key={scholar.id} role="radio" label={scholar.name} on={by === scholar.id} onPress={() => setBy(scholar.id)} palette={palette} />)}
          </View>
        </View>}
        {!shown.length && <Empty text="لا سورة بهذا الاسم ولا فاتحة فيها هذه الكلمة" palette={palette} />}
        {shown.map((card, nth) => (
          <InTurn key={card.id} now={!!at || nth < FIRST_CARDS}>
            <Opening card={card} sole={own.length === 1} by={by} palette={palette} onLayout={card.id === at ? toCard : undefined} />
          </InTurn>
        ))}
        <PrevNext before={step(place - 1, 'النوع السابق')} after={step(place + 1, 'النوع التالي')} />
      </ScrollView>
    </PicturePage>
  );
}
