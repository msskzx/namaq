import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Shuffle } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import Parted from '@/ui/Parted';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Button, { Row } from '@/ui/Button';
import Empty from '@/ui/Empty';
import { appScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useBooks } from '@/lib/books';
import { goTo, pushPage } from '@/lib/ways';
import { DEFAULT_SOLO, startSolo } from '@/lib/quiz';
import { setRun } from '@/lib/soloStore';
import { useReplaceQuiz } from '@/lib/hooks/useReplaceQuiz';
import { FeedQuiz } from '@/components/HomeFeed';
import QuizKindTree, { branchesOf } from '@/components/QuizKindTree';
import { firstKind, freshSeed, SCIENCE_ART, shownBranches, useQuizList, type Asked } from '@/components/quizSections';
import { interestOf, SECTIONS, type SectionId } from '@shared/interests';
import { nowQuiz } from '@/lib/later';
import { FEED_QUIZ_NAMES, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import type { QuizTopic } from '@shared/quiz/settings';
import { SCIENCE_LINE } from '@/lib/sectionLines';

export default function ScienceScreen() {
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  useBooks();
  const params = useLocalSearchParams<{ id?: string; kind?: string; seed?: string }>();
  const section = SECTIONS.find(each => each.id === params.id) ?? SECTIONS[0];
  const { palette, onScroll, atHead } = usePicturePage(SCIENCE_ART[section.id]);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const cardAt = useRef(0);
  const [asked, setAsked] = useState<Asked | undefined>(() => {
    const given = params.kind as FeedQuizKind | undefined;
    if (given && FEED_QUIZ_NAMES[given] && nowQuiz(given) && interestOf(given)?.section === section.id) return { kind: given, seed: Number(params.seed) || freshSeed() };
    const seed = freshSeed();
    const kind = firstKind(section.id as SectionId, seed);
    return kind ? { kind, seed } : undefined;
  });
  const show = (next: Asked) => {
    setAsked(next);
    appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, cardAt.current - topSpace - 8), animated: true }), true);
  };
  const listOf = useQuizList();
  const five = useReplaceQuiz(() => {
    if (!asked) return;
    setRun(startSolo({ ...DEFAULT_SOLO, kinds: [asked.kind as QuizTopic], length: 5, list: listOf(asked.kind) }));
    pushPage('/quiz/play');
  });
  const branches = shownBranches(branchesOf(section.id));
  const back = () => (router.canGoBack() ? router.back() : goTo('/quizzes'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16}
        contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 16 }}>
        <PageHead art={SCIENCE_ART[section.id]} title={section.name} line={SCIENCE_LINE[section.id]} palette={palette} />
        {branches.length ? <>
          <QuizKindTree branches={branches} picked={asked?.kind} onPick={kind => show({ kind, seed: freshSeed() })} palette={palette} />
          {asked && (
            <View onLayout={event => { cardAt.current = event.nativeEvent.layout.y; }}><Parted gap={8}>
              <FeedQuiz key={`${asked.kind}:${asked.seed}`} kind={asked.kind} seed={asked.seed} sub={interestOf(asked.kind)?.name} home={false} palette={palette} />
              <Row>
                <Button pill Icon={Shuffle} label="سؤال آخر" onPress={() => show({ kind: asked.kind, seed: freshSeed() })} />
                <Button pill Icon={ArrowLeft} label="خمسة أسئلة منه" onPress={five.ask} />
              </Row>
            </Parted></View>
          )}
        </> : <Empty text="أسئلة هذا العلم من كتب ليست في مكتبتك. أضفها من «المكتبة» في الرئيسية." palette={palette} />}
      </ScrollView>
      {five.prompt}
    </PicturePage>
  );
}
