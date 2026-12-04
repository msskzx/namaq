import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { back, goTo } from '@/lib/ways';
import { words } from '@/lib/words';
import { bookState, useBooks } from '@/lib/books';
import MukhtarCard from '@/components/MukhtarCard';
import { num } from '@shared/quran/arabicNumber';
import { mukhtarEntry, mukhtarPointsAt, mukhtarRootOf, mukhtarSize } from '@shared/lexicon/mukhtar';

// see docs/plans/muajam.md
export default function LexiconEntryScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { at: raw = '' } = useLocalSearchParams<{ at?: string }>();
  useBooks();
  const on = bookState('mukhtar') === 'on';
  const at = /^\d+$/.test(raw) ? Number(raw) : -1;
  const real = on && at >= 0 && at < mukhtarSize();
  const shown = useMemo(() => (real ? [at, ...mukhtarPointsAt(at)] : []), [real, at]);
  const lemmas = useMemo(() => {
    const roots = new Set(shown.flatMap(mukhtarRootOf));
    return words.lemmas.flatMap(([name, count, root], id) => (roots.has(root) ? [{ id, name, count }] : []));
  }, [shown]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
        {!real && <Empty text={on ? 'لا مادة بهذا الرقم في مختار الصحاح.' : 'مختار الصحاح مخفي. أظهره من المكتبة.'} palette={palette} />}
        {shown.map(index => <MukhtarCard key={index} found={mukhtarEntry(index)} palette={palette} />)}
        {lemmas.length > 0 && <>
          <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 4 }}>ألفاظ هذا الجذر في القرآن</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {lemmas.map(({ id, name, count }) => (
              <Chip key={id} quran label={name} on={false} role="button" accessibilityLabel={`${name}، ${num(count)} مرة`} palette={palette}
                onPress={() => goTo({ pathname: '/word', params: { ids: String(id) } })} />
            ))}
          </View>
        </>}
      </ScrollView>
    </View>
  );
}
