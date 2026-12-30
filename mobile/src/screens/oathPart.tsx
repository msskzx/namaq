import { useRef, type ComponentRef } from 'react';
import { FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BY_QUOTES, OATH_BY, OATH_SECTIONS, citesOf, kindQuotes, sectionQuotes } from '@shared/quran/oathSources';
import type { OathView } from '@shared/quran/oaths';
import OathCard, { OATHS_BUILT, OATH_ART, UNPLACED_TITLE } from '@/components/OathCard';
import { back } from '@/lib/ways';
import { appScroll } from '@/lib/chrome';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import SourceLine from '@/ui/SourceLine';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';

const ALLAH = new Map(OATHS_BUILT.allah.map(oath => [oath.id, oath]));

function partOf(part: string | undefined, at: string | undefined) {
  const section = OATH_SECTIONS.find(({ on, oaths }) => (at ? oaths.includes(at) : on === part));
  if (section) return { title: section.ours ? UNPLACED_TITLE : section.title, art: OATH_ART[section.on], ours: section.ours, oaths: section.oaths.map(id => ALLAH.get(id)!), quotes: sectionQuotes(section) };
  const by = OATH_BY.find(each => each.by === part);
  if (by) return { title: `أقسم الله ${by.label}`, art: 'oaths' as const, oaths: by.oaths.map(id => ALLAH.get(id)!), quotes: BY_QUOTES };
  return { title: 'أقسم غيره', art: 'oaths' as const, oaths: OATHS_BUILT.others, quotes: kindQuotes('others') };
}

export default function OathPartScreen() {
  const { palette, onScroll, atHead } = usePicturePage('oaths');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const list = useRef<ComponentRef<typeof FlatList<OathView>>>(null);
  const { part, at } = useLocalSearchParams<{ part?: string; at?: string }>();
  const { title, art, ours, oaths, quotes } = partOf(part, at);
  const atRow = at ? oaths.findIndex(oath => oath.id === at) : -1;
  const later = useLater();
  const toRow = (index: number) => appScroll(() => list.current?.scrollToIndex({ index, animated: false, viewOffset: topSpace + 8 }), false);
  useOnChange([atRow], () => {
    if (atRow < 1) return;
    later.nextFrame(() => toRow(atRow));
  });
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <FlatList ref={list} data={oaths} keyExtractor={oath => oath.id} onScroll={onScroll} scrollEventThrottle={16}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          appScroll(() => list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false }), false);
          later.after(50, () => toRow(index));
        }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: 10 }}
        ListHeaderComponent={<View style={{ gap: 4 }}><PageHead art={art} title={title} palette={palette} />{ours
          ? quotes.map(({ text }) => <Text key={text} style={{ color: palette.ink, fontSize: 16, lineHeight: 27, textAlign: 'right' }}>{text}</Text>)
          : <SourceLine sources={[{ line: citesOf(quotes), quotes }]} palette={palette} />}</View>}
        renderItem={({ item }) => <OathCard oath={item} palette={palette} />} />
    </PicturePage>
  );
}
