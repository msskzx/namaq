import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '@/ui/Text';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, goTo } from '@/lib/ways';
import { words } from '@/lib/words';
import { bookState, useBooks } from '@/lib/books';
import MukhtarCard from '@/components/MukhtarCard';
import MaqayisCard from '@/components/MaqayisCard';
import { useMaqayis } from '@/lib/maqayis';
import { MAQAYIS_BOOK } from '@shared/lexicon/maqayis';
import { timesCount } from '@shared/quran/arabicNumber';
import { MUKHTAR_BOOK, mukhtarEntry, mukhtarHead, mukhtarPointsAt, mukhtarRootOf, mukhtarSize } from '@shared/lexicon/mukhtar';
import { People } from '@/components/battles/BattleParts';
import { peopleDescribedWith } from '@/lib/links';
import PostHead from '@/ui/PostHead';
import Preserved from '@/ui/Preserved';
import { FEATURE_ICON } from '@/components/featureIcons';

// see docs/plans/muajam.md
export default function LexiconEntryScreen() {
  const { palette, onScroll, atHead } = usePicturePage('lexicon');
  const bottom = useTabBarSpace();
  const { at: raw = '' } = useLocalSearchParams<{ at?: string }>();
  useBooks();
  const on = bookState('mukhtar') === 'on';
  const at = /^\d+$/.test(raw) ? Number(raw) : -1;
  const real = on && at >= 0 && at < mukhtarSize();
  const pointed = useMemo(() => (real ? mukhtarPointsAt(at) : []), [real, at]);
  const told = useMemo(() => (real ? [at, ...pointed] : []), [real, at, pointed]);
  const shown = pointed.length ? pointed : told;
  const roots = useMemo(() => [...new Set(told.flatMap(mukhtarRootOf))], [told]);
  const faris = useMaqayis(roots);
  const lemmas = useMemo(() => {
    const known = new Set(roots);
    return words.lemmas.flatMap(([name, count, root], id) => (known.has(root) ? [{ id, name, count }] : []));
  }, [roots]);
  const described = useMemo(() => [...new Set(told.flatMap(peopleDescribedWith))], [told]);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="lexicon" title="المعجم" palette={palette} />
        {!real && <Empty text={on ? 'لا مادة بهذا الرقم في مختار الصحاح.' : 'مختار الصحاح مخفي. أظهره من المكتبة.'} palette={palette} />}
        {real && (
          <View style={{ gap: 2, paddingHorizontal: 4 }}>
            <Preserved passage={pointed.length ? mukhtarEntry(at).passage : mukhtarHead(at)} quran={palette.quote} style={{ color: palette.ink, fontSize: 28, lineHeight: 44, textAlign: 'right', writingDirection: 'rtl' }} />
            {roots.length > 0 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`الجذر: ${roots.join('، ')}`}</Text>}
          </View>
        )}
        {shown.map(index => (
          <View key={index} style={{ gap: 4 }}>
            <PostHead Icon={FEATURE_ICON.lexicon} title={`المادة في ${MUKHTAR_BOOK}`} palette={palette} />
            <MukhtarCard found={mukhtarEntry(index)} palette={palette} />
          </View>
        ))}
        {faris.map(one => (
          <View key={`maqayis-${one.at}`} style={{ gap: 4 }}>
            <PostHead Icon={FEATURE_ICON.lexicon} title={`المادة في ${MAQAYIS_BOOK}`} palette={palette} />
            <MaqayisCard found={one} palette={palette} />
          </View>
        ))}
        {lemmas.length > 0 && <>
          <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 4 }}>ألفاظ هذا الجذر في القرآن</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {lemmas.map(({ id, name, count }) => (
              <Chip key={id} quran label={name} on={false} role="button" accessibilityLabel={`${name}، ${timesCount(count)}`} palette={palette}
                onPress={() => goTo({ pathname: '/word', params: { ids: String(id) } })} />
            ))}
          </View>
        </>}
        {described.length > 0 && <>
          <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 4 }}>في صفة</Text>
          <People people={described} palette={palette} />
        </>}
      </ScrollView>
    </PicturePage>
  );
}
