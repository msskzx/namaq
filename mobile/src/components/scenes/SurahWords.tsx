import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import { surahName } from '@shared/quran/surahNames';
import { pageAyat } from '@shared/scenes/drawn';
import { drawnMeanings } from '@shared/scenes/drawn/meanings';
import { BETWEEN, quotedSources, sahihWords, surahKeys, surahMeanings, wordsOf, type SurahBlock, type SurahPage, type SurahScene } from '@shared/scenes/drawn/surah';
import { sahihText } from '@/lib/drawnText';
import { ayahMushafWords } from '@/lib/mushaf';
import { dark, DRAWN_ART, light } from '@/lib/theme';
import Preserved from '@/ui/Preserved';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { Text, UI_SCALE } from '@/ui/Text';
import type { AyahSheetOpen } from '../AyahSheet';
import AyahFlow, { AyahWords } from '../quran/text/AyahFlow';
import SceneMeanings, { meaningSources, quietInk, SCENE_ZOOM } from './SceneMeanings';

const SIZE = { heading: 20, words: 21.5, hadith: 25, answer: 23 } as const;
const LINE = 1.85;
const SIZED_FOR = 440;
const LEAST = 0.6;
const SAFE = 0.98;
const BASMALA = '1:1';

export function surahSourceList(scene: SurahScene, pages: SurahPage[]) {
  const keys = pages.flatMap(page => surahKeys(scene, page));
  return sourcesOf([
    ...pages.flatMap(page => [...quotedSources(page), ...meaningSources(drawnMeanings(scene, { meanings: surahMeanings(page) }))]),
    ...(keys.length ? [{ book: MUSHAF_BOOK, at: surahName(scene.surah) }] : []),
  ]);
}

const ayahWords = (key: string, words = ayahMushafWords(key), from = 0) => words.map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: from + i }}>{`${word} `}</AyahWords>);

function Block({ scene, block, darkInk, scale, onOpen }: { scene: SurahScene; block: SurahBlock; darkInk: boolean; scale: number; onOpen: (at: AyahSheetOpen) => void }) {
  const ink = darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark, quiet = quietInk(darkInk);
  const ownScale = (scale * Math.min(1, useWindowDimensions().width / SIZED_FOR)) / UI_SCALE;
  const style = (size: number, color: string, textAlign: 'center' | 'right') => ({ color, fontSize: size * ownScale, lineHeight: size * ownScale * LINE, textAlign, writingDirection: 'rtl' as const });
  if (block.kind === 'heading') return <Text style={style(SIZE.heading, quiet, 'center')}>{block.text}</Text>;
  if (block.kind === 'meanings') return <SceneMeanings meanings={drawnMeanings(scene, block)} darkInk={darkInk} scale={scale} onOpen={onOpen} />;
  if (block.kind === 'words') return <Preserved passage={wordsOf(block)} between={BETWEEN} cut={block.cut} quran={ink} selectable={false} style={style(block.hadith ? SIZE.hadith : SIZE.words, ink, block.hadith ? 'center' : 'right')} />;
  if (block.kind === 'sahih') {
    const { isnad, words } = sahihWords(block, sahihText);
    const color = block.answer && !darkInk ? DRAWN_ART.onDarkAnswer : ink;
    return (
      <View>
        {isnad ? <Preserved passage={isnad} quran={quiet} selectable={false} style={style(SIZE.words, quiet, 'center')} /> : null}
        <Preserved passage={words} between={BETWEEN} quran={color} selectable={false} style={style(block.answer ? SIZE.answer : SIZE.hadith, color, 'center')} />
      </View>
    );
  }
  const ayat = pageAyat(scene, block);
  const flow = { color: ink, center: true, zoom: SCENE_ZOOM * (block.zoom ?? 1) * scale, style: { alignSelf: 'stretch' } } as const;
  return (
    <View>
      {block.basmala ? <AyahFlow menu={BASMALA} {...flow}>{ayahWords(BASMALA)}</AyahFlow> : null}
      <AyahFlow menu={ayat.map(({ key }) => key)} {...flow}>
        {ayat.flatMap(({ key }) => [...ayahWords(key), <AyahWords key={key}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>])}
      </AyahFlow>
    </View>
  );
}

export default function SurahWords({ scene, page, room, cited = true, onOpen }: { scene: SurahScene; page: SurahPage; room: number; cited?: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const [scale, setScale] = useState(1);
  const { darkInk, blocks } = page;
  return (
    <View style={{ gap: 12 }} onLayout={({ nativeEvent: { layout } }) => { if (layout.height > room && scale > LEAST) setScale(Math.max(LEAST, scale * Math.sqrt(room / layout.height) * SAFE)); }}>
      {blocks.map((block, i) => <Block key={i} scene={scene} block={block} darkInk={darkInk} scale={scale} onOpen={onOpen} />)}
      {cited ? <SourceLine sources={surahSourceList(scene, [page])} palette={{ ...(darkInk ? light : dark), muted: quietInk(darkInk) }} small /> : null}
    </View>
  );
}
