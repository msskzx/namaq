import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { BY_QUOTES, OATH_BY, OATH_SECTIONS, ON_QUOTES, citesOf, kindQuotes, type OathBy } from '@shared/quran/oathSources';
import { oathHolds } from '@shared/quran/oaths';
import { surahName } from '@shared/quran/surahNames';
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

const openPart = (part: string) => goTo({ pathname: '/oath-part', params: { part } });
const DOORS = OATH_SECTIONS.map(({ on, title, ours }) => ({
  label: ours ? UNPLACED_TITLE : title.replace(/^على /, ''), art: OATH_ART[on], open: () => openPart(on),
}));
const ON_AND_NOTES = [...ON_QUOTES, ...kindQuotes('allah')];
const ALL = [...OATHS_BUILT.allah, ...OATHS_BUILT.others];

const Heading = ({ text, palette }: { text: string; palette: Palette }) => <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{text}</Text>;

const KNOWN: Record<OathBy, string> = { self: '51:23', speech: '36:2', act: '91:1', prophet: '15:72', made: '95:1' };
const BROTHERS_OATH = '12:73';
const like = (id: string) => {
  const [surah, ayah] = id.split(':').map(Number);
  return `مثل ${surahName(surah)}\u00a0${num(ayah)}`;
};
const BY_DOORS = OATH_BY.map(({ by, label }) => ({ label, line: like(KNOWN[by]), art: OATH_BY_ART[by], open: () => openPart(by) }));
const OTHERS_DOOR = [{ label: 'أقسم غيره', line: like(BROTHERS_OATH), art: 'oath_cup' as const, open: () => openPart('others') }];

function Parts({ palette }: { palette: Palette }) {
  return (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم الله عليه" palette={palette} />
        <SourceLine sources={[{ line: citesOf(ON_QUOTES), quotes: ON_AND_NOTES }]} palette={palette} />
        <DoorWall doors={DOORS} palette={palette} />
      </View>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم الله به" palette={palette} />
        <SourceLine sources={[{ line: citesOf(BY_QUOTES), quotes: BY_QUOTES }]} palette={palette} />
        <DoorWall doors={BY_DOORS} palette={palette} />
      </View>
      <DoorWall doors={OTHERS_DOOR} palette={palette} />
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
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الأقسام', label: 'ابحث في الأقسام' }} />
      <FlatList data={found} keyExtractor={oath => oath.id} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: 10 }}
        ListHeaderComponent={<View style={{ gap: 4 }}><PageHead art="oaths" title="الأقسام" palette={palette} />{typed ? null : <Parts palette={palette} />}</View>}
        ListEmptyComponent={typed ? <Empty text="لا قسم فيه هذه الكلمات" palette={palette} /> : undefined}
        renderItem={({ item }) => <OathCard oath={item} palette={palette} />} />
    </PicturePage>
  );
}
