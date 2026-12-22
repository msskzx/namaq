import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useBooks } from '@/lib/books';
import { goTo } from '@/lib/ways';
import { FoundQuiz } from '@/components/HomeFeed';
import { choiceKind } from '@shared/quiz/kinds';
import { kindQuestions } from '@shared/quiz/questionSearch';
import type { QuizTopic } from '@shared/quiz/settings';

export default function FoundScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  useBooks();
  const params = useLocalSearchParams<{ kind?: string; at?: string }>();
  const kind = choiceKind(params.kind as QuizTopic);
  const question = kind ? kindQuestions(kind)[Number(params.at)] : undefined;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/quizzes'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
        {kind && question
          ? <FoundQuiz kind={kind.id} question={question} palette={palette} />
          : <View style={{ padding: 16 }}><Empty text="لم يعد هذا السؤال موجودًا." palette={palette} /></View>}
      </ScrollView>
    </View>
  );
}
