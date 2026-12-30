import { Fragment, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { useFitHeight } from '@/lib/useFit';
import { Bookmark, BookSearch, Send, UnfoldHorizontal, type LucideProps } from 'lucide-react-native';
import { isBookmarked, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { branchesHref, keysBetween, shownAyat, type Branch, type Variant } from '@shared/quran/branches';
import { byMushaf } from '@shared/quran/growth';
import { num } from '@shared/quran/arabicNumber';
import { branchNodes, givenAnswer, leadingSigns } from '@shared/quiz/branchAnswers';
import { correctionOf, gradedTree, slotOf, untouched } from '@shared/quiz/feedback';
import { askedInMushafOrder, emptyBranchAnswers, isAsked, mushafAyat, type ScoredQuestion } from '@shared/quiz/score';
import { addHint, hintsOf, type Hints } from '@shared/quiz/hints';
import QuizAyah, { QuizAyat } from './quran/text/QuizAyah';
import MatrixCard, { MatrixShare } from './MatrixCard';
import { shareCard } from '@/lib/shareImage';
import { ayahOf, matrixOf, type Presentation } from '@/lib/branches';
import type { Size } from '@/lib/camera';
import { around as aroundSetting } from '@/lib/settings';
import { useKeyboardShown } from '@/lib/keyboard';
import { type Palette } from '@/lib/theme';
import AyahFlow, { AyahWords, RowItem } from './quran/text/AyahFlow';
import { goTo } from '@/lib/ways';
import { CardWithRow, UnderCard, useCardRow } from '@/ui/Card';
import { OpenCards } from '@/ui/cardContext';
import OpenButton from '@/ui/OpenButton';
import { BlankBoxes } from './quran/text/WriteBoxes';
import { useWriteBlanks, type WriteBlanks } from './recite/useRecite';
import { writeBlank, type WriteBlank } from '@shared/quiz/writeBlanks';
import QuizResult, { BlankBadge, BlankMark } from './QuizResult';
import QuizSources from './QuizSources';
import type { QuizSource } from '@shared/quiz/sources';
import QuizStrip from './QuizStrip';
import QuestionScroll, { QuestionMoved } from '@/ui/QuestionScroll';
import IconButton from '@/ui/IconButton';

export type TreeQuestion = ScoredQuestion & { tree: Branch; prefixes?: Variant[]; sources?: QuizSource[] };


function signsBefore(node: Branch, palette: Palette) {
  const signs = leadingSigns(node.words);
  return signs.length ? <AyahWords key="signs" look={{ color: palette.muted }}>{signs.join(' ')}</AyahWords> : null;
}

export function treeBlanks(question: TreeQuestion): WriteBlank[] {
  const nodes = branchNodes(question.tree);
  return askedInMushafOrder(question).map(index => writeBlank(index, nodes[index].words, nodes[index].children.length > 0));
}

type MatrixRow = { leaf: Branch; path: number[]; words: string[]; before: string[]; ayahKeys: string[] };

function rowsOf(tree: Branch, prefixes: Variant[]): MatrixRow[] {
  const rows: MatrixRow[] = [];
  let next = 0;
  const walk = (node: Branch, path: number[], words: string[]) => node.children.forEach(child => {
    const index = next++;
    const here = [...path, index];
    if (!child.children.length) {
      const byBefore = new Map<string, { before: string[]; ayahKeys: string[] }>();
      for (const key of mushafAyat(child)) {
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
  return rows.sort((a, b) => byMushaf(a.ayahKeys[0], b.ayahKeys[0]));
}

export function MatrixInputs({ question, values, hints, write, palette }: { question: TreeQuestion; values: string[]; hints: string[]; write?: WriteBlanks; palette: Palette }) {
  const rows = useMemo(() => rowsOf(question.tree, question.prefixes ?? []), [question.tree, question.prefixes]);
  const nodes = useMemo(() => branchNodes(question.tree), [question.tree]);
  const blanks = useMemo(() => treeBlanks(question), [question]);
  return (
    <QuizAyat>
      {rows.map(({ leaf, path, words, before, ayahKeys }) => {
        const spans = shownAyat(leaf, words);
        return (
          <QuizAyah key={`${path.join('-')}:${ayahKeys[0]}`} keys={ayahKeys.flatMap(key => keysBetween(spans[key][0], spans[key][spans[key].length - 1]))} palette={palette}>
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
                    {blanks[at].rest.length > 0 && <AyahWords key="rest" look={{ color: palette.muted }}>{blanks[at].rest.join(' ')}</AyahWords>}
                  </Fragment>;
              })}
            </AyahFlow>
          </QuizAyah>
        );
      })}
    </QuizAyat>
  );
}

export function QuizInputs({ question, typed, onType, palette, header, hints: kept, onHints, onCheck, checkAs, row, scroll = true }: { question: TreeQuestion; typed: string[]; onType: (node: number, text: string) => void; palette: Palette; header?: React.ReactNode;
  hints?: Hints; onHints?: (hints: Hints) => void;
  onCheck?: () => void;
  checkAs?: React.ComponentProps<typeof QuizStrip>['check'];
  row?: React.ReactNode;
  scroll?: boolean;
}) {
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
      <QuestionScroll>
        <CardWithRow uncapped="task" palette={palette} pad={0} clip row={row}>{header}<MatrixInputs question={question} values={values} hints={shown} write={write} palette={palette} />{strip}</CardWithRow>
      </QuestionScroll>
    </View>
  );
  if (!scroll) return <View>{write.field}{header}<MatrixInputs question={question} values={values} hints={shown} write={write} palette={palette} />{strip}</View>;
  return (
    <View style={{ flex: 1 }}>
      {write.field}
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">{header}<MatrixInputs question={question} values={values} hints={shown} write={write} palette={palette} />
        {!typing && !onCheck && <UnderCard><View style={{ direction: 'rtl', flexDirection: 'row', justifyContent: 'flex-start', paddingHorizontal: 8 }}>
          <Bar name="تلميح" label="تلميح: حرف آخر من كل طرف فارغ" onPress={hint} Icon={BookSearch} palette={palette} />
        </View></UnderCard>}
      </ScrollView>
      {strip}
    </View>
  );
}

function Bar({ name, label, onPress, Icon, on, fill }: { name: string; label: string; onPress: () => void; Icon: (props: LucideProps) => React.ReactNode; palette: Palette; on?: boolean; fill?: boolean }) {
  return <IconButton Icon={Icon} name={name} label={label} onPress={onPress} tone="ink" on={on ?? fill} fill={fill} />;
}

function TreeSave({ phrase, text }: { phrase: string; text: string }) {
  const saved = useSyncExternalStore(subscribeBookmarks, () => isBookmarked(phrase));
  return <IconButton Icon={Bookmark} name={saved ? 'محفوظة' : 'احفظ'} label={saved ? 'إزالة من المحفوظات' : 'حفظ الشجرة'} onPress={() => toggleBookmark({ id: phrase, text, href: branchesHref(phrase) })} tone="ink" on={saved} fill />;
}

const NO_SHEET = () => {};
const ANSWER_HEIGHT = 380;

export function QuizFeedback({ question, typed, palette, names: _names, header, hints, scroll = true }: { question: TreeQuestion; typed: string[]; palette: Palette; names: Record<number, string>; header?: React.ReactNode;
  hints?: Hints;
  scroll?: boolean;
}) {
  const snapshot = JSON.stringify({ question, typed });
  const { rows, presentation, drawn } = useMemo(() => {
    const given = JSON.parse(snapshot) as { question: TreeQuestion; typed: string[] };
    const rows = gradedTree(given.question, given.typed);
    const presentation: Presentation = { tree: given.question.tree, prefixes: given.question.prefixes ?? [], offsets: {}, ayat: mushafAyat(given.question.tree).flatMap(key => ayahOf(key) ?? []) };
    const drawn = matrixOf(presentation, false).rows.map(row => row.ayah?.ayat.map(ayah => ayah.key) ?? []);
    return { rows, presentation, drawn };
  }, [snapshot]);
  const [around, setAround] = useState(aroundSetting.get);
  const [size, setSize] = useState<Size | null>(null);
  const [natural, onFit] = useFitHeight(ANSWER_HEIGHT, Infinity);
  const empty = untouched(rows);
  const hosted = useCardRow();
  const open = useContext(OpenCards);
  const onScroll = useContext(QuestionMoved);
  const text = question.tree.words.join(' ');
  const share = () => shareCard({ content: width => <MatrixShare presentation={presentation} palette={palette} width={width} /> });
  const foot = (
    <View style={{ direction: 'rtl' }}>
      {scroll && empty && <View style={{ paddingHorizontal: 12, paddingTop: 8 }}><QuizResult rows={rows} palette={palette} /></View>}
      {!!question.sources?.length && <View style={{ paddingHorizontal: 12, paddingTop: 8 }}><QuizSources sources={question.sources} palette={palette} /></View>}
      <UnderCard><View style={{ direction: 'rtl', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 2 }}>
        {!hosted && question.phrase && <OpenButton label="افتح في متشابهات القرآن" onPress={() => goTo({ pathname: '/branches', params: { tree: question.phrase! } })} />}
        {question.phrase && <TreeSave phrase={question.phrase} text={text} />}
        <Bar name="ما حولها" label="الآيات المحيطة" onPress={() => setAround(!around)} Icon={UnfoldHorizontal} palette={palette} on={around} />
        {!hosted && <Bar name="شارك" label="شارك" onPress={share} Icon={Send} palette={palette} />}
      </View></UnderCard>
    </View>
  );
  return (
    <View style={scroll ? { flex: 1 } : { height: natural }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      {size && <MatrixCard presentation={presentation} palette={palette} view={size} around={around} onTap={NO_SHEET} onMove={() => {}} onFit={scroll ? undefined : onFit} scrolls={scroll} onScroll={onScroll} frameless={open} inPager
        head={header ? <View style={{ direction: 'rtl' }}>{header}</View> : undefined} footer={foot}
        note={scroll && !empty ? key => {
          const row = correctionOf(rows, key, drawn);
          return row ? <View style={{ marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderColor: palette.rule }}><BlankMark row={row} palette={palette} hinted={!!hints?.[row.index]} /></View> : null;
        } : undefined}
        badge={key => { const row = slotOf(rows, key); return row ? <BlankBadge row={row} palette={palette} /> : null; }} />}
    </View>
  );
}
