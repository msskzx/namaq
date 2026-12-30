import { useContext, useState } from 'react';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { FlyingName, NasabGap, useNasabClock } from './NasabGap';
import { useSweptOnce } from '@/lib/hooks/useSweptOnce';
import { useFillIn, useMarkIn, useShake } from '@/ui/motion';
import { useAnswerFeel } from '@/lib/hooks/useAnswerFeel';
import { questionPoints } from '@shared/quiz/score';
import Fold, { FOLD_OVER } from '@/ui/Fold';
import Card, { CardWithRow, UnderCard, useCardRow } from '@/ui/Card';
import { Pressable, ScrollView, StyleSheet, View, type TextStyle } from 'react-native';
import { Check, Eye, Square, SquareCheck, X } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { CheckButton, CheckHalf } from './QuizStrip';
import CardStrip from '@/ui/CardStrip';
import QuestionScroll, { QuestionMoved } from '@/ui/QuestionScroll';
import { alikeDiff, FORGOT, isRightChoice, orders, PICKS, picksOf, recited, RECITED, ticks, type ChoiceQuestion } from '@shared/quiz/choiceKinds';
import OrderTray from '@/ui/OrderTray';
import { SurahSheet } from './OrderSurah';
import QuizDrawing, { MeetingTree } from './QuizDrawings';
import QuizPage from './QuizPage';
import QuranWords from './quran/text/QuranWords';
import Preserved from '@/ui/Preserved';
import { bandTone } from '@/lib/marks';
import TermChips from './TermSheet';
import QuizSources from './QuizSources';
import { booksOnly } from '@shared/quiz/sources';
import { inMushaf, lookable, LookButton, LookCost, PersonSheet, PlaceButton } from './QuizLook';
import { CALIPHS, TARAJIM_GROUP } from '@shared/quiz/groups';
import type { WriteAsk } from '@shared/quiz/score';
import type { BookPiece } from '@shared/bookText';
import type { PenRule } from '@shared/quran/writeAyah';
import { num } from '@shared/quran/arabicNumber';
import { CARD, PAGE_GUTTER, type Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import { FEATURE_ICON } from '@/components/featureIcons';
import AtlasQuizMap from './battles/AtlasQuizMap';
import { QiraatWord } from './QiraatPlace';
import { qiraatOf } from '@shared/quran/qiraatData';

const AYAH_NUMBER = /^[٠-٩]+$/;
const PASSAGE = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 31, textAlign: 'right' as const });

function QuizWays({ ways, named, palette }: { ways: NonNullable<ChoiceQuestion['ways']>; named: boolean; palette: Palette }) {
  const word = ways.key !== undefined && ways.at !== undefined ? qiraatOf(ways.key)[ways.at] : { at: [0, 0] as [number, number], readings: ways.texts.map(text => ({ text, rawis: [] })) };
  return (
    <View style={{ marginTop: 8, paddingTop: 4, borderTopWidth: 1, borderTopColor: palette.rule }}>
      <QiraatWord word={word} asked={ways.asked} unnamed={!named || !word.readings.some(way => way.rawis.length)} palette={palette} bare inset={0} />
    </View>
  );
}

export const choiceSaid = (label: string, { right, wrong }: { right: boolean; wrong: boolean }) => (right ? `${label}، صحيح` : wrong ? `${label}، خطأ` : label);

const QURAN_QUOTE = /(﴿[^﴾]*﴾)/;

function OwnWords({ text, quran, style }: { text: string; quran: string; style: TextStyle }) {
  return <Text style={style}>{text.split(QURAN_QUOTE).map((run, i) => (i % 2 ? <QuranWords key={i} style={{ color: quran }}>{run}</QuranWords> : run))}</Text>;
}

function PromptWords({ words, quran, lines, style }: { words: readonly BookPiece[]; quran: string; lines?: number; style: TextStyle }) {
  return (
    <Text numberOfLines={lines} style={style}>
      {words.map((piece, i) => ('words' in piece ? <Preserved inline key={i} passage={piece.words} quran={quran} selectable={false} style={style} /> : piece.mark))}
    </Text>
  );
}

export function QuizPrompt({ question, palette, calm = false }: { question: { promptArabic: string; promptWords?: readonly BookPiece[] }; palette: Palette; calm?: boolean }) {
  const { promptArabic: text, promptWords: words } = question;
  const cut = text.lastIndexOf('\n');
  const about = cut > 0 ? text.slice(0, cut) : '';
  const ask = cut > 0 ? text.slice(cut + 1) : text;
  const style = { color: calm ? palette.muted : palette.ink, fontSize: 16, lineHeight: 32, textAlign: 'right' as const };
  const aboutStyle = { ...style, fontSize: 18, lineHeight: 34 };
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: calm ? 6 : 0, gap: 6 }}>
      {about ? <Fold long={about.length > FOLD_OVER} palette={palette}>{lines => (words ? <PromptWords words={words} quran={palette.quote} lines={lines} style={aboutStyle} />
        : <Text numberOfLines={lines} style={aboutStyle}>{about}</Text>)}</Fold> : null}
      {words && !about ? <PromptWords words={words} quran={palette.quote} style={style} /> : <OwnWords text={ask} quran={palette.quote} style={style} />}
    </View>
  );
}

const TWO_COLUMNS = 800;
const MUSHAF_SIDE = 33;
const PAIR_GAP = 8;
const PAIR_FONT = 17;
const PAIR_PAD = 12;
const PAIR_EDGE = 1.5;
const PAIR_ICON_GAP = 6;
const MARK_SIZE = 20;
const CHOICE_RADIUS = 10;
const CHOICE_INSET = 12;
const PAIR_ROOM = 2 * PAIR_PAD + 2 * PAIR_EDGE + PAIR_ICON_GAP + MARK_SIZE;

function Side({ inRow, children }: { inRow: boolean; children: React.ReactNode }) {
  return inRow ? <>{children}</> : <View style={{ paddingHorizontal: 16 }}>{children}</View>;
}

function ayahWords(words: string[], palette: Palette, marked?: number[]) {
  return words.map((word, at) => <AyahWords key={at} lit={!!marked?.includes(at)} look={AYAH_NUMBER.test(word) ? { color: palette.muted } : undefined}>{`${word}${at < words.length - 1 ? ' ' : ''}`}</AyahWords>);
}

type ChoiceProps = React.ComponentProps<typeof ChoiceBody>;

export default function QuizChoice(props: ChoiceProps) {
  if (props.scroll === false || orders(props.question)) return <ChoiceBody {...props} />;
  return (
    <QuestionScroll>
      <CardWithRow uncapped="task" palette={props.palette} pad={0} clip><ChoiceBody {...props} scroll={false} /></CardWithRow>
    </QuestionScroll>
  );
}

function AskedAyah({ id, marked, ...flow }: { id: string; marked: number } & Omit<React.ComponentProps<typeof AyahFlow>, 'sweep'>) {
  const { box, sweep } = useSweptOnce(id, marked);
  return <Animated.View ref={box} collapsable={false}><AyahFlow {...flow} sweep={marked ? sweep : undefined} /></Animated.View>;
}

function Shaken({ wrong, children }: { wrong: boolean; children: React.ReactNode }) {
  return <Animated.View style={useShake(wrong)}>{children}</Animated.View>;
}

function FillIn({ filled, palette }: { filled: boolean; palette: Palette }) {
  const spread = useFillIn(filled);
  return filled ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.rightFill }, spread]} /> : null;
}

function MarkIn({ shown, children }: { shown: boolean; children: React.ReactNode }) {
  return <Animated.View style={useMarkIn(shown)}>{children}</Animated.View>;
}

const fullMarks = (question: ChoiceQuestion, picked: string | undefined) => {
  const { earned, total } = questionPoints(question, picked);
  return total > 0 && earned === total;
};

function ChoiceBody({ question, picked, shown, onPick, onReveal, onOpen, header, palette, scroll = true, pen, onWrite, written, onLook, costs, lookTop, onTicks, opens = false }: {
  question: ChoiceQuestion; picked?: string; shown: boolean; onPick?: (value: string) => void; onReveal?: () => void;
  pen?: PenRule; onWrite?: (answer: string[], done: boolean) => void; written?: string[] | null;
  onOpen?: (key: string) => void;
  header?: React.ReactNode; palette: Palette;
  onLook?: () => void; costs?: boolean;
  onTicks?: (answer: string) => void;
  lookTop?: React.ReactNode;
  scroll?: boolean;
  opens?: boolean;
}) {
  const Box = scroll ? ScrollView : View;
  const answered = picked !== undefined;
  const inRow = useCardRow();
  const [pageShown, setPageShown] = useState<string | null>(null);
  const onPage = !!question.ayahKey && !!question.page;
  const framed = !useContext(QuestionMoved);
  const write = (question as ChoiceQuestion & { write?: WriteAsk }).write;
  const revealed = shown || answered || !recited(question) || pageShown === question.key;
  const several = ticks(question);
  const single = !several && !recited(question) && !orders(question);
  const [tickState, setTickState] = useState<{ key: string; values: string[] }>({ key: question.key, values: [] });
  const ticked = tickState.key === question.key ? tickState.values : [];
  const joined = (values: string[]) => question.choices.map(choice => choice.value).filter(value => values.includes(value)).join(PICKS);
  const toggle = (value: string) => {
    const values = ticked.includes(value) ? ticked.filter(each => each !== value) : [...ticked, value];
    setTickState({ key: question.key, values });
    onTicks?.(joined(values));
  };
  const select = (value: string) => {
    setTickState({ key: question.key, values: [value] });
    onTicks?.(value);
  };
  const picks = several && answered ? picksOf(picked) : [];
  const passage = answered && question.wholePassage ? question.wholePassage : question.passage;
  const pieces = answered && question.wholeWords ? question.wholeWords : question.passageWords;
  const submit = () => onPick?.(several ? joined(ticked) : ticked[0] ?? '');
  const empty = ticked.length === 0;
  const stripped = !answered && !!onPick && (several || single || lookable(question.look));
  const pairable = single && !question.quranChoices && !question.explains && !question.choiceWords;
  const mushaf = !!question.ayahKey && !!onOpen;
  const place = !opens && lookable(question.look) && !(mushaf && inMushaf(question.look));
  const [room, setRoom] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const half = (room - PAIR_GAP) / 2;
  const measured = question.choices.map(choice => widths[choice.labelArabic]);
  const chipped = pairable && room > 0 && question.choices.length % 2 === 0 && measured.every(width => width !== undefined && width + PAIR_ROOM <= half);
  const beside = !chipped && room >= TWO_COLUMNS && question.choices.length % 2 === 0;
  const choicesFirst = inRow && !header && !(passage && pieces) && !question.nasabLine && !question.drawing && !question.ayahKey && !question.quran && revealed;
  const alike = answered && !several && picked !== question.correctAnswer ? question.alike?.[picked] : undefined;
  const diff = alike && question.quran ? alikeDiff(question.quran, alike.words) : undefined;
  const name = (value: string) => question.choices.find(choice => choice.value === value)?.labelArabic ?? '';
  const [card, setCard] = useState<number | null>(null);
  const people = question.family === TARAJIM_GROUP;
  const nasab = useNasabClock(answered, question.nasabLine);
  const frame = useAnimatedRef<Animated.View>();
  const gap = useAnimatedRef<Animated.View>();
  const rightName = useAnimatedRef<Animated.View>();
  useAnswerFeel(answered, answered && fullMarks(question, picked));
  if (orders(question)) return (
    <View style={{ flex: scroll ? 1 : undefined, paddingBottom: scroll ? 0 : 12 }}>
      <OrderTray key={question.key} question={question} picked={picked} palette={palette} pinned={scroll}
        onPick={answered ? undefined : onPick} onDraft={onTicks}
        onLook={answered ? undefined : surah => { setCard(surah); onLook?.(); }} onBox={answered ? setCard : undefined}
        header={<View style={{ marginHorizontal: scroll ? -PAGE_GUTTER : 0 }}>{header}</View>} moves={people ? 'اسحب الاسم إلى مكانه' : undefined} taps={people ? 'اضغط أي اسم لترى بطاقته.' : undefined}
        footer={answered && !!question.sources?.length ? <QuizSources sources={question.sources} palette={palette} /> : undefined} />
      {people ? <PersonSheet slug={card === null ? undefined : CALIPHS[card - 1]} onClose={() => setCard(null)} palette={palette} top={lookTop} />
        : <SurahSheet surah={card} onClose={() => setCard(null)} palette={palette} top={lookTop} hint={!answered} index={question.order?.map(Number)} />}
    </View>
  );
  return (
    <Box {...(scroll ? { contentContainerStyle: { flexGrow: 1, paddingBottom: 24, gap: 12 } } : { style: { gap: 12 } })}>
      {header}
      {passage && pieces && (
        <View style={{ paddingHorizontal: 16 }}>
          <Fold long={passage.length > FOLD_OVER} palette={palette}>
            {lines => <PromptWords words={pieces} quran={palette.quote} lines={lines} style={PASSAGE(palette)} />}
          </Fold>
        </View>
      )}
      {question.drawing && <QuizDrawing drawing={question.drawing} answer={answered ? question.correctAnswer : undefined} picked={answered ? picked : ticked[0]} palette={palette} />}
      {question.nasabLine && <NasabGap line={question.nasabLine} choices={question.choices.map(choice => choice.labelArabic)} answer={question.correctAnswer} answered={answered} spot={gap} clock={nasab} palette={palette} />}
      {question.ayahKey && question.page ? (
        <View style={{ marginHorizontal: framed ? 16 : MUSHAF_SIDE }}>
          <QuizPage key={question.key} ayah={question.ayahKey} ask={question.page} palette={palette}
            shown={write ? written !== undefined : shown || answered || pageShown === question.key}
            party={write ? { pen: pen ?? 'whole', asked: write.asked, words: write.words, answer: written, onWrite: onWrite ?? (() => {}) } : undefined}
            onShown={() => { setPageShown(question.key); onReveal?.(); }}
            onWritten={!answered && onPick ? graded => onPick(graded.wrong.length ? FORGOT : RECITED) : undefined} />
        </View>
      ) : question.quran && (
        <Card palette={palette} pad={16} style={{ marginHorizontal: 16 }}>
          <AskedAyah key={question.key} id={question.key} marked={question.marked?.length ?? 0} color={palette.ink} menu={answered && question.ayahKey ? question.ayahKey : false}>
            {ayahWords(question.quran, palette, diff?.a ?? question.marked)}
            {question.number !== undefined && <AyahWords look={{ color: palette.muted }}>{` ${num(question.number)}`}</AyahWords>}
            {question.reveal && (revealed ? [' ', ...ayahWords(question.reveal, palette, question.reveal.map((_, at) => at))] : ' …')}
          </AskedAyah>
          {question.ways && <QuizWays ways={question.ways} named={answered && !!question.correctAnswer} palette={palette} />}
        </Card>
      )}
      {!revealed && !onPage && onReveal && <View style={{ paddingHorizontal: 16, alignItems: 'flex-start' }}><Button variant="primary" Icon={Eye} label="أظهر الآية" onPress={onReveal} /></View>}
      {question.map && (
        <AtlasQuizMap layer={question.map.layer} choices={question.choices.map(choice => choice.value)} right={answered ? question.correctAnswer : undefined}
          picked={answered ? picked : ticked[0]} onPick={answered || !onPick ? undefined : select} palette={palette} />
      )}
      {revealed && !write && !orders(question) && !question.map && (
        <View style={{ paddingHorizontal: 16, paddingTop: choicesFirst ? CHOICE_INSET : 0 }}>
        <View onLayout={event => setRoom(event.nativeEvent.layout.width)} style={chipped || beside ? { flexDirection: 'row', flexWrap: 'wrap', gap: PAIR_GAP } : { gap: 10 }}>
          {pairable && (
            <View pointerEvents="none" aria-hidden style={{ position: 'absolute', top: 0, height: 0, width: 10000, overflow: 'hidden', opacity: 0, flexDirection: 'row', alignItems: 'flex-start' }}>
              {question.choices.map(choice => (
                <Text key={choice.value} style={{ fontSize: PAIR_FONT, fontWeight: '700' }}
                  onLayout={event => { const width = event.nativeEvent.layout.width; setWidths(was => (was[choice.labelArabic] === width ? was : { ...was, [choice.labelArabic]: width })); }}>{choice.labelArabic}</Text>
              ))}
            </View>
          )}
          {question.choices.map(choice => {
            const chosen = several ? (answered ? picks : ticked).includes(choice.value) : choice.value === picked;
            const selected = !answered && (single ? ticked.includes(choice.value) : several && chosen);
            const isRight = answered && isRightChoice(question, choice.value);
            const right = isRight && (!several || chosen);
            const wrong = answered && chosen && !isRight;
            const missed = several && isRight && !chosen;
            const filled = right && chosen;
            const aside = filled ? palette.onRight : palette.muted;
            const color = filled ? palette.onRight : right ? palette.green : wrong ? palette.miss : missed ? palette.amber : palette.ink;
            const Box = chosen ? SquareCheck : Square;
            return (
              <Shaken key={choice.value} wrong={wrong}><Pressable disabled={answered || !onPick}
                onPress={() => (several ? toggle(choice.value) : single ? select(choice.value) : onPick?.(choice.value))} accessibilityRole="button" accessibilityLabel={choiceSaid(answered && question.explains?.[choice.value] ? `${choice.labelArabic} معنى ${question.explains[choice.value].quote}، ${question.explains[choice.value].where}`
                : answered && question.whereOf?.[choice.value] ? `${choice.labelArabic}، ${question.whereOf[choice.value]}` : missed ? `${choice.labelArabic} · لم تخترها` : choice.labelArabic, { right: isRight, wrong })}
                aria-checked={several ? chosen : undefined} aria-selected={several ? undefined : chosen || selected} aria-disabled={answered}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: chipped && (right || wrong) ? PAIR_ICON_GAP : 0, borderWidth: right || wrong || missed || selected ? PAIR_EDGE : 1, borderColor: filled ? palette.green : right || wrong || missed ? color : selected ? palette.markEdge : palette.rule, borderStyle: missed ? 'dashed' : 'solid',
                  ...(chipped ? { ...CARD, borderRadius: CHOICE_RADIUS, justifyContent: 'center', minHeight: 52, paddingHorizontal: PAIR_PAD, width: half } : { ...CARD, borderRadius: CHOICE_RADIUS, paddingVertical: 12, paddingHorizontal: 16, width: beside ? half : undefined }), backgroundColor: selected ? bandTone(palette, 'mark') : pressed ? palette.paperDeep : 'transparent', overflow: filled ? 'hidden' : 'visible' })}>
                <FillIn filled={filled} palette={palette} />
                <Animated.View ref={question.nasabLine && choice.value === question.correctAnswer ? rightName : undefined} collapsable={!question.nasabLine} style={{ flexShrink: 1, flexGrow: question.quranChoices ? 1 : 0, gap: 2 }}>
                  {question.quranChoices
                    ? <AyahFlow color={color} menu={false}><AyahWords>{choice.labelArabic}</AyahWords></AyahFlow>
                    : question.choiceWords?.[choice.value]
                      ? <Text style={{ color, fontSize: 19, textAlign: 'right' }}><PromptWords words={question.choiceWords[choice.value]} quran={color} style={{ color, fontSize: 19, fontWeight: right ? '700' : '400' }} />{missed ? ' · لم تخترها' : ''}</Text>
                      : <Text style={{ color, fontSize: chipped ? PAIR_FONT : 19, fontWeight: right ? '700' : '400' }}>{choice.labelArabic}{missed ? ' · لم تخترها' : ''}</Text>}
                  {answered && !chipped && question.whereOf?.[choice.value] && <Text style={{ color: aside, fontSize: 14, textAlign: 'right' }}>{question.whereOf[choice.value]}</Text>}
                  {answered && question.explains?.[choice.value] && (
                    <Text style={{ color: aside, fontSize: 14, textAlign: 'right' }}>
                      {'معنى «'}<QuranWords>{question.explains[choice.value].quote}</QuranWords>{`»، ${question.explains[choice.value].where}`}
                    </Text>
                  )}
                </Animated.View>
                {several ? <Box size={22} color={chosen ? color : palette.rule} />
                  : <MarkIn shown={right || wrong}>{right ? <Check size={MARK_SIZE} color={color} /> : wrong ? <X size={MARK_SIZE} color={color} /> : null}</MarkIn>}
              </Pressable></Shaken>
            );
          })}
        </View>
        </View>
      )}
      {answered && chipped && question.whereOf && (
        <View style={{ paddingHorizontal: 16, gap: 2 }}>
          {question.choices.filter(choice => question.whereOf![choice.value]).map(choice => (
            <Text key={choice.value} style={{ color: palette.muted, fontSize: 14, lineHeight: 22, textAlign: 'right' }}>
              <Text style={{ color: isRightChoice(question, choice.value) ? palette.green : palette.ink }}>{choice.labelArabic}</Text>{`: ${question.whereOf![choice.value]}`}
            </Text>
          ))}
        </View>
      )}
      {!answered && onPick && !inRow && (several || single || lookable(question.look)) && (
        <View style={{ paddingHorizontal: 16, gap: 4 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {lookable(question.look) && <LookButton look={question.look} onLook={onLook} palette={palette} top={lookTop} />}
            {(several || single) && <CheckButton empty={empty} onPress={submit} />}
          </View>
          {costs && lookable(question.look) && <LookCost palette={palette} />}
        </View>
      )}
      {answered && question.terms && <TermChips names={question.choices.map(choice => question.terms![choice.value]).filter(Boolean)} palette={palette} />}
      {alike && diff && (
        <View style={{ marginHorizontal: 16, borderTopWidth: 1, borderStyle: 'dashed', borderColor: palette.rule, paddingTop: 10, gap: 4 }}>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`آية ${name(picked!)} التي تشبهها، ${num(Number(alike.key.split(':')[1]))}`}</Text>
          <AyahFlow color={palette.ink} menu={alike.key}>
            {ayahWords(alike.words, palette, diff.b)}
          </AyahFlow>
        </View>
      )}
      {answered && question.drawing?.kind === 'meet' && <MeetingTree people={question.drawing.people} palette={palette} />}
      {answered && question.note && question.drawing?.kind !== 'meet' && (
        <View style={{ marginHorizontal: 16, gap: 2 }}>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{question.note.label}</Text>
          <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{question.note.text}</Text>
        </View>
      )}
      {(answered || question.sourceAhead) && !!question.sources?.length && <Side inRow={inRow}><QuizSources sources={answered ? question.sources : booksOnly(question.sources)} palette={palette} /></Side>}
      {answered && (place || mushaf) && <Side inRow={inRow}>
        {inRow ? <>{place && <PlaceButton look={question.look} palette={palette} />}{mushaf && <UnderCard><IconButton Icon={FEATURE_ICON.mushaf} name="المصحف" label="في المصحف" onPress={() => onOpen!(question.ayahKey!)} /></UnderCard>}</> : <Row>
          {place && <PlaceButton look={question.look} palette={palette} />}
          {mushaf && <Button Icon={FEATURE_ICON.mushaf} label="في المصحف" onPress={() => onOpen!(question.ayahKey!)} />}
        </Row>}
      </Side>}
      {inRow && stripped && costs && lookable(question.look) && <Side inRow={false}><LookCost palette={palette} /></Side>}
      {inRow && (stripped
        ? <CardStrip label="أدوات السؤال">
          {lookable(question.look) && <LookButton half look={question.look} onLook={onLook} palette={palette} top={lookTop} />}
          {(several || single) && <CheckHalf empty={empty} onPress={submit} />}
        </CardStrip>
        : !question.map && <View />)}
      {question.nasabLine && <Animated.View ref={frame} collapsable={false} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width: 1, height: 1 }} />}
      {question.nasabLine && answered && <FlyingName name={question.correctAnswer} from={rightName} to={gap} frame={frame} clock={nasab} palette={palette} />}
    </Box>
  );
}
