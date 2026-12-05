import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageTitle from '@/ui/PageTitle';
import Empty from '@/ui/Empty';
import { Text } from '@/ui/Text';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useBooks } from '@/lib/books';
import { goTo } from '@/lib/ways';
import { FeedQuiz } from '@/components/HomeFeed';
import { useDueOnOpen } from '@/components/quizSections';
import { interestOf } from '@shared/interests';

export default function MissedScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  useBooks();
  const due = useDueOnOpen();
  const back = () => (router.canGoBack() ? router.back() : goTo('/quizzes'));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 16 }}>
        <View style={{ gap: 4 }}>
          <PageTitle text="عادت إليك" />
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>أسئلة أخطأتها، حان وقت مراجعتها</Text>
        </View>
        {due.length ? due.map(item => <FeedQuiz key={`${item.kind}:${item.seed}`} kind={item.kind} seed={item.seed} sub={interestOf(item.kind)?.name} home={false} palette={palette} />)
          : <Empty text="لا سؤال عاد إليك الآن." palette={palette} />}
      </ScrollView>
    </View>
  );
}
