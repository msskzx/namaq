import { View } from 'react-native';
import { BookOpen } from 'lucide-react-native';
import { counted, num } from '@shared/quran/arabicNumber';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import { isHadith, spanKeys, spanWords, storyPassage, storySource, type AyatSpan, type StoryWords, type ToldScene } from '@shared/quran/prophets/told';
import { placesLabel } from '@shared/quran/branches';
import { SURAH_NAMES, surahName } from '@shared/quran/surahNames';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import Preserved from '@/ui/Preserved';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import Sheet from '@/ui/Sheet';
import SwipeCards from '@/ui/SwipeCards';
import { sceneTitle } from '@/lib/prophets';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import AyahPlace from '@/components/quran/text/AyahPlace';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';

export const placeName = (ayat: AyatSpan) => placesLabel(spanKeys(ayat), SURAH_NAMES);

export function SceneAyat({ ayat, color, center, zoom, lines }: { ayat: AyatSpan; color: string; center?: boolean; zoom?: number; lines?: number }) {
  return (
    <AyahFlow menu={spanKeys(ayat)} color={color} center={center} zoom={zoom} lines={lines} fades={!!lines}>
      {spanWords(ayat, ayahMushafWords).flatMap(({ key, from, whole, words }) => [
        ...words.map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: from + i }}>{`${word} `}</AyahWords>),
        ...(whole ? [<AyahWords key={key}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>] : []),
      ])}
    </AyahFlow>
  );
}

export function Explained({ scene, palette }: { scene: ToldScene; palette: Palette }) {
  if (!scene.explain.length) return null;
  return <Preserved passage={scene.explain.map(storyPassage)} between=" … " quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' }} />;
}

export const ChapterHeading = ({ words, palette }: { words: StoryWords; palette: Palette }) => (
  <View accessibilityRole="header"><Preserved passage={storyPassage(words)} quran={palette.ink} style={{ color: palette.ink, fontSize: 21, lineHeight: 36, fontWeight: '700', textAlign: 'right' }} /></View>
);

export const explainSources = (scene: ToldScene) => sourcesOf(scene.explain.map(storySource));

export const sceneSources = (scene: ToldScene) => sourcesOf([{ book: MUSHAF_BOOK, at: placeName(scene.ayat) }, ...scene.explain.map(storySource)]);

const Heading = ({ text, palette }: { text: string; palette: Palette }) => (
  <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 19, fontWeight: '700', textAlign: 'right' }}>{text}</Text>
);

const SAME_SURAH = 'في السورة نفسها';
const OTHER_SURAHS = 'في سور أخرى';

const othersOf = ({ ayat: [own], others }: ToldScene) => ({ same: others.filter(([surah]) => surah === own), other: others.filter(([surah]) => surah !== own) });

function OtherAyat({ title, ayat, palette }: { title: string; ayat: AyatSpan[]; palette: Palette }) {
  if (!ayat.length) return null;
  return (
    <View style={{ gap: 10 }}>
      <Heading text={title} palette={palette} />
      <SwipeCards data={ayat} keyOf={each => each.slice(0, 3).join(':')} label={placeName} palette={palette}
        head={each => <AyahPlace keys={spanKeys(each)} palette={palette} />}
        body={each => <SceneAyat ayat={each} color={palette.quote} lines={7} />} />
    </View>
  );
}

export function explainName(scene: ToldScene) {
  if (!scene.explain.length) return othersOf(scene).other.length ? OTHER_SURAHS : SAME_SURAH;
  return scene.explain.every(isHadith) ? 'من صحيح البخاري' : 'شرح ابن كثير';
}

export function SceneSheet({ scene, open, only, onClose, palette }: { scene: ToldScene; open: boolean; only?: 'others'; onClose: () => void; palette: Palette }) {
  const { same, other } = othersOf(scene);
  return (
    <Sheet open={open} onClose={onClose} palette={palette} title={sceneTitle(scene)}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 28, gap: 18 }}>
        {only || !scene.explain.length ? null : (
          <View style={{ gap: 6 }}>
            <Heading text={explainName(scene)} palette={palette} />
            <Explained scene={scene} palette={palette} />
            <SourceLine sources={sceneSources(scene)} palette={palette} small />
          </View>
        )}
        <OtherAyat title={SAME_SURAH} ayat={same} palette={palette} />
        <OtherAyat title={OTHER_SURAHS} ayat={other} palette={palette} />
      </View>
    </Sheet>
  );
}

const NAMED = 3;
const andNames = (names: string[]) => (names.length > NAMED
  ? `${counted(names.length, ['سورة', 'سورتين', 'سور'])} أخرى`
  : names.map((name, i) => (i ? `و${name}` : name)).join(' '));

export function SceneInText({ scene, onOthers, palette }: { scene: ToldScene; onOthers: () => void; palette: Palette }) {
  const { same, other } = othersOf(scene);
  const names = [...new Set(other.map(([surah]) => surahName(surah)))];
  const label = names.length ? `وفي ${andNames(names)}` : same.length ? `و${SAME_SURAH}` : '';
  return (
    <View style={{ gap: 4 }}>
      <SceneAyat ayat={scene.ayat} color={palette.quote} />
      <Explained scene={scene} palette={palette} />
      <SourceLine sources={sceneSources(scene)} palette={palette} small />
      {label ? <View style={{ flexDirection: 'row' }}><Button variant="plain" Icon={BookOpen} label={label} onPress={onOthers} /></View> : null}
    </View>
  );
}
