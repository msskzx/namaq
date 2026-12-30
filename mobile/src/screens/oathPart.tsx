import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BY_QUOTES, OATH_BY, OATH_SECTIONS, OTHERS_QUOTES, citesOf, sectionQuotes } from '@shared/quran/oathSources';
import OathCard, { OATHS_BUILT, OATH_ART, OATH_BY_ART, UNPLACED_TITLE } from '@/components/OathCard';
import { back } from '@/lib/ways';
import { appScroll } from '@/lib/chrome';
import { useLater } from '@/lib/hooks/useLater';
import { useTouched } from '@/lib/hooks/useTouched';
import InTurn from '@/ui/InTurn';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import SourceLine from '@/ui/SourceLine';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';

const FIRST_CARDS = 3;
const GAP = 10;
const ALLAH = new Map(OATHS_BUILT.allah.map(oath => [oath.id, oath]));

function partOf(part: string | undefined, at: string | undefined) {
  const section = OATH_SECTIONS.find(({ on, oaths }) => (at ? oaths.includes(at) : on === part));
  if (section) return { title: section.ours ? UNPLACED_TITLE : section.title, art: OATH_ART[section.on], ours: section.ours, oaths: section.oaths.map(id => ALLAH.get(id)!), quotes: sectionQuotes(section) };
  const by = OATH_BY.find(each => each.by === part);
  if (by) return { title: `أقسم الله ${by.label}`, art: OATH_BY_ART[by.by], oaths: by.oaths.map(id => ALLAH.get(id)!), quotes: BY_QUOTES };
  return { title: 'ما أقسم به الخلق', art: 'oath_cup' as const, ours: true, oaths: OATHS_BUILT.others, quotes: OTHERS_QUOTES };
}

export default function OathPartScreen() {
  const { palette, onScroll, atHead } = usePicturePage('oaths');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { part, at } = useLocalSearchParams<{ part?: string; at?: string }>();
  const { title, art, ours, oaths, quotes } = partOf(part, at);
  const later = useLater();
  const linked = Math.max(0, oaths.findIndex(oath => oath.id === at));
  const moved = useRef(false);
  useTouched(() => { moved.current = true; });
  const toLinked = (above: number) => {
    if (linked && !moved.current) later.nextFrame(() => appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, above + GAP - topSpace - 8), animated: false }), false));
  };
  const cards = (from: number, to?: number) => oaths.slice(from, to).map((oath, nth) => (
    <InTurn key={oath.id} now={!!at || nth < FIRST_CARDS}><OathCard oath={oath} palette={palette} /></InTurn>
  ));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: GAP }}>
        <View style={{ gap: GAP }} onLayout={e => toLinked(e.nativeEvent.layout.height)}>
          <View style={{ gap: 4 }}>
            <PageHead art={art} title={title} palette={palette} />
            {ours
              ? quotes.map(({ text }) => <Text key={text} style={{ color: palette.ink, fontSize: 16, lineHeight: 27, textAlign: 'right' }}>{text}</Text>)
              : <SourceLine sources={[{ line: citesOf(quotes), quotes }]} palette={palette} />}
          </View>
          {cards(0, linked)}
        </View>
        {cards(linked)}
      </ScrollView>
    </PicturePage>
  );
}
