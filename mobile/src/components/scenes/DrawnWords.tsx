import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { num } from '@shared/quran/arabicNumber';
import { SADI, sadiPage } from '@shared/quran/tafsirSadi';
import { surahName } from '@shared/quran/surahNames';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import { bookPlace, bookSource, ofBook, ofSurah, pageAyat, pageKeys, shownRange, type AyatScene, type BookPage, type BookScene, type DrawnPage, type DrawnScene } from '@shared/scenes/drawn';
import { bookMeanings, bookMeaningSources, cutAfter, toldPassages } from '@shared/scenes/drawn/words';
import { drawnMeanings, drawnTafsir } from '@shared/scenes/drawn/meanings';
import { drawnText } from '@/lib/drawnText';
import { ayahMushafWords } from '@/lib/mushaf';
import { dark, DRAWN_ART, light, veilTone, type Palette } from '@/lib/theme';
import Preserved from '@/ui/Preserved';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { Text, UI_SCALE } from '@/ui/Text';
import type { AyahSheetOpen } from '../AyahSheet';
import AyahFlow, { AyahWords } from '../quran/text/AyahFlow';
import SceneMeanings, { meaningSources, quietInk, SCENE_ZOOM, SMALLEST } from './SceneMeanings';
import SurahWords, { surahSourceList } from './SurahWords';
import Veil from './Veil';

const SIDE = 44;
const UNDER = 14;
const BAR = 88;
const WORDS_ROOM = 0.44;
const TAFSIR = 18;
const TAFSIR_LINE = 1.95;
const OF_REPORT = 0.76;

const explainedFrom = (scene: AyatScene, page: DrawnPage) => {
  const tafsir = drawnTafsir(scene, page);
  return [...meaningSources(drawnMeanings(scene, page)), ...(tafsir ? [{ ...SADI, at: `ص ${num(tafsir.page)}`, url: sadiPage(tafsir.page) }] : [])];
};

export function drawnSourceList(scene: DrawnScene) {
  if (ofBook(scene)) return [...sourcesOf([bookSource(scene)]).map(source => ({ ...source, fit: [bookPlace(scene)] })), ...sourcesOf(bookMeaningSources(scene))];
  if (ofSurah(scene)) return surahSourceList(scene, scene.pages);
  return sourcesOf([
    { book: MUSHAF_BOOK, at: `${surahName(scene.surah)} ${shownRange(scene)}` },
    ...scene.pages.flatMap(page => explainedFrom(scene, page)),
  ]);
}

function Sources({ sources, darkInk }: { sources: ReturnType<typeof sourcesOf>; darkInk: boolean }) {
  return <SourceLine sources={sources} palette={{ ...(darkInk ? light : dark), muted: quietInk(darkInk) }} />;
}

function AyatWords({ scene, page, last, cited, onOpen }: { scene: AyatScene; page: DrawnPage; last: boolean; cited: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const keys = pageKeys(scene, page);
  const [mushaf, ...books] = last ? drawnSourceList(scene) : [];
  const tafsir = drawnTafsir(scene, page);
  const quiet = quietInk(page.darkInk);
  return (
    <View style={{ gap: 22 }}>
      {page.explains === 'meanings' ? null : <AyahFlow menu={keys} color={page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark} center zoom={SCENE_ZOOM} style={{ alignSelf: 'stretch' }}>
        {pageAyat(scene, page).flatMap(({ key, skip, until, ends }) => [
          ...ayahMushafWords(key).slice(skip, until).map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: skip + i }}>{`${word} `}</AyahWords>),
          ...(ends ? [<AyahWords key={key}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>] : []),
        ])}
      </AyahFlow>}
      {tafsir ? <Preserved passage={tafsir.words} quran={quiet} selectable={false} style={{ color: quiet, fontSize: TAFSIR, lineHeight: TAFSIR * TAFSIR_LINE, textAlign: 'right', writingDirection: 'rtl' }} /> : null}
      <SceneMeanings meanings={drawnMeanings(scene, page)} darkInk={page.darkInk} alone={page.explains === 'meanings'} onOpen={onOpen} />
      {!cited ? null : last ? <Sources sources={[...books, mushaf]} darkInk={page.darkInk} /> : page.explains === undefined ? null : <Sources sources={sourcesOf(explainedFrom(scene, page))} darkInk={page.darkInk} />}
    </View>
  );
}

function BookMeanings({ scene, page, size }: { scene: BookScene; page: BookPage; size: number }) {
  const ink = page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark, quiet = quietInk(page.darkInk);
  const meanings = bookMeanings(scene, page);
  if (!meanings.length) return null;
  return (
    <View style={{ paddingTop: 10 }}>
      <View style={{ width: 44, height: 1, alignSelf: 'flex-start', marginBottom: 6, backgroundColor: quiet, opacity: 0.6 }} />
      {meanings.map(({ phrase, says }, i) => (
        <Text key={i} style={{ color: quiet, fontSize: size, lineHeight: size * 1.8, textAlign: 'right', writingDirection: 'rtl' }}>
          {'«'}<Preserved passage={phrase} quran={ink} selectable={false} style={{ color: ink }} />{'» '}
          <Preserved passage={says} quran={quiet} selectable={false} />
        </Text>
      ))}
    </View>
  );
}

function BookWords({ scene, page, last, cited, room }: { scene: BookScene; page: BookPage; last: boolean; cited: boolean; room: number }) {
  const [size, setSize] = useState(page.isnad ? 22 : 27);
  const ink = page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark, quiet = quietInk(page.darkInk);
  const { isnad, words } = toldPassages(scene, page, drawnText);
  return (
    <View style={{ gap: 14 }}>
      <View onLayout={({ nativeEvent: { layout } }) => { if (layout.height > room) setSize(size * Math.sqrt(room / layout.height) * 0.98); }}>
        <Text style={{ color: ink, fontSize: size, lineHeight: size * 1.8, textAlign: 'right', writingDirection: 'rtl' }}>
          {isnad ? <Preserved passage={isnad} quran={quiet} selectable={false} style={{ color: quiet }} /> : null}
          {isnad && words ? ' ' : null}
          {words ? <Preserved passage={words} quran={ink} selectable={false} /> : null}
        </Text>
        <BookMeanings scene={scene} page={page} size={Math.max(SMALLEST / UI_SCALE, size * OF_REPORT)} />
        {cutAfter(scene, page) ? <Text accessible={false} style={{ color: ink, fontSize: size, textAlign: 'right' }}>…</Text> : null}
      </View>
      {last && cited ? <Sources sources={drawnSourceList(scene)} darkInk={page.darkInk} /> : null}
    </View>
  );
}

export function pageSources(scene: DrawnScene, index: number) {
  if (ofBook(scene)) return [{ line: bookPlace(scene), quotes: [] }, ...sourcesOf(bookMeaningSources({ ...scene, pages: [scene.pages[index]] }))];
  if (ofSurah(scene)) return surahSourceList(scene, [scene.pages[index]]);
  return drawnSourceList({ ...scene, pages: [scene.pages[index]] });
}

export const sceneSources = (scene: DrawnScene) => (ofBook(scene) ? [{ line: bookPlace(scene), quotes: [] }, ...sourcesOf(bookMeaningSources(scene))] : drawnSourceList(scene));

export default function DrawnWords({ scene, index, height, palette, beside = 0, cited = true, onLayout, onOpen }: { scene: DrawnScene; index: number; height: number; palette: Palette;
  beside?: number; cited?: boolean; onLayout?: () => void; onOpen: (at: AyahSheetOpen) => void }) {
  const above = useSafeAreaInsets().top + BAR;
  const last = index === scene.pages.length - 1;
  return (
    <View onLayout={onLayout} style={{ paddingTop: above, paddingHorizontal: SIDE + beside, paddingBottom: UNDER }}>
      <Veil tone={veilTone(scene.pages[index])} palette={palette} />
      {ofBook(scene) ? <BookWords scene={scene} page={scene.pages[index]} last={last} cited={cited} room={height * WORDS_ROOM - above} />
        : ofSurah(scene) ? <SurahWords scene={scene} page={scene.pages[index]} room={height * scene.wordsEnd - above} cited={cited} onOpen={onOpen} />
        : <AyatWords scene={scene} page={scene.pages[index]} last={last} cited={cited} onOpen={onOpen} />}
    </View>
  );
}
