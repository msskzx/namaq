import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { answeredRun } from '@/lib/answerPage';
import { AnsweredQuiz } from '@/components/HomeFeed';

export default function QuizAnswerScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const answer = answeredRun(id);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/quizzes'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: topSpace + 16, paddingBottom: bottom, paddingHorizontal: PAGE_GUTTER }}>
        {answer
          ? <AnsweredQuiz kind={answer.kind} run={answer.run} palette={palette} />
          : <Empty text="لم يعد هذا الجواب محفوظًا." palette={palette} next={{ label: 'اختبر نفسك', onPress: () => goTo('/quizzes') }} />}
      </ScrollView>
    </View>
  );
}
