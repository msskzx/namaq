import { Fragment, useMemo, useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { useFitReport, type OnFit } from '@/lib/useFit';
import { Text } from '@/ui/Text';
import { Bookmark, BookSearch, Send, UnfoldHorizontal, type LucideProps } from 'lucide-react-native';
import { readBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { ayatLabel, branchesHref, keys, shownAyat, type Branch, type Variant } from '@shared/quran/branches';
import { num } from '@shared/quran/arabicNumber';
import { branchNodes, givenAnswer, leadingSigns } from '@shared/quiz/branchAnswers';
import { correctionOf, gradedTree, slotOf, verdict, type Correction } from '@shared/quiz/feedback';
import { emptyBranchAnswers, isAsked, type ScoredQuestion } from '@shared/quiz/score';
import { addHint, hintsOf, type Hints } from '@shared/quiz/hints';
import MatrixCard, { MatrixShare } from './MatrixCard';
import { shareCard } from '@/lib/shareImage';
import type { BranchPiece } from '@shared/quran/branchInventory';
import { ayahOf, isSaved, matrixOf, toggleSaved, type Presentation } from '@/lib/branches';
import { EMPTY_LIST, listShowing } from '@/lib/branchList';
import type { Size } from '@/lib/camera';
import { around as aroundSetting } from '@/lib/settings';
import { useKeyboardShown } from '@/lib/keyboard';
import { type Palette } from '@/lib/theme';
import AyahFlow, { AyahWords, RowItem } from './quran/text/AyahFlow';
import { goTo } from '@/lib/ways';
import Card, { CardWithRow, UnderCard, useCardRow, useInsideCard } from '@/ui/Card';
import OpenButton from '@/ui/OpenButton';
import { BlankBoxes } from './quran/text/WriteBoxes';
import { useWriteBlanks, type WriteBlanks } from './recite/useRecite';
import { writeBlank, type WriteBlank } from '@shared/quiz/writeBlanks';
import QuizSources from './QuizSources';
import type { QuizSource } from '@shared/quiz/sources';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';
import QuizStrip, { QUESTION_PAGE } from './QuizStrip';
import IconButton from '@/ui/IconButton';

export type TreeQuestion = ScoredQuestion & { tree: Branch; prefixes?: Variant[]; sources?: QuizSource[] };


function signsBefore(node: Branch, palette: Palette) {
  const signs = leadingSigns(node.words);
  return signs.length ? <AyahWords key="signs" look={{ color: palette.muted }}>{signs.join(' ')}</AyahWords> : null;
}

export function treeBlanks(question: TreeQuestion): WriteBlank[] {
  const nodes = branchNodes(question.tree);
  return nodes.flatMap((node, index) => isAsked(question, index) ? [writeBlank(index, node.words, node.children.length > 0)] : []);
}

const QUESTION_ABOVE = { style: { borderTopWidth: 0 }, testID: 'under-question' };

type MatrixRow = { leaf: Branch; path: number[]; words: string[]; before: string[]; ayahKeys: string[] };

function rowsOf(tree: Branch, prefixes: Variant[]): MatrixRow[] {
  const rows: MatrixRow[] = [];
  let next = 0;
  const walk = (node: Branch, path: number[], words: string[]) => node.children.forEach(child => {
    const index = next++;
    const here = [...path, index];
    if (!child.children.length) {
      const byBefore = new Map<string, { before: string[]; ayahKeys: string[] }>();
      for (const key of child.ayat.length ? child.ayat : keys(child)) {
        const prefix = prefixes.find(item => item.keys.includes(key));
        const before = prefix?.words ?? (prefix?.word ? prefix.word.split(' ') : []);
        const id = before.join(' ');
        byBefore.set(id, { before, ayahKeys: [...byBefore.get(id)?.ayahKeys ?? [], key] });
      }
      for (const { before, ayahKeys } of byBefore.values()) rows.push({ leaf: child, path: here, words, before, ayahKeys });
    }
    walk(child, here, [...words, ...child.words]);
  });
  walk(tree, [], tree.words);
  return rows;
}

export function MatrixInputs({ question, values, hints, write, palette, names }: { question: TreeQuestion; values: string[]; hints: string[]; write?: WriteBlanks; palette: Palette; names: Record<number, string> }) {
  const rows = useMemo(() => rowsOf(question.tree, question.prefixes ?? []), [question.tree, question.prefixes]);
  const nodes = useMemo(() => branchNodes(question.tree), [question.tree]);
  const blanks = useMemo(() => treeBlanks(question), [question]);
  const inside = useInsideCard();
  return (
    <View style={{ gap: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
      {rows.map(({ leaf, path, words, before, ayahKeys }, row) => {
        const spans = shownAyat(leaf, words);
        const label = ayahKeys.map(key => ayatLabel(spans[key], names)).join(' · ');
        return (
          <Card key={`${path.join('-')}:${ayahKeys[0]}`} palette={palette} pad={10} gap={2} {...(inside && row === 0 ? QUESTION_ABOVE : null)}>
            {label ? <Text style={{ color: palette.muted, fontSize: 13 }}>{label}</Text> : null}
            <AyahFlow row color={palette.ink} menu={false}>
              {before.length > 0 && <AyahWords>{before.join(' ')}</AyahWords>}
              <AyahWords look={{ color: palette.ink, fontWeight: '700' }}>{givenAnswer(question.tree)}</AyahWords>
              {path.map(index => {
                const at = blanks.findIndex(blank => blank.id === index);
                return at < 0
                  ? <AyahWords key={index}>{values[index]}</AyahWords>
                  : <Fragment key={index}>
                    {signsBefore(nodes[index], palette)}
                    <RowItem key="blank"><BlankBoxes blank={blanks[at]} index={at} write={write} palette={palette} hint={hints[index]} name={`الطرف ${num(at + 1)}`} /></RowItem>
                  </Fragment>;
              })}
            </AyahFlow>
          </Card>
        );
      })}
    </View>
  );
}

export function QuizInputs({ question, typed, onType, palette, names, header, hints: kept, onHints, onFit, onCheck, checkAs, row }: { question: TreeQuestion; typed: string[]; onType: (node: number, text: string) => void; palette: Palette; names: Record<number, string>; header?: React.ReactNode;
  hints?: Hints; onHints?: (hints: Hints) => void;
  onCheck?: () => void;
  checkAs?: React.ComponentProps<typeof QuizStrip>['check'];
  row?: React.ReactNode;
  onFit?: OnFit;
}) {
  const fit = useFitReport(onFit);
  const values = emptyBranchAnswers(question).map((given, index) => isAsked(question, index) ? typed[index] ?? '' : given);
  const [own, setOwn] = useState<Hints>({});
  const hints = kept ?? own;
  const shown = useMemo(() => hintsOf(question, hints), [question, hints]);
  const hint = () => (onHints ?? setOwn)(addHint(question, values, hints));
  const blanks = useMemo(() => treeBlanks(question), [question]);
  const write = useWriteBlanks({ id: JSON.stringify(question.asked) + givenAnswer(question.tree), blanks, texts: values, onType });
  const typing = useKeyboardShown();
  const strip = !typing && onCheck && <QuizStrip hint={{ label: 'تلميح: حرف آخر من كل طرف فارغ', onPress: hint }} onCheck={onCheck} empty={!values.some((text, index) => isAsked(question, index) && text.trim() !== '')} check={checkAs} />;
  if (row !== undefined) return (
    <View style={{ flex: 1 }}>
      {write.field}
      <ScrollView {...fit} style={{ flex: 1 }} contentContainerStyle={QUESTION_PAGE} keyboardShouldPersistTaps="handled">
        <CardWithRow uncapped="task" palette={palette} pad={0} clip row={row}>{header}<MatrixInputs question={question} values={values} hints={shown} write={write} palette={palette} names={names} />{strip}</CardWithRow>
      </ScrollView>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      {write.field}
      <ScrollView {...fit} style={{ flex: 1 }} keyboardShouldPersistTaps="handled">{header}<MatrixInputs question={question} values={values} hints={shown} write={write} palette={palette} names={names} />
        {!typing && !onCheck && <UnderCard><View style={{ direction: 'rtl', flexDirection: 'row', justifyContent: 'flex-start', paddingHorizontal: 8 }}>
          <Bar name="تلميح" label="تلميح: حرف آخر من كل طرف فارغ" onPress={hint} Icon={BookSearch} palette={palette} />
        </View></UnderCard>}
      </ScrollView>
      {strip}
    </View>
  );
}

function Badge({ row, palette }: { row: Correction; palette: Palette }) {
  return (
    <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: row.correct ? palette.green : palette.miss }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: row.correct ? palette.green : palette.miss }}>{num(row.number)}</Text>
    </View>
  );
}

function Typed({ row, palette }: { row: Correction; palette: Palette }) {
  const typed = row.typed ? row.typed.split(/\s+/) : [];
  return (
    <Text style={{ fontSize: 15, color: palette.muted, textAlign: 'right' }}>
      {'كتبتَ: '}
      {typed.length === 0 ? 'لا شيء' : <Text style={{ fontSize: 17 }}>{typed.map((word, i) => (
        <Text key={i} style={row.marks[i] ? { color: palette.green } : { color: palette.miss, textDecorationLine: 'line-through' }}>{i > 0 ? ' ' : ''}{word}</Text>
      ))}</Text>}
    </Text>
  );
}

function MatrixMark({ row, palette, hinted }: { row: Correction; palette: Palette; hinted?: boolean }) {
  return (
    <View style={{ direction: 'rtl', gap: 2, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderColor: palette.rule }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Badge row={row} palette={palette} />
        <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>{verdict(row, true)}</Text>
        {hinted && <BookSearch size={15} color={palette.muted} accessibilityLabel="بتلميح" />}
      </View>
      {!row.correct && <Typed row={row} palette={palette} />}
    </View>
  );
}

function Bar({ name, label, onPress, Icon, on, fill }: { name: string; label: string; onPress: () => void; Icon: (props: LucideProps) => React.ReactNode; palette: Palette; on?: boolean; fill?: boolean }) {
  return <IconButton Icon={Icon} name={name} label={label} onPress={onPress} tone="ink" on={on ?? fill} fill={fill} />;
}

function useTreePiece(phrase: string | undefined) {
  const [piece, setPiece] = useState<BranchPiece | undefined>(undefined);
  const find = useLater();
  useOnChange([phrase], () => {
    setPiece(undefined);
    if (phrase) find.after(0, () => setPiece(listShowing(EMPTY_LIST, phrase)?.piece));
  });
  return piece;
}

function TreeSave({ phrase, piece, text }: { phrase: string; piece: BranchPiece | undefined; text: string }) {
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const saved = piece ? isSaved(piece, bookmarks) : bookmarks.some(bookmark => bookmark.id === phrase);
  const save = () => piece ? toggleSaved(piece) : toggleBookmark({ id: phrase, text, href: branchesHref(phrase) });
  return <IconButton Icon={Bookmark} name={saved ? 'محفوظة' : 'احفظ'} label={saved ? 'إزالة من المحفوظات' : 'حفظ الشجرة'} onPress={save} tone="ink" on={saved} fill={saved} />;
}

const NO_SHEET = () => {};

export function QuizFeedback({ question, typed, palette, names: _names, header, hints, onFit }: { question: TreeQuestion; typed: string[]; palette: Palette; names: Record<number, string>; header?: React.ReactNode;
  hints?: Hints;
  onFit?: OnFit;
}) {
  const snapshot = JSON.stringify({ question, typed });
  const { rows, presentation, drawn } = useMemo(() => {
    const given = JSON.parse(snapshot) as { question: TreeQuestion; typed: string[] };
    const rows = gradedTree(given.question, given.typed);
    const presentation: Presentation = { tree: given.question.tree, prefixes: given.question.prefixes ?? [], offsets: {}, ayat: keys(given.question.tree).flatMap(key => ayahOf(key) ?? []) };
    const drawn = matrixOf(presentation, false).rows.map(row => row.ayah?.ayat.map(ayah => ayah.key) ?? []);
    return { rows, presentation, drawn };
  }, [snapshot]);
  const [around, setAround] = useState(aroundSetting.get);
  const [size, setSize] = useState<Size | null>(null);
  const hosted = useCardRow();
  const piece = useTreePiece(question.phrase);
  const text = question.tree.words.join(' ');
  const share = () => shareCard({ content: width => <MatrixShare presentation={presentation} palette={palette} width={width} /> });
  const foot = (
    <View style={{ direction: 'rtl' }}>
      {!!question.sources?.length && <View style={{ paddingHorizontal: 12, paddingTop: 8 }}><QuizSources sources={question.sources} palette={palette} /></View>}
      <UnderCard><View style={{ direction: 'rtl', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 2 }}>
        {!hosted && piece && <OpenButton label="افتح في متشابهات القرآن" onPress={() => goTo({ pathname: '/branches', params: { tree: piece.id } })} />}
        {question.phrase && <TreeSave phrase={question.phrase} piece={piece} text={text} />}
        <Bar name="ما حولها" label="الآيات المحيطة" onPress={() => setAround(!around)} Icon={UnfoldHorizontal} palette={palette} on={around} />
        {!hosted && <Bar name="شارك" label="شارك" onPress={share} Icon={Send} palette={palette} />}
      </View></UnderCard>
    </View>
  );
  return (
    <View style={{ flex: 1 }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      {size && <MatrixCard presentation={presentation} palette={palette} view={size} around={around} onTap={NO_SHEET} onMove={() => {}} onFit={onFit}
        head={header ? <View style={{ direction: 'rtl' }}>{header}</View> : undefined} footer={foot}
        note={key => { const row = correctionOf(rows, key, drawn); return row ? <MatrixMark row={row} palette={palette} hinted={!!hints?.[row.index]} /> : null; }}
        badge={key => { const row = slotOf(rows, key); return row ? <Badge row={row} palette={palette} /> : null; }} />}
    </View>
  );
}
