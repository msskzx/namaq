import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import PostHead from '@/ui/PostHead';
import OpenButton from '@/ui/OpenButton';
import { CardWithRow } from '@/ui/Card';
import FactCells from '@/ui/FactCells';
import QuoteBar from '@/ui/QuoteBar';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import type { Source } from '@/ui/sourceSlot';
import { num } from '@shared/quran/arabicNumber';
import { MUFRADAT_BOOK, MUFRADAT_EDITION, mufradatCredit, mufradatInBook, mufradatPage, type GharibPlaced, type MufradatEntry } from '@shared/quran/gharib';
import { mostIn, raghibOpeningPassage } from '@shared/quran/wordFace';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { QuranWord } from './quran/text/AyahFlow';
import Preserved from '@/ui/Preserved';
import AyahPlace from './quran/text/AyahPlace';
import LitAyat from './quran/text/LitAyat';
import OpenPart from '@/ui/OpenPart';
import { gharibSource } from './GharibSheet';
import { FEATURE_ICON } from './featureIcons';
import { gharibBranches } from '@shared/quran/wordBooks';

const CORPUS: Source = { line: 'المدوّنة القرآنية العربية', quotes: [{ text: 'تُعدّ الكلمة بمدخلها المعجمي كما حلّلتها المدوّنة القرآنية العربية (الإصدار ٠٫٤).' }] };

const bookStyle = { color: '', fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' } as const;

export default function WordFace({ name, root, count, ayat, counts, entries, article, onOpen, onWhole, palette }: {
  name: string; root?: string; count: number; ayat: number; counts: number[]; entries: GharibPlaced[];
  article?: MufradatEntry & { at: number }; onOpen: (key: string) => void;
  onWhole: () => void; palette: Palette;
}) {
  const surahs = counts.filter(Boolean).length;
  const most = mostIn(counts);
  const opening = useMemo(() => (article ? raghibOpeningPassage(article) : null), [article]);
  const branches = useMemo(() => gharibBranches(entries), [entries]);
  const [picked, setPicked] = useState(0);
  const branch = branches[Math.min(picked, branches.length - 1)];
  const chipName = (at: number) => {
    const same = branches.filter(each => each.key === branches[at].key);
    return same.length > 1 ? `${placeOf(branches[at].key)} (${num(same.indexOf(branches[at]) + 1)})` : placeOf(branches[at].key);
  };
  const placeOf = (key: string) => { const [surah, number] = key.split(':').map(Number); return `${surahNames[surah] ?? num(surah)} ${num(number)}`; };
  return (
    <View style={{ gap: 18 }}>
      <CardWithRow uncapped="short" palette={palette} pad={0} gap={0} clip bleed source={[CORPUS]}>
        <View style={{ paddingHorizontal: 14, paddingTop: 10, paddingBottom: 8 }}>
          <QuranWord header look={{ color: palette.ink }} place={{ textAlign: 'right' }}>{name}</QuranWord>
          {root ? <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`جذرها «${root}»`}</Text> : null}
        </View>
        <FactCells palette={palette} cells={[
          { key: 'count', label: 'مرات ورودها', readings: [{ value: num(count) }] },
          { key: 'ayat', label: 'آياتها', readings: [{ value: num(ayat) }] },
          { key: 'surahs', label: 'سورها', readings: [{ value: num(surahs) }] },
        ]} />
        {most && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', paddingHorizontal: 14, paddingVertical: 8 }}>
          {`أكثرها في ${most.surahs.map(surah => surahNames[surah]).join(' و')}، ${num(most.count)}${most.surahs.length > 1 ? ' لكلٍّ' : ''}`}
        </Text>}
      </CardWithRow>
      {article && (
        <View style={{ gap: 4 }}>
          <PostHead Icon={FEATURE_ICON.words} title="أصلها" sub={`جذرها «${article[0]}» عند الراغب`} palette={palette} />
          <CardWithRow palette={palette} pad={[10, 14]} gap={6} onPress={!opening || opening.cut ? onWhole : undefined} accessibilityHint={!opening || opening.cut ? 'يقرأ كلام الراغب فيها كاملًا' : undefined} lead={!opening || opening.cut ? <OpenButton label="كلام الراغب فيها كاملًا" onPress={onWhole} /> : undefined}
            source={[{ line: MUFRADAT_BOOK, quotes: [{ text: '', cite: mufradatCredit(article), url: mufradatPage(article), read: mufradatInBook(article) }], editions: [MUFRADAT_EDITION] }]}>
            {opening ? <QuoteBar palette={palette}><Preserved passage={opening} quran={palette.quote} selectable={!opening.cut} style={{ ...bookStyle, color: palette.ink }} /></QuoteBar>
              : <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{`كلام الراغب في مادة «${article[0]}» في «المفردات».`}</Text>}
          </CardWithRow>
        </View>
      )}
      {branch && (
        <View style={{ gap: 4 }}>
          <PostHead Icon={FEATURE_ICON.words} title="معانيها في القرآن" sub="عند ابن قتيبة، بلفظه" palette={palette} />
          <CardWithRow palette={palette} pad={0} clip bleed source={gharibSource(branch)}
            whole={<OpenButton label={`افتح ${placeOf(branch.key)} في المصحف`} onPress={() => onOpen(branch.key)} />}>
            {branches.length > 1 && (
              <View accessibilityRole="tablist" accessibilityLabel="مواضع معانيها" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP, paddingHorizontal: 14, paddingVertical: 10 }}>
                {branches.map((each, i) => (
                  <Chip key={`${each.key}/${each.at}`} small role="tab" label={chipName(i)} on={picked === i} onPress={() => setPicked(i)} palette={palette} />
                ))}
              </View>
            )}
            <AyahPlace keys={[branch.key]} onRead={onOpen} label={`افتح ${placeOf(branch.key)} في المصحف`} palette={palette} />
            <View style={{ paddingHorizontal: 14, paddingVertical: 10, gap: 10 }}>
            <OpenPart onPress={() => onOpen(branch.key)} hint={`يفتح ${placeOf(branch.key)} في المصحف`} style={{ gap: 2 }}>
              <LitAyat ayat={[{ key: branch.key, words: ayahMushafWords(branch.key), lit: branch.words }]} menu={branch.key} palette={palette} />
              <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`معناها: ${branch.meaning}`}</Text>
            </OpenPart>
            <OpenPart onPress={() => onOpen(branch.key)} hint={`يفتح ${placeOf(branch.key)} في المصحف`}>
              <QuoteBar palette={palette}>
                <Preserved passage={branch.passage} quran={palette.quote} selectable={false} style={{ ...bookStyle, color: palette.ink }} />
              </QuoteBar>
            </OpenPart>
            </View>
          </CardWithRow>
        </View>
      )}
    </View>
  );
}
