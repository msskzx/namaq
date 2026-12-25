import { useState } from 'react';
import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { lastPage, rajabOpening, type RajabChapter, type RajabParagraph } from '@shared/hadith';
import { rajabPieces } from '@shared/hadith/fortyText';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { CopyWords } from '@/ui/copySlot';
import Folded from '@/ui/Folded';
import SizeEase from '@/ui/SizeEase';
import Reference from '@/ui/Reference';
import type { Palette } from '@/lib/theme';
import { fortyCollection, shamelaPage } from '@/lib/hadith';

const body = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const });
export const rajabPlace = (paragraph: Pick<RajabParagraph, 'volume' | 'page'>) => `${fortyCollection().books.ibnrajab.title}، ${num(paragraph.volume)}/ ${num(paragraph.page)}`;

function Paragraphs({ paragraphs, palette }: { paragraphs: RajabParagraph[]; palette: Palette }) {
  const mark = (volume: number, page: number) => <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'left' }}>{`${num(volume)}/ ${num(page)}`}</Text>;
  return (
    <View style={{ gap: 10 }}>
      {paragraphs.map((paragraph, i) => (
        <View key={`${paragraph.shamela}-${i}`} style={{ gap: 4 }}>
          {i > 0 && paragraph.page !== lastPage(paragraphs[i - 1]) && mark(paragraph.volume, paragraph.page)}
          <Text style={body(palette)}>
            {rajabPieces(paragraph).map((piece, j) => (
              <Text key={j}>
                {j > 0 && <CopyWords> </CopyWords>}
                {j > 0 && <Text style={{ color: palette.muted, fontSize: 13 }}>{` [${num(paragraph.volume)}/ ${num(piece.page)}] `}</Text>}
                <Preserved passage={piece.words} quran={palette.quote} selectable={false} />
              </Text>
            ))}
          </Text>
        </View>
      ))}
    </View>
  );
}

function rajabRange(first: RajabParagraph, last: RajabParagraph) {
  const end = lastPage(last);
  if (first.volume !== last.volume) return `${rajabPlace(first)}–${num(last.volume)}/ ${num(end)}`;
  return end === first.page ? rajabPlace(first) : `${rajabPlace(first)}–${num(end)}`;
}

export default function IbnRajab({ chapter, only, palette }: { chapter: RajabChapter; only?: RajabParagraph[]; palette: Palette }) {
  const [whole, setWhole] = useState(false);
  const opening = only ?? rajabOpening(chapter);
  const shown = whole ? chapter.paragraphs : opening;
  const first = shown[0];
  const last = shown[shown.length - 1];
  const book = fortyCollection().books.ibnrajab;
  return (
    <View style={{ gap: 8 }}>
      <SizeEase><Paragraphs paragraphs={shown} palette={palette} /></SizeEase>
      {!only && <Folded credit="الشرح كاملًا" openCredit="أقل" open={whole} onToggle={() => setWhole(was => !was)}
        label={whole ? 'اطو الشرح' : 'اقرأ شرح ابن رجب للحديث كاملًا'} palette={palette} />}
      <Reference sources={[{ line: book.title, places: [rajabRange(first, last)], editions: [book.edition], quotes: [{ text: '', cite: rajabRange(first, last), url: shamelaPage('ibnrajab', first.shamela) }] }]} palette={palette} />
    </View>
  );
}
