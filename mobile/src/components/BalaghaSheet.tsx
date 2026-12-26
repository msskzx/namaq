import { useMemo, useState } from 'react';
import { bandTone } from '@/lib/marks';
import { ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { partLit } from '@shared/quran/quranText/bands';
import { ITQAN_BOOK, ITQAN_EDITION, itqanCredit, itqanInBook, itqanPage, itqanPassage, type ItqanParagraph } from '@shared/quran/itqanBalagha';
import { quotedUpTo } from '@shared/quran/quotedUpTo';
import Preserved from '@/ui/Preserved';
import { KASHSHAF_BOOK, KASHSHAF_EDITION, kashshafAt, kashshafCredit, kashshafPage, kashshafSentences, litWords, type KashshafData } from '@shared/quran/kashshaf';
import { bookState, readBook, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { BookList } from './Books';
import LoadingDots from '@/ui/LoadingDots';
import OpenInBook from '@/ui/OpenInBook';
import LitAyat from './quran/text/LitAyat';
import Card, { CARD_FADE, CardWithRow } from '@/ui/Card';
import { useCardCap } from '@/ui/column';
import Tabs from '@/ui/Tabs';
import Folded from '@/ui/Folded';
import Pickable from '@/ui/Pickable';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import { openMushaf, goTo } from '@/lib/ways';
import { plainName } from '@shared/quran/balaghaTerms';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useLoaded } from '@/lib/hooks/useLoaded';
import { useSheetHead } from '@/ui/SheetHead';
import { itqanParagraphTerm, itqanParagraphsAt } from '@shared/quran/balaghaBooks';

// see docs/plans/balagha.md
const deepBand = (palette: Palette) => bandTone(palette, 'mark');

export type BalaghaBook = 'itqan' | 'kashshaf';
type Book = BalaghaBook;
const BOOK_NAMES: Record<Book, string> = { itqan: 'الإتقان للسيوطي', kashshaf: 'الكشاف للزمخشري' };

export function BalaghaBody({ ayah, palette, onClose, inline = false, both = true, head = true, onShown, onTerm }: { ayah: string; palette: Palette; onClose?: () => void; inline?: boolean; both?: boolean; head?: boolean; onShown?: (book: Book) => void; onTerm?: (term: string | null) => void }) {
  useBooks();
  const sheetHead = useSheetHead();
  const kashshafOn = bookState('kashshaf') === 'on';
  const paragraphs = useMemo(() => [...itqanParagraphsAt(ayah)].sort((a, b) => Number(b.places === 1) - Number(a.places === 1)), [ayah]);
  const [shown, setShown] = useState<Book>(paragraphs.length || !kashshafOn ? 'itqan' : 'kashshaf');
  const [span, setSpan] = useState<[number, number][]>([]);
  const words = useMemo(() => ayahMushafWords(ayah), [ayah]);
  const [surah, number] = ayah.split(':').map(Number);
  const tabs = !inline || both;
  const book = tabs ? shown : paragraphs.length ? 'itqan' : 'kashshaf';
  const lit = <LitAyat ayat={[{ words, lit: partLit(span, words.length) }]} menu={false} palette={palette} />;
  const body = (
    <>
      {inline ? <View style={{ paddingTop: 10 }}>{lit}</View> : <Card palette={palette} pad={[10, 14]}>{lit}</Card>}
      {tabs && <Tabs options={(['itqan', 'kashshaf'] as const).map(book => ({ key: book, label: BOOK_NAMES[book] }))} value={shown} onChange={book => { setShown(book); setSpan([]); onShown?.(book); }} palette={palette} />}
      {book === 'itqan'
        ? <Itqan paragraphs={paragraphs} words={words} palette={palette} onSpan={setSpan} onTerm={onTerm} onClose={onClose} inline={inline} />
        : <Kashshaf ayah={ayah} palette={palette} onSpan={setSpan} onClose={onClose} inline={inline} />}
    </>
  );
  if (inline) return <View style={{ gap: 10 }}>{body}</View>;
  return (
    <View style={{ flexShrink: 1 }}>
      {head && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingBottom: 8 }}>
        <Sparkles size={20} color={palette.muted} />
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>{`${surahNames[surah] ?? num(surah)} ${num(number)}`}</Text>
      </View>}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>{sheetHead}{body}</ScrollView>
    </View>
  );
}

function Itqan({ paragraphs, words, palette, onSpan, onTerm, onClose, inline }: { paragraphs: ItqanParagraph[]; words: string[]; palette: Palette; onSpan: (span: [number, number][]) => void; onTerm?: (term: string | null) => void; onClose?: () => void; inline: boolean }) {
  const [picked, setPicked] = useState(0);
  const [under, setUnder] = useState<Record<string, boolean>>({});
  useOnChange([paragraphs, picked, onSpan], () => onSpan(paragraphs[picked]?.words ?? []));
  useOnChange([paragraphs, picked, onTerm], () => { const paragraph = paragraphs[picked]; onTerm?.(paragraph ? itqanParagraphTerm(paragraph) : null); });
  if (!paragraphs.length) return <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center', paddingVertical: 16 }}>لم يستشهد السيوطي بهذه الآية في أنواع البلاغة.</Text>;
  const shown = inline ? [paragraphs[picked] ?? paragraphs[0]] : paragraphs;
  const cards = shown.map((paragraph, at) => {
    const i = inline ? picked : at;
    const name = `${paragraph.id}/${i}`;
    const quoted = inline || !onClose ? undefined : quotedUpTo(paragraph, words);
    return (
    <CardWithRow key={name} uncapped={quoted === null || under[name] ? 'opened' : undefined} palette={palette} pad={[10, 14]} picked={!inline && picked === i && paragraphs.length > 1} lead={inline || !onClose ? undefined : <OpenInBook lead book="itqan" printed={itqanInBook(paragraph).printed} words={itqanInBook(paragraph).words} onClose={onClose} palette={palette} />} row={inline ? undefined : <TermLink paragraph={paragraph} palette={palette} onClose={onClose} />}
      source={[{ line: ITQAN_BOOK, quotes: [{ text: '', cite: itqanCredit(paragraph), url: itqanPage(paragraph), read: itqanInBook(paragraph) },
        { text: `${ITQAN_BOOK}، ${ITQAN_EDITION}. النص من نسخة المكتبة الشاملة التي نشرها موقع تراث. الفقرة كاملة كما في الكتاب، والعنوان عنوانه.` }] }]}>
      <Pickable picked={picked === i} onPick={() => setPicked(i)}>
        <ItqanText paragraph={paragraph} palette={palette} />
      </Pickable>
      {quoted && under[name] === undefined && <QuoteReach paragraph={quoted} palette={palette} onReach={hidden => setUnder(now => ({ ...now, [name]: hidden }))} />}
      {paragraph.matches.length > 0 && (
        <Folded credit={`مواضع الشاهد في القرآن: ${num(paragraph.matches.length)}، ولم يعيّن السيوطي أحدها`} palette={palette}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP, paddingTop: 4 }}>
            {paragraph.matches.map(key => {
              const [surah, number] = key.split(':').map(Number);
              return <Chip key={key} small role={onClose ? 'button' : 'text'} label={`${surahNames[surah] ?? num(surah)} ${num(number)}`} on={false} palette={palette}
                accessibilityLabel={onClose ? `افتح ${surahNames[surah] ?? num(surah)} ${num(number)} في المصحف` : undefined}
                onPress={onClose && (() => { onClose(); openMushaf(key); })} />;
            })}
          </View>
        </Folded>
      )}
    </CardWithRow>
    );
  });
  if (!inline || paragraphs.length < 2) return cards;
  return (
    <>
      <View accessibilityRole="tablist" accessibilityLabel="فقرات السيوطي في الآية" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP }}>
        {paragraphs.map((paragraph, i) => (
          <Chip key={`${paragraph.id}/${i}`} small role="tab" label={paragraphName(paragraphs, i)} on={i === picked} onPress={() => setPicked(i)} palette={palette} />
        ))}
      </View>
      {cards}
    </>
  );
}

function ItqanText({ paragraph, palette }: { paragraph: ItqanParagraph; palette: Palette }) {
  return (
    <>
      <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 22, textAlign: 'right' }}>{paragraph.heading ? `«${paragraph.heading}» · ${paragraph.kind}` : paragraph.kind}</Text>
      <Preserved passage={itqanPassage(paragraph)} quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </>
  );
}

function QuoteReach({ paragraph, palette, onReach }: { paragraph: ItqanParagraph; palette: Palette; onReach: (hidden: boolean) => void }) {
  const seen = useCardCap() - CARD_FADE;
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 }}
      onLayout={(event: LayoutChangeEvent) => onReach(event.nativeEvent.layout.height > seen)}>
      <ItqanText paragraph={paragraph} palette={palette} />
    </View>
  );
}

const paragraphName = (paragraphs: ItqanParagraph[], at: number) => {
  const name = (paragraph: ItqanParagraph) => {
    const term = itqanParagraphTerm(paragraph);
    return term ? plainName(term) : plainName(paragraph.kind.split(':').pop()!).trim().replace(/^في\s+/, '');
  };
  const named = name(paragraphs[at]);
  const same = paragraphs.map(name).filter(other => other === named).length;
  return same > 1 ? `${named} ${num(paragraphs.slice(0, at + 1).map(name).filter(other => other === named).length)}` : named;
};

function TermLink({ paragraph, palette, onClose }: { paragraph: ItqanParagraph; palette: Palette; onClose?: () => void }) {
  const term = itqanParagraphTerm(paragraph);
  if (!term || !onClose) return null;
  const label = `تعريف ${plainName(term)}`;
  // see R0055
  return (
    <Chip small label={label} on={false} palette={palette} accessibilityLabel={`${label} في مصطلحات البلاغة`}
      onPress={() => { onClose(); goTo({ pathname: '/term', params: { name: term } }); }} />
  );
}

function Kashshaf({ ayah, palette, onSpan, onClose, inline }: { ayah: string; palette: Palette; onSpan: (span: [number, number][]) => void; onClose?: () => void; inline: boolean }) {
  useBooks();
  const on = bookState('kashshaf') === 'on';
  const book = useLoaded(on ? 'kashshaf' : null, () => readBook<KashshafData>('kashshaf').then(data => data ?? false));
  const passage = useMemo(() => (book ? kashshafAt(book, ayah) : null), [book, ayah]);
  const told = useMemo(() => (passage ? kashshafSentences(passage) : []), [passage]);
  const devices = told.flatMap(sentence => (sentence.said === null ? [] : [{ said: sentence.said, devices: sentence.devices }]));
  const firstLit = passage ? passage.lit.findIndex((_, at) => litWords(passage, at, ayah)) : -1;
  const [picked, setPicked] = useState<number | null>(null);
  const lit = picked ?? (firstLit >= 0 ? firstLit : devices[0]?.said ?? null);
  useOnChange([passage, lit, ayah, onSpan], () => { const words = passage && lit !== null ? litWords(passage, lit, ayah) : null; onSpan(words ? [words] : []); });
  return (
    <>
      {passage && devices.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP }}>
          {devices.map(({ said, devices: names }) => (
            <Chip key={said} small label={names.join(' · ')} on={said === lit} onPress={() => setPicked(said)} palette={palette}
              accessibilityLabel={`${names.join(' و')}، أضئ جملته في كلام الزمخشري`} />
          ))}
        </View>
      )}
      {passage && (
        <CardWithRow uncapped="later" palette={palette} pad={[10, 14]} lead={inline ? undefined : <OpenInBook lead book="kashshaf" ayah={ayah} onClose={onClose} palette={palette} />}
          source={[{ line: KASHSHAF_BOOK, quotes: [{ text: '', cite: kashshafCredit(passage), url: kashshafPage(passage) },
            { text: `${KASHSHAF_BOOK}، ${KASHSHAF_EDITION}. نص الموسوعة القرآنية، إصدار ${book ? book.source.version : ''}، بلا حواشي الكتب المطبوعة معه. تضاء الجملة التي يسمّي فيها الزمخشري فنًّا من فنون البلاغة.` }] }]}>
          <Text selectable style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }}>
            {told.map(({ passage: words, said }, i) => (
              <Text key={i} onPress={said !== null ? () => setPicked(said) : undefined}
                accessibilityState={said !== null ? { selected: said === lit } : undefined}
                style={said !== null && said === lit ? { backgroundColor: deepBand(palette) } : undefined}>
                <Preserved passage={words} quran={said !== null && said === lit ? palette.ink : palette.quote} selectable={false} />
              </Text>
            ))}
          </Text>
        </CardWithRow>
      )}
      {on && book === null && <LoadingDots fill />}
      {book && !passage && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center', paddingVertical: 16 }}>لا كلام للكشاف على هذه الآية.</Text>}
      {on && book === false && <Text style={{ color: palette.miss, fontSize: 15, textAlign: 'right' }}>تعذّرت قراءة الكشاف على هاتفك. احذفه ونزّله مرة أخرى.</Text>}
      {!on && !inline && (
        <>
          <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>نزّل الكشاف للزمخشري لتقرأ كلامه على الآية، وتضاء فيه الجمل التي يسمّي فيها فنون البلاغة. يعمل بلا اتصال بعد تنزيله.</Text>
          <BookList kind="balagha" palette={palette} />
        </>
      )}
    </>
  );
}
