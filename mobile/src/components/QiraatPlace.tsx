import { memo, useContext, useMemo } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import { OpenCards } from '@/ui/cardContext';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import { sourcesOf } from '@/ui/SourceLine';
import { qiraatSources } from '@shared/quiz/bookSources';
import { num } from '@shared/quran/arabicNumber';
import { qiraatOf } from '@shared/quran/qiraatData';
import { surahName } from '@shared/quran/surahNames';
import { ayahMushafTokens } from '@/lib/mushaf';
import { PAGE_GUTTER, washOf, type Palette } from '@/lib/theme';
import LitAyat from './quran/text/LitAyat';
import AyahPlace from './quran/text/AyahPlace';
import { CopyWords } from '@/ui/copySlot';
import OpenPart from '@/ui/OpenPart';
import { QuranWord } from './quran/text/AyahFlow';
import { whoReads, type WordDifference } from '@shared/quran/qiraat';
import { BOX_ASKED } from '@shared/quiz/choiceKinds';

export function QiraatWord({ word, palette, bare = false, inset = 14, mark, asked, unnamed = false }: { word: WordDifference; palette: Palette;
  bare?: boolean; inset?: number;
  mark?: readonly number[];
  asked?: number;
  unnamed?: boolean }) {
  const rows = word.readings.map((reading, i) => {
    const marked = i === asked || (!!mark?.length && reading.rawis.some(n => mark.includes(n)));
    return (
      <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6, borderTopWidth: i ? 1 : 0, borderTopColor: palette.rule,
        ...(marked ? { backgroundColor: washOf(palette, 'accent'), paddingHorizontal: 8, marginHorizontal: -8 } : null) }}>
        {unnamed ? null : <CopyWords>{`${reading.text}: ${whoReads(reading, word.readings)}`}</CopyWords>}
        <QuranWord look={{ color: i ? palette.quote : palette.ink }} place={{ minWidth: 104, maxWidth: '62%', flexShrink: 1, textAlign: 'right' }}>{reading.text}</QuranWord>
        <Text style={{ flex: 1, fontSize: 14, lineHeight: 22, textAlign: 'right', color: marked ? palette.ink : palette.muted }}>{unnamed ? BOX_ASKED : whoReads(reading, word.readings)}</Text>
      </View>
    );
  });
  return bare ? <View style={{ paddingHorizontal: inset }}>{rows}</View> : <Card palette={palette} pad={[0, 14]}>{rows}</Card>;
}

const EDGE = 14;

function QiraatPlace({ ayah, words, mark, bare = false, named = true, palette, onOpen, hint }: { ayah: string;
  words?: readonly number[];
  mark?: readonly number[];
  bare?: boolean;
  named?: boolean; palette: Palette; onOpen?: () => void; hint?: string }) {
  const open = useContext(OpenCards) && !bare;
  const edge = open ? PAGE_GUTTER : EDGE;
  const all = qiraatOf(ayah);
  const shown = (words ?? all.map((_, i) => i)).map(i => all[i]).filter(Boolean);
  const tokens = useMemo(() => ayahMushafTokens(ayah), [ayah]);
  const before = (at: number) => tokens.slice(0, at).filter(word => word === '۞').length;
  const fits = (word: (typeof shown)[number]) => word.readings[0].text.split(/\s+/).filter(w => w && w !== '۞').length === word.at[1] - word.at[0] + 1 - (before(word.at[1] + 1) - before(word.at[0]));
  const lit = shown.filter(fits).map(word => [word.at[0] - before(word.at[0]), word.at[1] - before(word.at[1])] as [number, number]);
  const [surah, number] = ayah.split(':').map(Number);
  const readings = (
    <>
      <View style={{ height: 1, backgroundColor: palette.rule, opacity: 0.6, marginVertical: 2 }} />
      {shown.map((word, i) => (
        <View key={`${i}@${word.at.join("-")}`} style={i ? { borderTopWidth: 1, borderTopColor: palette.rule, borderStyle: 'dashed' } : undefined}>
          <QiraatWord word={word} palette={palette} mark={mark} bare inset={0} />
        </View>
      ))}
    </>
  );
  const text = <LitAyat ayat={[{ key: ayah, words: tokens.filter(word => word !== '۞'), lit, number }]} menu={ayah} palette={palette} />;
  const body = (
    <View style={{ gap: 6, paddingTop: named || bare ? 0 : 10, paddingBottom: bare ? 0 : 10 }}>
      {named && <AyahPlace keys={[ayah]} edge={edge} palette={palette} />}
      {onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح القراءات'}>{text}</OpenPart> : text}
      {onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح القراءات'} style={{ gap: 4 }}>{readings}</OpenPart> : readings}
    </View>
  );
  return bare ? <View style={{ paddingHorizontal: EDGE }}>{body}</View> : (
    <SharedCard uncapped="home" palette={palette} pad={[0, edge]} clip bleed={open} source={sourcesOf(qiraatSources(ayah))} shareLabel={`شارك قراءات ${surahName(surah)} ${num(number)}`}
      shareHead={<ShareHead title="القراءات العشر" palette={palette} />}
      saves={{ kind: 'note-qiraat', item: ayah, text: `القراءات في ${surahName(surah)} ${num(number)}` }}>{body}</SharedCard>
  );
}

export default memo(QiraatPlace);
