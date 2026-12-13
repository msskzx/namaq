import { useState } from 'react';
import { useBackButton } from '@/lib/hooks/useBackButton';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight, Eraser, RotateCcw, Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { emptyBranchAnswers } from '@shared/quiz/score';
import ModalBar, { useLeave } from '@/ui/ModalBar';
import { LinksOff } from '@/lib/linksOff';
import { PageSheet, usePageSheet } from '@/components/QuizLook';
import Button, { Row } from '@/ui/Button';
import { CheckButton } from '@/components/QuizStrip';
import Pager from '@/ui/Pager';
import QuestionDots from '@/components/QuestionDots';
import { QuizFeedback, QuizInputs } from '@/components/QuizTree';
import { CompareFeedback, CompareInputs } from '@/components/QuizCompare';
import { surahNames } from '@/lib/branches';
import { check, cleanSolo, clearAnswers, goTo, hasAnswers, hasTyped, isCompare, isTree, pick, questionState, reveal, setHints, soloScore, startSolo, submit, typeAnswer, type SoloRun } from '@/lib/quiz';
import QuizChoice, { QuizPrompt } from '@/components/QuizChoice';
import { markForgotten } from '@shared/ayahMarks';
import { FORGOT, recited } from '@shared/quiz/choiceKinds';
import { useKeyboardShown } from '@/lib/keyboard';
import { getRun, setRun, useRun } from '@/lib/soloStore';
import { usePalette, type Palette } from '@/lib/theme';
import Empty from '@/ui/Empty';


function Results({ run, palette, onOpen }: { run: SoloRun; palette: Palette; onOpen: (key: string) => void }) {
  const insets = useSafeAreaInsets();
  const { points, score, total, percent } = soloScore(run);
  const [review, setReview] = useState<number | null>(null);
  const states = run.questions.map((_, i) => questionState(run, i));
  if (review !== null) {
    const question = run.questions[review];
    return (
      <View style={{ flex: 1 }}>
        <QuestionDots states={states} current={review} onPick={setReview} palette={palette} />
        {isCompare(question) ? <>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingHorizontal: 16 }}>
            {`${num(points[review].earned)} من ${num(points[review].total)} فراغات`}
          </Text>
          <CompareFeedback key={question.key} question={question} typed={run.typed[review]} palette={palette} hints={run.hints?.[review]} />
        </> : isTree(question) ? <>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingHorizontal: 16 }}>
            {`${num(points[review].earned)} من ${num(points[review].total)} أطراف`}
          </Text>
          <QuizFeedback key={question.key} question={question} typed={run.checked[review] ? run.typed[review] : emptyBranchAnswers(question)} palette={palette} names={surahNames} hints={run.hints?.[review]} />
        </> : <View style={{ flex: 1 }}>
          <QuizChoice key={question.key} question={question} picked={run.typed[review][0] ?? ''} shown palette={palette} onOpen={onOpen}
            header={<QuizPrompt question={question} palette={palette} />} />
        </View>}
        <View style={{ padding: 12, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderColor: palette.rule }}>
          <Button label="العودة للنتيجة" onPress={() => setReview(null)} />
        </View>
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: insets.bottom + 24 }}>
      <Text style={{ color: palette.ink, fontSize: 24, fontWeight: '700', textAlign: 'right' }}>{`النتيجة: ${num(score)} من ${num(total)} (${num(percent)}٪)`}</Text>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>اضغط سؤالًا لتراجع إجابته.</Text>
      <QuestionDots states={states} current={-1} onPick={setReview} palette={palette} />
      <Row>
        <Button big variant="primary" Icon={RotateCcw} label="اختبار جديد" onPress={() => setRun(startSolo(cleanSolo(run.settings)))} />
        <Button big label="الإعدادات" onPress={() => { setRun(null); router.back(); }} />
      </Row>
    </ScrollView>
  );
}

function QuestionPage({ run, at, palette, onOpen }: { run: SoloRun; at: number; palette: Palette; onOpen: (key: string) => void }) {
  const question = run.questions[at];
  const checked = run.checked[at];
  const act = (step: (here: SoloRun) => SoloRun) => { const latest = getRun(); if (latest && !latest.submitted) setRun(step(goTo(latest, at))); };
  const top = <QuizPrompt question={question} palette={palette} />;
  if (isCompare(question)) {
    return checked
      ? <CompareFeedback key={question.key} question={question} typed={run.typed[at]} palette={palette} header={top} hints={run.hints?.[at]} />
      : <CompareInputs key={question.key} question={question} typed={run.typed[at]} onType={(blank, text) => act(here => typeAnswer(here, blank, text))} palette={palette} header={top}
        hints={run.hints?.[at] ?? {}} onHints={hints => act(here => setHints(here, hints))} />;
  }
  if (!isTree(question)) {
    return <QuizChoice key={question.key} question={question} picked={run.typed[at][0]} shown={!!run.shown?.[at]} palette={palette} header={top} onOpen={onOpen}
      onReveal={() => act(reveal)}
      onPick={value => {
        if (recited(question) && value === FORGOT && question.ayahKey) markForgotten(question.ayahKey);
        act(here => pick(here, value));
      }} />;
  }
  return checked
    ? <QuizFeedback key={question.key} question={question} typed={run.typed[at]} palette={palette} names={surahNames} header={top} hints={run.hints?.[at]} />
    : <QuizInputs key={question.key} question={question} typed={run.typed[at]} onType={(node, text) => act(here => typeAnswer(here, node, text))} palette={palette} names={surahNames} header={top}
      hints={run.hints?.[at] ?? {}} onHints={hints => act(here => setHints(here, hints))} />;
}

export default function QuizPlay() {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const run = useRun();
  const typing = useKeyboardShown();
  const end = () => { setRun(null); router.back(); };
  const leaving = useLeave(end, run && hasAnswers(run) ? 'تذهب إجاباتك في هذا الاختبار.' : null);
  const mushaf = usePageSheet();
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
  const question = run.questions[current];
  const checked = run.checked[current];
  const last = current === run.questions.length - 1;
  const update = (next: SoloRun) => setRun(next);
  const dots = <QuestionDots inBar states={run.questions.map((_, i) => questionState(run, i))} current={current} onPick={i => update(goTo(run, i))} palette={palette} />;
  return (
    <LinksOff.Provider value>
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: palette.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ModalBar title={run.submitted ? 'اختبار فردي' : undefined} middle={run.submitted ? undefined : dots} end="إنهاء" onEnd={leaving.ask} />
      {run.submitted ? <Results run={run} palette={palette} onOpen={mushaf.show} /> : (
        <>
          <Pager data={run.questions.map((_, i) => i)} index={current} onIndex={i => { const latest = getRun(); if (latest && !latest.submitted) setRun(goTo(latest, i)); }} keyOf={String}
            renderPage={i => <QuestionPage run={run} at={i} palette={palette} onOpen={mushaf.show} />} />
          {!typing && <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: insets.bottom + 10, gap: 10, borderTopWidth: 1, borderColor: palette.rule }}>
            {!checked && (isTree(question) || isCompare(question)) && (
              <Row>
                <CheckButton empty={!hasTyped(run)} onPress={() => update(check(run))} />
                <Button Icon={Eraser} label="امسح" accessibilityLabel="مسح الإجابات" disabled={!hasTyped(run)} onPress={() => update(clearAnswers(run))} />
              </Row>
            )}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Button Icon={ArrowRight} label="السابق" disabled={current === 0} onPress={() => update(goTo(run, current - 1))} />
              {last
                ? <Button variant="primary" Icon={Send} label="إرسال" onPress={() => update(submit(run))} />
                : <Button Icon={ArrowLeft} label="التالي" onPress={() => update(goTo(run, current + 1))} />}
            </View>
          </View>}
        </>
      )}
      <PageSheet sheet={mushaf} palette={palette} />
      {leaving.prompt}
    </KeyboardAvoidingView>
    </LinksOff.Provider>
  );
}

