import { Fragment, useContext, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { BookSearch, type LucideProps } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { byMushaf } from '@shared/quran/growth';
import { addCompareHint, blankWords, compareCorrections, compareHintsOf, comparePieces, type CompareAsk, type CompareLine } from '@shared/quiz/compareAnswers';
import { neededCut } from '@shared/quiz/feedback';
import type { Hints } from '@shared/quiz/hints';
import { useKeyboardShown } from '@/lib/keyboard';
import { openCompare } from '@/lib/ways';
import { useLinked } from '@/lib/linksOff';
import { type Palette } from '@/lib/theme';
import QuizAyah, { QuizAyat } from './quran/text/QuizAyah';
import AyahFlow, { AyahWords, RowItem } from './quran/text/AyahFlow';
import QuizStrip from './QuizStrip';
import QuestionScroll, { QuestionMoved } from '@/ui/QuestionScroll';
import IconButton from '@/ui/IconButton';
import { CardWithRow, UnderCard, useCardRow } from '@/ui/Card';
import OpenButton from '@/ui/OpenButton';
import { BlankBoxes } from './quran/text/WriteBoxes';
import { useWriteBlanks } from './recite/useRecite';
import { writeBlank } from '@shared/quiz/writeBlanks';
import QuizResult, { BlankBadge } from './QuizResult';
import QuizSources from './QuizSources';
import type { QuizSource } from '@shared/quiz/sources';

const ayahOf = (key: string) => Number(key.split(':')[1]);

type Asked = { compare: CompareAsk; sources?: QuizSource[] };

const wordsOf = (line: CompareLine, at: number[], palette: Palette, key = '') =>
  at.map(i => <AyahWords key={`${key}:${i}`} mark={line.tones[i] && { kind: line.tones[i]! }} look={line.tones[i] ? undefined : { color: palette.ink }}>{line.words[i]}</AyahWords>);

function Line({ line, palette, children, after }: { line: CompareLine; palette: Palette; children: React.ReactNode; after?: React.ReactNode }) {
  return (
    <QuizAyah keys={[line.key]} palette={palette}>
      <AyahFlow row color={palette.ink} menu={false}>
        {children}
        <AyahWords look={{ color: palette.muted }}>{num(ayahOf(line.key))}</AyahWords>
      </AyahFlow>
      {after}
    </QuizAyah>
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

export function CompareInputs({ question, typed, onType, palette, header, hints: kept, onHints, onCheck, checkAs, row, scroll = true }: { question: Asked; typed: string[]; onType: (blank: number, text: string) => void; palette: Palette; header?: React.ReactNode;
  hints?: Hints; onHints?: (hints: Hints) => void;
  onCheck?: () => void;
  checkAs?: React.ComponentProps<typeof QuizStrip>['check'];
  row?: React.ReactNode;
  scroll?: boolean;
}) {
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
    <QuizAyat>
      {inMushafOrder(ask, <Line key="shown" line={ask.shown} palette={palette}>{wordsOf(ask.shown, ask.shown.words.map((_, i) => i), palette)}</Line>,
        <Line key="asked" line={ask.asked} palette={palette}>
          {pieces.map((piece, i) => 'given' in piece
            ? wordsOf(ask.asked, piece.given, palette, String(i))
            : <Fragment key={i}><RowItem><BlankBoxes blank={blanks[piece.blank]} index={piece.blank} write={write} palette={palette} hint={shown[piece.blank]} name={`الفراغ ${num(piece.blank + 1)}`} /></RowItem>
              {blanks[piece.blank].rest.length > 0 && <AyahWords look={{ color: palette.muted }}>{blanks[piece.blank].rest.join(' ')}</AyahWords>}</Fragment>)}
        </Line>)}
    </QuizAyat>
  );
  const strip = !typing && onCheck && <QuizStrip hint={{ label: 'تلميح: حرف آخر من كل فراغ', onPress: hint }} onCheck={onCheck} empty={!typed.some(text => text.trim() !== '')} check={checkAs} />;
  if (row !== undefined) return (
    <View style={{ flex: 1 }}>
      {write.field}
      <QuestionScroll>
        <CardWithRow uncapped="task" palette={palette} pad={0} clip row={row}>{header}{lines}{strip}</CardWithRow>
      </QuestionScroll>
    </View>
  );
  if (!scroll) return <View>{write.field}{header}{lines}{strip}</View>;
  return (
    <View style={{ flex: 1 }}>
      {write.field}
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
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

export function CompareFeedback({ question, typed, palette, header, hints, scroll = true }: { question: Asked; typed: string[]; palette: Palette; header?: React.ReactNode; hints?: Hints;
  scroll?: boolean;
}) {
  const hosted = useCardRow();
  const onScroll = useContext(QuestionMoved);
  const linked = useLinked();
  const ask = question.compare;
  const rows = useMemo(() => compareCorrections(ask, typed), [ask, typed]);
  const pieces = useMemo(() => comparePieces(ask), [ask]);
  const [shown, asked] = [ask.shown.key, ask.asked.key].map(key => key.split(':').map(Number));
  const open = () => openCompare({ lead: asked[0], other: shown[0], ayat: [asked[1], shown[1]] });
  const Page = scroll ? ScrollView : View;
  return (
    <Page {...(scroll ? { onScroll, scrollEventThrottle: 16, contentContainerStyle: { flexGrow: 1 } } : null)} style={scroll ? { flex: 1 } : undefined}>
        {header}
        <QuizAyat>
          {inMushafOrder(ask, <Line key="shown" line={ask.shown} palette={palette}>{wordsOf(ask.shown, ask.shown.words.map((_, i) => i), palette)}</Line>,
          <Line key="asked" line={ask.asked} palette={palette}
            after={scroll && <View style={{ marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderColor: palette.rule }}>
              <QuizResult rows={rows} hints={hints} palette={palette} />
            </View>}>
            {pieces.map((piece, i) => {
              if ('given' in piece) return wordsOf(ask.asked, piece.given, palette, String(i));
              const row = rows[piece.blank];
              const words = blankWords(ask, piece.blank);
              const cut = neededCut(words, row.needed);
              return [<RowItem key={`b${i}`}><BlankBadge row={row} palette={palette} /></RowItem>, ...words.map((word, at) => (
                <AyahWords key={`${i}:${at}`} look={at < cut ? { textDecorationLine: 'underline', textDecorationColor: palette.ink } : undefined}>{word}</AyahWords>
              ))];
            })}
          </Line>)}
        </QuizAyat>
        <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}><QuizSources sources={question.sources} palette={palette} /></View>
        {linked && !hosted && <Buttons>
          <OpenButton label="افتح في مقارنة السور" onPress={open} />
        </Buttons>}
    </Page>
  );
}
