import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { History, PartyPopper, Target } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { ZoomTile } from '@/ui/IconTile';
import { pageWay, pushPage } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { useBooks } from '@/lib/books';
import QuizKindTree, { branchesOf } from '@/components/QuizKindTree';
import { SECTION_ICON } from '@/components/featureIcons';
import { freshSeed, Heading, sectionOf, shownBranches, useDue } from '@/components/quizSections';
import { SECTIONS, type SectionId } from '@shared/interests';
import type { FeedQuizKind } from '@shared/quiz/feedQuiz';
import { nameSearch } from '@shared/search/names';
import { findQuestions, kindCounts } from '@shared/quiz/questionSearch';
import { buildQuestionIndex, useQuestionIndex } from '@/lib/questionIndex';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { nowQuiz } from '@/lib/later';
import { quizBookOn } from '@/components/HomeFeed';
import { ALL_KINDS, QuestionResults } from '@/components/QuestionResults';

const STEP = 30;

const openScience = (id: SectionId, kind?: FeedQuizKind) =>
  pushPage({ pathname: '/quiz/science', params: { id, ...(kind && { kind, seed: String(freshSeed()) }) } });

const quizzesNamed = nameSearch<{ name: string }>(({ name }) => [name]);

export default function QuizzesScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('quizzes', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  useBooks();
  const [query, setQuery] = useState('');
  const due = useDue();

  const typed = query.trim();
  const asked = useDeferredValue(query.trim());
  const questionIndex = useQuestionIndex();
  useOnChange([!!asked], () => { if (asked) buildQuestionIndex(kind => nowQuiz(kind.id) && quizBookOn(kind.id as FeedQuizKind)); });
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
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الاختبارات', label: 'ابحث في أنواع الأسئلة ونصوصها' }} />
      <ScrollView ref={scroll} onScroll={scrolled} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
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
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <ZoomTile way={pageWay('/quiz/solo')} label="اختبار فردي" line="تختار الأنواع والعدد والصعوبة" Icon={Target} palette={palette} />
            <ZoomTile way={pageWay('/quiz/party')} label="اختبار جماعي" line="مع أصحابك: ابدأ أو انضم برمزه" Icon={PartyPopper} palette={palette} />
          </View>
          {due.length > 0 && (
            <ZoomTile way={pageWay('/quiz/missed')} wide label="عادت إليك" line="أسئلة أخطأتها، حان وقت مراجعتها" Icon={History} palette={palette} />
          )}
          <Heading title="العلوم" palette={palette} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {SECTIONS.map(each => {
              const branches = shownBranches(branchesOf(each.id));
              return <ZoomTile key={each.id} way={{ pathname: '/quiz/science', params: { id: each.id } }} label={each.name}
                line={branches.map(branch => branch.name).join('، ')} Icon={SECTION_ICON[each.id]} palette={palette} />;
            })}
          </View>
        </>}
      </ScrollView>
    </View>
  );
}
