import { useState } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useBackButton } from '@/lib/hooks/useBackButton';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight, ChevronLeft, Clapperboard, Eraser, RotateCcw, Send } from 'lucide-react-native';
import { counted, num } from '@shared/quran/arabicNumber';
import { answerFeedback } from '@/lib/hooks/useAnswerFeel';
import { emptyBranchAnswers } from '@shared/quiz/score';
import ModalBar, { useAsk, useLeave } from '@/ui/ModalBar';
import { LinksOff } from '@/lib/linksOff';
import { PageSheet, usePageSheet } from '@/components/QuizLook';
import Button, { Row } from '@/ui/Button';
import Pager from '@/ui/Pager';
import QuestionDots from '@/components/QuestionDots';
import { QuizFeedback, QuizInputs } from '@/components/QuizTree';
import { CompareFeedback, CompareInputs } from '@/components/QuizCompare';
import { surahNames } from '@/lib/branches';
import { blanksOf, check, cleanSolo, clearAnswers, draftPick, goTo, hasAnswers, hasTyped, isCompare, isTree, missedOf, pick, questionState, resultLines, retryMissed, reveal, setHints, soloScore, startSolo, submit, typeAnswer, type QuestionState, type SoloRun } from '@/lib/quiz';
import { quizAbout } from '@/lib/quizAbout';
import QuizFace, { FacedQuestion, quizArt } from '@/components/QuizFace';
import QuizChoice from '@/components/QuizChoice';
import { markForgotten } from '@shared/ayahMarks';
import { FORGOT, orders, recited } from '@shared/quiz/choiceKinds';
import { useKeyboardShown } from '@/lib/keyboard';
import { getRun, setRun, useRun } from '@/lib/soloStore';
import { usePalette, type Palette } from '@/lib/theme';
import Empty from '@/ui/Empty';
import Card from '@/ui/Card';
import { OpenCards } from '@/ui/cardContext';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TapRow from '@/ui/TapRow';
import { FEED_QUIZ_NAMES } from '@shared/quiz/feedQuiz';
import { whyNotFilmed, type FilmRefusal } from '@shared/video/quizFilm';
import IconButton from '@/ui/IconButton';
import QuizVideo from '@/components/QuizVideo';

const blanksCount = (n: number) => counted(n, ['سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا']);


function Review({ run, at, palette, onOpen, onBack }: { run: SoloRun; at: number; palette: Palette; onOpen: (key: string) => void; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const question = run.questions[at];
  const point = soloScore(run).points[at];
  const top = (parts?: string) => <><QuizFace question={question} palette={palette} />
    {parts ? <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingHorizontal: 16 }}>{`${num(point.earned)} من ${num(point.total)} ${parts}`}</Text> : null}</>;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {isCompare(question) ? <CompareFeedback question={question} typed={run.typed[at]} palette={palette} hints={run.hints?.[at]} header={top('فراغات')} />
          : isTree(question) ? <QuizFeedback question={question} typed={run.checked[at] ? run.typed[at] : emptyBranchAnswers(question)} palette={palette} names={surahNames} hints={run.hints?.[at]} header={top('أطراف')} />
          : <QuizChoice question={question} picked={run.typed[at][0] ?? ''} shown palette={palette} onOpen={onOpen} header={top()} />}
      </View>
      <View style={{ padding: 12, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderColor: palette.rule }}>
        <Button label="العودة للنتيجة" onPress={onBack} />
      </View>
    </View>
  );
}

function Results({ run, palette, onReview }: { run: SoloRun; palette: Palette; onReview: (at: number) => void }) {
  const insets = useSafeAreaInsets();
  const lines = resultLines(run);
  const missed = missedOf(run);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 24 }}>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, fontWeight: '700', textAlign: 'right' }}>{lines.questions}</Text>
        {lines.parts.map(line => <Text key={line} style={{ color: palette.muted, fontSize: 16, textAlign: 'right' }}>{line}</Text>)}
      </View>
      <ResultCard title="للمراجعة" run={run} rows={missed} palette={palette} onOpen={onReview} />
      <Row>
        {missed.length > 0 && <Button big variant="primary" Icon={RotateCcw} label="أعد أسئلة المراجعة" onPress={() => setRun(retryMissed(run))} />}
        <Button big variant={missed.length ? 'outline' : 'primary'} Icon={missed.length ? undefined : RotateCcw} label="اختبار جديد" onPress={() => setRun(startSolo(cleanSolo(run.settings)))} />
      </Row>
      <ResultCard title="ما أصبت فيه" run={run} rows={run.questions.flatMap((_, i) => (missed.includes(i) ? [] : [i]))} palette={palette} onOpen={onReview} />
    </ScrollView>
  );
}

const REFUSED: Record<FilmRefusal, string> = { kind: 'لا يُصنع فيديو لهذا النوع من الأسئلة بعد.', choices: 'الفيديو يتّسع لأربعة اختيارات فقط.', long: 'هذا السؤال أطول من أن يتّسع له الفيديو.' };

const STATE_LINE: Record<QuestionState, string> = { pending: 'إجابة بانتظار التحقق', revealed: 'أظهرت الجواب', correct: 'صحيح', partial: 'صحيح جزئيًا', incorrect: 'خطأ', unanswered: 'بلا إجابة' };

function ResultCard({ title, run, rows, palette, onOpen }: { title: string; run: SoloRun; rows: number[]; palette: Palette; onOpen: (at: number) => void }) {
  if (!rows.length) return null;
  return (
    <Card palette={palette} pad={0} clip>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right', padding: 14 }}>{title}</Text>
      {rows.map(i => <ResultRow key={i} run={run} at={i} palette={palette} onPress={() => onOpen(i)} />)}
    </Card>
  );
}

function ResultRow({ run, at, palette, onPress }: { run: SoloRun; at: number; palette: Palette; onPress: () => void }) {
  const question = run.questions[at];
  const state = questionState(run, at);
  const kind = isTree(question) ? FEED_QUIZ_NAMES.BRANCHES : FEED_QUIZ_NAMES[question.family as keyof typeof FEED_QUIZ_NAMES];
  const point = soloScore(run).points[at];
  const parts = (isTree(question) || isCompare(question)) && state === 'partial' ? `، ${num(point.earned)} من ${num(point.total)} ${isTree(question) ? 'أطراف' : 'فراغات'}` : '';
  const about = quizAbout(question);
  return (
    <TapRow onPress={onPress} label={[about, kind, STATE_LINE[state]].filter(Boolean).join('، ')} hint="يفتح السؤال بجوابه" style={{ borderTopWidth: 1, borderColor: palette.rule, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', gap: 10 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>{about || kind}</Text>
        <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>
          {about ? kind : null}
          {state === 'correct' ? null : <>{about ? '، ' : null}<Text style={{ color: state === 'unanswered' || state === 'revealed' ? palette.muted : palette.miss }}>{`${STATE_LINE[state]}${parts}`}</Text></>}
        </Text>
      </View>
      <ChevronLeft size={20} color={palette.muted} />
    </TapRow>
  );
}

function QuestionPage({ run, at, palette, onOpen }: { run: SoloRun; at: number; palette: Palette; onOpen: (key: string) => void }) {
  const question = run.questions[at];
  const checked = run.checked[at];
  const act = (step: (here: SoloRun) => SoloRun) => { const latest = getRun(); if (latest && !latest.submitted) setRun(step(goTo(latest, at))); };
  const canShow = isTree(question) || (!orders(question) && !recited(question));
  const top = <>
    <QuizFace question={question} palette={palette} />
    {!checked && canShow && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', paddingHorizontal: 16 }}>إظهار الجواب بلا نقاط. التلميح لا ينقص الدرجة.</Text>}
  </>;
  const checkHere = () => act(here => { const next = check(here); if (hasTyped(here)) answerFeedback(questionState(next, at) === 'correct'); return next; });
  const clear = <Button Icon={Eraser} label="امسح" accessibilityLabel="مسح الإجابات" disabled={!hasTyped(run, at)} onPress={() => act(clearAnswers)} />;
  if (isCompare(question)) {
    return checked
      ? <CompareFeedback key={question.key} question={question} typed={run.typed[at]} palette={palette} header={top} hints={run.hints?.[at]} />
      : <CompareInputs key={question.key} question={question} typed={run.typed[at]} onType={(blank, text) => act(here => typeAnswer(here, blank, text))} palette={palette} header={top}
        hints={run.hints?.[at] ?? {}} onHints={hints => act(here => setHints(here, hints))} onCheck={checkHere} row={clear} />;
  }
  if (!isTree(question)) {
    return <QuizChoice key={question.key} question={question} picked={checked ? run.typed[at][0] : undefined} draft={run.typed[at][0]} shown={!!run.shown?.[at]} palette={palette} header={top} onOpen={onOpen}
      onTicks={value => act(here => draftPick(here, value))}
      onReveal={() => act(reveal)}
      onPick={value => {
        if (recited(question) && value === FORGOT && question.ayahKey) markForgotten(question.ayahKey);
        act(here => pick(here, value));
      }} />;
  }
  return checked
    ? <QuizFeedback key={question.key} question={question} typed={run.typed[at]} palette={palette} names={surahNames} header={top} hints={run.hints?.[at]} />
    : <QuizInputs key={question.key} question={question} typed={run.typed[at]} onType={(node, text) => act(here => typeAnswer(here, node, text))} palette={palette} header={top}
      hints={run.hints?.[at] ?? {}} onHints={hints => act(here => setHints(here, hints))} onCheck={checkHere} row={clear} />;
}

function RunDots({ run, current, onPick, position }: { run: SoloRun; current: number; onPick: (at: number) => void; position?: SharedValue<number> }) {
  const palette = usePalette();
  const [at, count] = [num(current + 1), num(run.questions.length)];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text accessibilityLabel={`السؤال ${at} من ${count}`} style={{ color: palette.muted, fontSize: 15 }}>{`${at} من ${count}`}</Text>
      <View style={{ flex: 1, minWidth: 0 }}>
        <QuestionDots inBar states={run.questions.map((_, i) => questionState(run, i))} current={current} onPick={onPick} palette={palette} position={position} />
      </View>
    </View>
  );
}

const pageOf = (run: SoloRun, at: number) => {
  const question = run.questions[at];
  return `${question.key}:${run.submitted}:${(isTree(question) || isCompare(question)) && run.checked[at]}`;
};

export default function QuizPlay() {
  const plain = usePalette();
  const insets = useSafeAreaInsets();
  const run = useRun();
  const typing = useKeyboardShown();
  const [review, setReview] = useState<number | null>(null);
  const at = run?.submitted ? review : run?.current ?? null;
  const facing = at === null ? undefined : run?.questions[at];
  const { palette, pages, atHead } = usePicturePage(facing && quizArt(facing), run && facing && at !== null ? pageOf(run, at) : '', true);
  const end = () => { setRun(null); router.back(); };
  const leaving = useLeave(end, run && hasAnswers(run) ? 'تذهب إجاباتك في هذا الاختبار.' : null);
  const blanks = run && !run.submitted ? blanksOf(run) : [];
  const sending = useAsk(() => { const latest = getRun(); if (latest) setRun(submit(latest)); },
    blanks.length ? { title: `${blanksCount(blanks.length)} بلا إجابة`, text: 'بعد عرض النتيجة لا يمكنك تغيير الإجابات.', stay: 'عُد إليها', go: 'اعتمد الإجابات' } : null,
    () => { const latest = getRun(); if (latest && blanks.length) setRun(goTo(latest, blanks[0])); });
  const mushaf = usePageSheet();
  const position = useSharedValue(run?.current ?? 0);
  const [barHeight, setBarHeight] = useState(0);
  const [filming, setFilming] = useState(false);
  const [refused, setRefused] = useState<{ key: string; why: FilmRefusal } | null>(null);
  useBackButton(leaving.ask);
  if (!run || run.questions.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.paper }}>
        <ModalBar title="اختبار فردي" end="إنهاء" onEnd={end} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
          <Empty palette={palette} text={run ? 'لا توجد أسئلة كافية لهذا الاختيار.' : 'لا يوجد اختبار مفتوح.'} />
          <Button label="العودة للإعداد" onPress={() => { setRun(null); router.back(); }} />
        </View>
      </View>
    );
  }
  const { current } = run;
  const last = current === run.questions.length - 1;
  const asked = run.questions[current];
  const film = () => {
    const why = isTree(asked) || isCompare(asked) ? 'kind' : whyNotFilmed(asked);
    if (why) setRefused({ key: asked.key, why });
    else setFilming(true);
  };
  const update = (next: SoloRun) => setRun(next);
  return (
    <LinksOff.Provider value>
    <View style={{ flex: 1 }}>
    <PicturePage palette={palette} atHead={!!facing && atHead}>
    <OpenCards.Provider value={!!facing}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ModalBar over={!!facing} title={facing ? undefined : 'اختبار فردي'} end={run.submitted ? "إنهاء" : "ترك الاختبار"} onEnd={leaving.ask}
        middle={at === null ? undefined : <RunDots run={run} current={at} onPick={run.submitted ? setReview : i => update(goTo(run, i))} position={run.submitted ? undefined : position} />} />
      {run.submitted ? (review === null ? <Results run={run} palette={palette} onReview={setReview} /> : (
        <FacedQuestion key={pageOf(run, review)} id={pageOf(run, review)} pages={pages} plain={plain} question={run.questions[review]}>
          {tone => <Review run={run} at={review} palette={tone} onOpen={mushaf.show} onBack={() => setReview(null)} />}
        </FacedQuestion>
      )) : (
        <>
          <Pager data={run.questions.map((_, i) => i)} index={current} onIndex={i => { const latest = getRun(); if (latest && !latest.submitted) setRun(goTo(latest, i)); }} keyOf={String}
            renderPage={i => <View style={{ flex: 1, paddingBottom: typing ? 0 : barHeight }}><FacedQuestion key={pageOf(run, i)} id={pageOf(run, i)} pages={pages} plain={plain} question={run.questions[i]}>{tone => <QuestionPage run={run} at={i} palette={tone} onOpen={mushaf.show} />}</FacedQuestion></View>} progress={position} />
          {!typing && <View pointerEvents="box-none" onLayout={event => setBarHeight(event.nativeEvent.layout.height)}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingTop: 10, paddingBottom: insets.bottom + 10, gap: 10, borderTopWidth: 1, borderColor: palette.rule }}>
            {refused?.key === asked.key && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center' }}>{REFUSED[refused.why]}</Text>}
            <View pointerEvents="box-none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button Icon={ArrowRight} label="السابق" disabled={current === 0} onPress={() => update(goTo(run, current - 1))} />
              <IconButton name="فيديو" label="شارك السؤال كفيديو" Icon={Clapperboard} tone="ink" onPress={film} />
              {last
                ? <Button variant="primary" Icon={Send} label="عرض النتيجة" onPress={sending.ask} />
                : <Button Icon={ArrowLeft} label="التالي" onPress={() => update(goTo(run, current + 1))} />}
            </View>
          </View>}
        </>
      )}
    </KeyboardAvoidingView>
    </OpenCards.Provider>
    </PicturePage>
      <PageSheet sheet={mushaf} palette={plain} />
      {filming && !run.submitted && !isTree(asked) && !isCompare(asked) && <QuizVideo question={asked} open onClose={() => setFilming(false)} palette={plain} />}
      {leaving.prompt}
      {sending.prompt}
    </View>
    </LinksOff.Provider>
  );
}

