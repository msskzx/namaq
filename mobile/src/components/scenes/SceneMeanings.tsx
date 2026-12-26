import { useState } from 'react';
import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION, gharibPage } from '@shared/quran/gharib';
import { CARD_MARGINS, flowFontSize } from '@shared/quran/quranText/flow';
import { SADI, sadiPage } from '@shared/quran/tafsirSadi';
import type { PlacedMeaning } from '@shared/scenes/drawn/meanings';
import type { QuizSource } from '@shared/quiz/sources';
import { usePageWidth } from '@/ui/column';
import Preserved from '@/ui/Preserved';
import TapRow from '@/ui/TapRow';
import { Text, UI_SCALE } from '@/ui/Text';
import { DRAWN_ART } from '@/lib/theme';
import { MiniQuran, useWordSize } from '../quran/text/AyahFlow';
import type { AyahSheetOpen } from '../AyahSheet';

export const SCENE_ZOOM = 1.2;
const OF_AYAH = 0.75;
const WORD = 0.86;
export const SMALLEST = 16;
const LARGEST = 30;
const LINE = 1.75;

export const quietInk = (darkInk: boolean) => (darkInk ? DRAWN_ART.onLightQuiet : DRAWN_ART.onDarkQuiet);

export const besideAyah = (width: number) => Math.min(LARGEST, Math.max(SMALLEST, flowFontSize(width) * SCENE_ZOOM * OF_AYAH));

export const besideStyle = (size: number) => ({ fontSize: size / UI_SCALE, lineHeight: (size / UI_SCALE) * LINE, textAlign: 'center' as const });

export function meaningSources(meanings: PlacedMeaning[]): QuizSource[] {
  const book = (id: PlacedMeaning['says']['book']) => {
    const held = meanings.filter(each => each.says.book === id);
    return held.filter((each, i) => held.findIndex(other => other.id === each.id) === i);
  };
  return [
    ...book('gharib').map(each => ({ book: GHARIB_BOOK, author: 'ابن قتيبة', edition: GHARIB_EDITION, at: `ص ${num(each.page)}`, url: gharibPage(each) })),
    ...book('mufradat').map(each => ({ book: MUFRADAT_BOOK, author: 'الراغب الأصفهاني', edition: MUFRADAT_EDITION, at: `ص ${num(each.page)}` })),
    ...book('sadi').map(each => ({ ...SADI, at: `ص ${num(each.page)}`, url: sadiPage(each.page) })),
  ];
}

export default function SceneMeanings({ meanings, darkInk, scale = 1, alone = false, onOpen }: { meanings: PlacedMeaning[]; darkInk: boolean; scale?: number; alone?: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const screen = usePageWidth();
  const wordSize = useWordSize();
  const [measured, setMeasured] = useState(0);
  const ink = darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  const quiet = quietInk(darkInk);
  if (!meanings.length) return null;
  const size = besideAyah(measured || screen - CARD_MARGINS) * scale;
  return (
    <View style={{ gap: alone ? 10 : 0 }} onLayout={event => setMeasured(event.nativeEvent.layout.width)}>
      {alone ? null : <View style={{ width: 44, height: 1, alignSelf: 'center', marginBottom: 8, backgroundColor: quiet, opacity: 0.6 }} />}
      {meanings.map(({ key, word, phrase, says }) => (
        <TapRow key={`${key}/${word}`} onPress={() => onOpen({ key, part: says.book === 'sadi' ? 'tafsir' : 'meaning', word })} hint="يفتح معنى الكلمة وتفسير الآية"
          style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ flexShrink: 1, color: quiet, ...besideStyle(size), writingDirection: 'rtl' }}>
            {'﴿'}<MiniQuran share={(size * WORD) / wordSize} look={{ color: ink }}>{phrase}</MiniQuran>{'﴾ '}
            <Preserved passage={says} quran={quiet} selectable={false} />
          </Text>
        </TapRow>
      ))}
    </View>
  );
}
