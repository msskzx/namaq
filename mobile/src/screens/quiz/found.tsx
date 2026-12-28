import { ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Empty from '@/ui/Empty';
import { PAGE_GUTTER } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useBooks } from '@/lib/books';
import { goTo } from '@/lib/ways';
import { FoundQuiz } from '@/components/HomeFeed';
import { choiceKind } from '@shared/quiz/kinds';
import { kindQuestions } from '@shared/quiz/questionSearch';
import type { QuizTopic } from '@shared/quiz/settings';

export default function FoundScreen() {
  const { palette, onScroll } = usePicturePage();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  useBooks();
  const params = useLocalSearchParams<{ kind?: string; at?: string }>();
  const kind = choiceKind(params.kind as QuizTopic);
  const question = kind ? kindQuestions(kind)[Number(params.at)] : undefined;
  return (
    <PicturePage palette={palette} atHead={false}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/quizzes'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: topSpace + 16, paddingBottom: bottom, paddingHorizontal: PAGE_GUTTER, gap: 12 }}>
        {kind && question
          ? <FoundQuiz kind={kind.id} question={question} palette={palette} />
          : <Empty text="لم يعد هذا السؤال موجودًا." palette={palette} />}
      </ScrollView>
    </PicturePage>
  );
}
