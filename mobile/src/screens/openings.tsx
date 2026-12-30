import { useDeferredValue, useMemo, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { OPENING_KINDS, openingCardOf, openingFound, type OpeningKindId } from '@shared/quran/openingKinds';
import { oathGroups } from '@shared/quran/oathReadings';
import Opening, { OPENING_ART } from '@/components/OpeningCard';
import { FEATURE_ICON } from '@/components/featureIcons';
import { ayahOf, surahNames } from '@/lib/branches';
import { openingList } from '@/lib/quranViews';
import { goTo } from '@/lib/ways';
import { isTablet } from '@/ui/column';
import Empty from '@/ui/Empty';
import InTurn from '@/ui/InTurn';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { HalfDoors } from '@/ui/SectionDoors';
import SectionHead from '@/ui/SectionHead';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar from '@/ui/TopBar';

const FIRST_CARDS = 3;
const KNOWN: Record<OpeningKindId, number> = { praise: 1, letters: 2, call: 74, statement: 97, oath: 103, condition: 99, command: 112, question: 105, prayer: 111, reason: 106 };
const DOORS = OPENING_KINDS.map(({ id, label }) => ({ label, line: `مثل ${surahNames[KNOWN[id]]}`, art: OPENING_ART[id], open: () => goTo({ pathname: '/opening-kind', params: { kind: id } }) }));

export default function OpeningsScreen() {
  const { palette, onScroll, atHead } = usePicturePage('openings');
  const bottom = useTabBarSpace();
  const { width, height } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const cards = useMemo(() => [...openingList().filter(card => card.kind !== 'oath'), ...oathGroups(null).map(group => openingCardOf(group, ayahOf))], []);
  const found = typed ? cards.filter(card => openingFound(card, typed, surah => surahNames[surah])) : [];
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في فواتح السور', label: 'ابحث في فواتح السور' }} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}>
        <PageHead art="openings" title="فواتح السور" palette={palette} />
        {typed ? null : <HalfDoors links={DOORS} across={isTablet(width, height) ? 3 : 2} />}
        {typed && !found.length ? <Empty text="لا سورة بهذا الاسم ولا فاتحة فيها هذه الكلمة" palette={palette} /> : null}
        {OPENING_KINDS.filter(kind => found.some(card => card.kind === kind.id)).map(kind => (
          <View key={kind.id}>
            <View style={{ paddingTop: 8, marginBottom: 10 }}><SectionHead Icon={FEATURE_ICON.openings} art={OPENING_ART[kind.id]} title={kind.label} palette={palette} /></View>
            {found.filter(card => card.kind === kind.id).map(card => (
              <InTurn key={card.id} now={found.indexOf(card) < FIRST_CARDS}>
                <Opening card={card} sole={cards.filter(each => each.kind === kind.id).length === 1} by={null} palette={palette} />
              </InTurn>
            ))}
          </View>
        ))}
      </ScrollView>
    </PicturePage>
  );
}
