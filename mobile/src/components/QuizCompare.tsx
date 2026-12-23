import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useFitReport, type OnFit } from '@/lib/useFit';
import { BookSearch, type LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { byMushaf } from '@shared/quran/growth';
import { addCompareHint, blankWords, compareCorrections, compareHintsOf, compareLabel, comparePieces, type CompareAsk, type CompareLine } from '@shared/quiz/compareAnswers';
import { neededCut, verdict, type Correction } from '@shared/quiz/feedback';
import type { Hints } from '@shared/quiz/hints';
import { useKeyboardShown } from '@/lib/keyboard';
import { openCompare } from '@/lib/ways';
import { useLinked } from '@/lib/linksOff';
import { type Palette } from '@/lib/theme';
import AyahFlow, { AyahWords, RowItem } from './quran/text/AyahFlow';
import QuizStrip, { QUESTION_PAGE } from './QuizStrip';
import IconButton from '@/ui/IconButton';
import Card, { CardWithRow, UnderCard, useCardRow } from '@/ui/Card';
import OpenButton from '@/ui/OpenButton';
import { BlankBoxes } from './quran/text/WriteBoxes';
import { useWriteBlanks } from './recite/useRecite';
import { writeBlank } from '@shared/quiz/writeBlanks';
import QuizSources from './QuizSources';
import type { QuizSource } from '@shared/quiz/sources';

const ayahOf = (key: string) => Number(key.split(':')[1]);

type Asked = { compare: CompareAsk; sources?: QuizSource[] };

const wordsOf = (line: CompareLine, at: number[], palette: Palette, key = '') =>
  at.map(i => <AyahWords key={`${key}:${i}`} mark={line.tones[i] && { kind: line.tones[i]! }} look={line.tones[i] ? undefined : { color: palette.ink }}>{line.words[i]}</AyahWords>);

function Line({ line, palette, children, after }: { line: CompareLine; palette: Palette; children: React.ReactNode; after?: React.ReactNode }) {
  return (
    <Card palette={palette} pad={10} gap={2}>
      <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{compareLabel(line.key)}</Text>
      <AyahFlow row color={palette.ink} menu={false}>
        {children}
        <AyahWords look={{ color: palette.muted }}>{num(ayahOf(line.key))}</AyahWords>
      </AyahFlow>
      {after}
    </Card>
  );
}

function Bar({ name, label, onPress, Icon }: { name: string; label: string; onPress: () => void; Icon: (props: LucideProps) => React.ReactNode; palette: Palette }) {
  return (
    <IconButton Icon={Icon} name={name} label={label} onPress={onPress} tone="ink" />
  );
}

const inMushafOrder = (ask: CompareAsk, shown: React.ReactNode, asked: React.ReactNode) => (byMushaf(ask.shown.key, ask.asked.key) < 0 ? [shown, asked] : [asked, shown]);

const Buttons = ({ children }: { children: React.ReactNode }) =>
  <UnderCard><View style={{ direction: 'rtl', flexDirection: 'row', justifyContent: 'flex-start', paddingHorizontal: 8 }}>{children}</View></UnderCard>;

export function CompareInputs({ question, typed, onType, palette, header, hints: kept, onHints, onFit, onCheck, checkAs, row }: { question: Asked; typed: string[]; onType: (blank: number, text: string) => void; palette: Palette; header?: React.ReactNode;
  hints?: Hints; onHints?: (hints: Hints) => void;
  onCheck?: () => void;
  checkAs?: React.ComponentProps<typeof QuizStrip>['check'];
  row?: React.ReactNode;
  onFit?: OnFit;
}) {
  const fit = useFitReport(onFit);
  const ask = question.compare;
  const [own, setOwn] = useState<Hints>({});
  const hints = kept ?? own;
  const shown = useMemo(() => compareHintsOf(ask, hints), [ask, hints]);
  const pieces = useMemo(() => comparePieces(ask), [ask]);
  const blanks = useMemo(() => ask.blanks.map((_, blank) => writeBlank(blank, blankWords(ask, blank))), [ask]);
  const write = useWriteBlanks({ id: `${ask.card}:${ask.asked.key}`, blanks, texts: typed, onType });
  const typing = useKeyboardShown();
  const hint = () => (onHints ?? setOwn)(addCompareHint(ask, typed, hints));
  const lines = (
    <View style={{ gap: 10, padding: 12 }}>
      {inMushafOrder(ask, <Line key="shown" line={ask.shown} palette={palette}>{wordsOf(ask.shown, ask.shown.words.map((_, i) => i), palette)}</Line>,
        <Line key="asked" line={ask.asked} palette={palette}>
          {pieces.map((piece, i) => 'given' in piece
            ? wordsOf(ask.asked, piece.given, palette, String(i))
            : <RowItem key={i}><BlankBoxes blank={blanks[piece.blank]} index={piece.blank} write={write} palette={palette} hint={shown[piece.blank]} name={`الفراغ ${num(piece.blank + 1)}`} /></RowItem>)}
        </Line>)}
    </View>
  );
  const strip = !typing && onCheck && <QuizStrip hint={{ label: 'تلميح: حرف آخر من كل فراغ', onPress: hint }} onCheck={onCheck} empty={!typed.some(text => text.trim() !== '')} check={checkAs} />;
  if (row !== undefined) return (
    <View style={{ flex: 1 }}>
      {write.field}
      <ScrollView {...fit} style={{ flex: 1 }} contentContainerStyle={QUESTION_PAGE} keyboardShouldPersistTaps="handled">
        <CardWithRow uncapped="task" palette={palette} pad={0} clip row={row}>{header}{lines}{strip}</CardWithRow>
      </ScrollView>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      {write.field}
      <ScrollView {...fit} style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        {header}
        {lines}
        {!typing && !onCheck && <Buttons>
          <Bar name="تلميح" label="تلميح: حرف آخر من كل فراغ" onPress={hint} Icon={BookSearch} palette={palette} />
        </Buttons>}
      </ScrollView>
      {strip}
    </View>
  );
}

function Badge({ row, palette }: { row: Correction; palette: Palette }) {
  return (
    <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: row.correct ? palette.green : palette.miss }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: row.correct ? palette.green : palette.miss }}>{num(row.number)}</Text>
    </View>
  );
}

function Mark({ row, palette, hinted }: { row: Correction; palette: Palette; hinted: boolean }) {
  const typed = row.typed ? row.typed.split(/\s+/) : [];
  return (
    <View style={{ direction: 'rtl', gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Badge row={row} palette={palette} />
        <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>{verdict(row, true)}</Text>
        {hinted && <BookSearch size={15} color={palette.muted} accessibilityLabel="بتلميح" />}
      </View>
      {!row.correct && <Text style={{ fontSize: 15, color: palette.muted, textAlign: 'right' }}>
        {'كتبتَ: '}
        {typed.length === 0 ? 'لا شيء' : <Text style={{ fontSize: 17 }}>{typed.map((word, i) => (
          <Text key={i} style={row.marks[i] ? { color: palette.green } : { color: palette.miss, textDecorationLine: 'line-through' }}>{i > 0 ? ' ' : ''}{word}</Text>
        ))}</Text>}
      </Text>}
    </View>
  );
}

export function CompareFeedback({ question, typed, palette, header, hints, onFit }: { question: Asked; typed: string[]; palette: Palette; header?: React.ReactNode; hints?: Hints;
  onFit?: OnFit;
}) {
  const fit = useFitReport(onFit);
  const hosted = useCardRow();
  const linked = useLinked();
  const ask = question.compare;
  const rows = useMemo(() => compareCorrections(ask, typed), [ask, typed]);
  const pieces = useMemo(() => comparePieces(ask), [ask]);
  const [shown, asked] = [ask.shown.key, ask.asked.key].map(key => key.split(':').map(Number));
  const open = () => openCompare({ lead: asked[0], other: shown[0], ayat: [asked[1], shown[1]] });
  return (
    <View style={{ flex: 1 }}>
      <ScrollView {...fit} style={{ flex: 1 }}>
        {header}
        <View style={{ gap: 10, padding: 12 }}>
          {inMushafOrder(ask, <Line key="shown" line={ask.shown} palette={palette}>{wordsOf(ask.shown, ask.shown.words.map((_, i) => i), palette)}</Line>,
          <Line key="asked" line={ask.asked} palette={palette}
            after={<View style={{ gap: 6, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderColor: palette.rule }}>
              {rows.map(row => <Mark key={row.index} row={row} palette={palette} hinted={!!hints?.[row.index]} />)}
            </View>}>
            {pieces.map((piece, i) => {
              if ('given' in piece) return wordsOf(ask.asked, piece.given, palette, String(i));
              const row = rows[piece.blank];
              const words = blankWords(ask, piece.blank);
              const cut = neededCut(words, row.needed);
              return [<RowItem key={`b${i}`}><Badge row={row} palette={palette} /></RowItem>, ...words.map((word, at) => (
                <AyahWords key={`${i}:${at}`} look={at < cut ? { textDecorationLine: 'underline', textDecorationColor: palette.ink } : undefined}>{word}</AyahWords>
              ))];
            })}
          </Line>)}
          <QuizSources sources={question.sources} palette={palette} />
        </View>
        {linked && !hosted && <Buttons>
          <OpenButton label="افتح في مقارنة السور" onPress={open} />
        </Buttons>}
      </ScrollView>
    </View>
  );
}
