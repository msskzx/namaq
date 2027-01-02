import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { BY_QUOTES, OATH_BY, OATH_SECTIONS, ON_QUOTES, citesOf, kindQuotes } from '@shared/quran/oathSources';
import { oathHolds } from '@shared/quran/oaths';
import OathCard, { OATHS_BUILT, OATH_ART, OATH_BY_ART, UNPLACED_TITLE } from '@/components/OathCard';
import { goTo } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import Empty from '@/ui/Empty';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { DoorWall } from '@/ui/SectionDoors';
import SourceLine from '@/ui/SourceLine';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import { SECTION_LINE } from '@/lib/sectionLines';

const openPart = (part: string) => goTo({ pathname: '/oath-part', params: { part } });
const DOORS = OATH_SECTIONS.map(({ on, title, ours }) => ({
  label: ours ? UNPLACED_TITLE : title.replace(/^على /, ''), art: OATH_ART[on], open: () => openPart(on),
}));
const ON_AND_NOTES = [...ON_QUOTES, ...kindQuotes('allah')];
const ALL = [...OATHS_BUILT.allah, ...OATHS_BUILT.others];

const Heading = ({ text, palette }: { text: string; palette: Palette }) => <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{text}</Text>;

const BY_DOORS = OATH_BY.map(({ by, label }) => ({ label, art: OATH_BY_ART[by], open: () => openPart(by) }));
const OTHERS_DOOR = [{ label: 'إخوة يوسف وغيرهم', art: 'oath_cup' as const, open: () => openPart('others') }];

function Parts({ palette }: { palette: Palette }) {
  return (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم الله عليه" palette={palette} />
        <DoorWall doors={DOORS} palette={palette} />
        <SourceLine sources={[{ line: citesOf(ON_QUOTES), quotes: ON_AND_NOTES }]} palette={palette} />
      </View>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم الله به" palette={palette} />
        <DoorWall doors={BY_DOORS} palette={palette} />
        <SourceLine sources={[{ line: citesOf(BY_QUOTES), quotes: BY_QUOTES }]} palette={palette} />
      </View>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم به الخلق" palette={palette} />
        <DoorWall doors={OTHERS_DOOR} palette={palette} />
      </View>
    </View>
  );
}

export default function OathsScreen() {
  const { palette, onScroll, atHead } = usePicturePage('oaths');
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const found = useMemo(() => (typed ? ALL.filter(oath => oathHolds(oath, typed, num)) : []), [typed]);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في القَسَم', label: 'ابحث في القَسَم' }} />
      <FlatList data={found} keyExtractor={oath => oath.id} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: 10 }}
        ListHeaderComponent={<View style={{ gap: 4 }}><PageHead art="oaths" title="القَسَم في القرآن" line={SECTION_LINE.oaths} palette={palette} />{typed ? null : <Parts palette={palette} />}</View>}
        ListEmptyComponent={typed ? <Empty text="لا قسم فيه هذه الكلمات" palette={palette} /> : undefined}
        renderItem={({ item }) => <OathCard oath={item} palette={palette} />} />
    </PicturePage>
  );
}
