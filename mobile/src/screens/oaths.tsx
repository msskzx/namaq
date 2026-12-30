import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { BY_QUOTES, OATH_BY, OATH_SECTIONS, ON_QUOTES, citesOf, kindQuotes, type OathBy } from '@shared/quran/oathSources';
import { oathHolds, oathPlace } from '@shared/quran/oaths';
import OathCard, { OATHS_BUILT, OATH_ART, UNPLACED_TITLE } from '@/components/OathCard';
import { goTo } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import Empty from '@/ui/Empty';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { DoorWall } from '@/ui/SectionDoors';
import SourceLine from '@/ui/SourceLine';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';

const openPart = (part: string) => goTo({ pathname: '/oath-part', params: { part } });
const DOORS = OATH_SECTIONS.map(({ on, title, ours }) => ({
  label: ours ? UNPLACED_TITLE : title.replace(/^على /, ''), art: OATH_ART[on], open: () => openPart(on),
}));
const OTHERS = { part: 'others', title: 'أقسم غيره' };
const ON_AND_NOTES = [...ON_QUOTES, ...kindQuotes('allah')];
const ALL = [...OATHS_BUILT.allah, ...OATHS_BUILT.others];

const Heading = ({ text, palette }: { text: string; palette: Palette }) => <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{text}</Text>;

const KNOWN: Record<OathBy, string> = { self: '10:53', speech: '36:2', act: '91:1', prophet: '15:72', made: '53:1' };
const placeOf = (id: string) => oathPlace(OATHS_BUILT.allah.find(oath => oath.id === id)!, num);

const PartRow = ({ part, title, example, palette }: { part: string; title: string; example?: string; palette: Palette }) => (
  <TapRow role="link" label={example ? `${title}، مثل ${example}` : title} onPress={() => openPart(part)} style={{ alignItems: 'center', gap: 10 }}>
    <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{title}</Text>
    <Text style={{ flex: 1, color: palette.muted, fontSize: 14, textAlign: 'right' }}>{example ? `مثل ${example}` : ''}</Text>
    <ChevronLeft size={18} color={palette.muted} />
  </TapRow>
);

function Parts({ palette }: { palette: Palette }) {
  return (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم الله عليه" palette={palette} />
        <SourceLine sources={[{ line: citesOf(ON_AND_NOTES), quotes: ON_AND_NOTES }]} palette={palette} />
        <DoorWall doors={DOORS} palette={palette} />
      </View>
      <View style={{ gap: 6 }}>
        <Heading text="ما أقسم الله به" palette={palette} />
        <SourceLine sources={[{ line: citesOf(BY_QUOTES), quotes: BY_QUOTES }]} palette={palette} />
        <View>{OATH_BY.map(({ by, label }) => <PartRow key={by} part={by} title={label} example={placeOf(KNOWN[by])} palette={palette} />)}</View>
      </View>
      <PartRow {...OTHERS} palette={palette} />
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
