import { useDeferredValue, useMemo, useState } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { router } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { goTo, pageWay, pushPage } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useBooks } from '@/lib/books';
import QuizKindTree, { branchesOf } from '@/components/QuizKindTree';
import SectionDoors from '@/ui/SectionDoors';
import { freshSeed, Heading, SCIENCE_ART, sectionOf, shownBranches, useDue } from '@/components/quizSections';
import { SECTIONS, type SectionId } from '@shared/interests';
import type { FeedQuizKind } from '@shared/quiz/feedQuiz';
import { nameSearch } from '@shared/search/names';
import { findQuestions, kindCounts } from '@shared/quiz/questionSearch';
import { buildQuestionIndex, useQuestionIndex } from '@/lib/questionIndex';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { quizBookOn } from '@/components/HomeFeed';
import { ALL_KINDS, QuestionResults } from '@/components/QuestionResults';

const STEP = 30;

const SCIENCE_LINE: Record<SectionId, string> = { quran: 'الحفظ والتفسير والقراءات', lisan: 'الإعراب والبلاغة والمعجم', hadith: 'الأحاديث والأذكار والمصطلح', history: 'الأنبياء والغزوات والتراجم' };

const openScience = (id: SectionId, kind?: FeedQuizKind) =>
  pushPage({ pathname: '/quiz/science', params: { id, ...(kind && { kind, seed: String(freshSeed()) }) } });

const quizzesNamed = nameSearch<{ name: string }>(({ name }) => [name]);

export default function QuizzesScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  useBooks();
  const [query, setQuery] = useState('');
  const due = useDue();

  const typed = query.trim();
  const asked = useDeferredValue(query.trim());
  const questionIndex = useQuestionIndex();
  useOnChange([!!asked], () => { if (asked) buildQuestionIndex(kind => quizBookOn(kind.id as FeedQuizKind)); });
  const questions = useMemo(() => (asked ? findQuestions(questionIndex.entries, asked) : []), [asked, questionIndex.entries]);
  const counts = useMemo(() => kindCounts(questions), [questions]);
  const [picked, setPicked] = useState({ asked: '', kind: ALL_KINDS });
  const kind = picked.asked === asked && counts.some(each => each.kind === picked.kind) ? picked.kind : ALL_KINDS;
  const [drawn, setDrawn] = useState({ asked: '', kind: ALL_KINDS, count: STEP });
  const count = drawn.asked === asked && drawn.kind === kind ? drawn.count : STEP;
  const building = questionIndex.built < questionIndex.wanted ? questionIndex.built / Math.max(1, questionIndex.wanted) : null;
  const scrolled = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    onScroll(event);
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    if (asked && contentOffset.y + layoutMeasurement.height > contentSize.height - 800) setDrawn({ asked, kind, count: count + STEP });
  };
  const found = useMemo(() => !typed ? null : SECTIONS.map(each => ({ ...each, branches: shownBranches(branchesOf(each.id)
    .map(branch => quizzesNamed([branch], typed).length ? branch : { ...branch, leaves: quizzesNamed(branch.leaves, typed) })
    .filter(branch => branch.leaves.length)) })).filter(each => each.branches.length), [typed]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الاختبارات', label: 'ابحث في أنواع الأسئلة ونصوصها' }} />
      <ScrollView onScroll={scrolled} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        {found ? <>
          {found.map(each => (
            <View key={each.id} style={{ gap: 10 }}>
              <Heading title={each.name} palette={palette} />
              <QuizKindTree branches={each.branches} onPick={kind => { setQuery(''); openScience(sectionOf(kind), kind); }} palette={palette} />
            </View>
          ))}
          {asked ? <QuestionResults typed={asked} found={questions} kinds={counts} picked={kind} onPick={next => setPicked({ asked, kind: next })}
            count={count} building={building} palette={palette} /> : null}
        </> : <>
          <SectionDoors palette={palette} links={[
            { label: 'اختبار فردي', line: 'تختار الموضوع وعدد الأسئلة', art: 'solo', way: pageWay('/quiz/solo') },
            { label: 'اختبار جماعي', line: 'تتنافس فيه مع أصحابك', art: 'party', way: pageWay('/quiz/party') },
            ...(due.length > 0 ? [{ label: 'عادت إليك', line: 'أسئلة أخطأت فيها من قبل', art: 'missed' as const, way: pageWay('/quiz/missed') }] : [])]} />
          <Heading title="العلوم" palette={palette} />
          <SectionDoors palette={palette} links={SECTIONS.filter(each => branchesOf(each.id).length).map(each => ({ label: each.name, line: SCIENCE_LINE[each.id], art: SCIENCE_ART[each.id], way: { pathname: '/quiz/science', params: { id: each.id } } }))} />
        </>}
      </ScrollView>
    </View>
  );
}
