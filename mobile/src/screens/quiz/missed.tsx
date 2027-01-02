import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import { CircleQuestionMark } from 'lucide-react-native';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import Parted from '@/ui/Parted';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useBooks } from '@/lib/books';
import { goTo } from '@/lib/ways';
import { FeedQuiz } from '@/components/HomeFeed';
import { useDueOnOpen } from '@/components/quizSections';
import { interestOf } from '@shared/interests';
import { SECTION_LINE } from '@/lib/sectionLines';

export default function MissedScreen() {
  const { palette, onScroll, atHead } = usePicturePage('missed');
  const bottom = useTabBarSpace();
  useBooks();
  const due = useDueOnOpen();
  const back = () => (router.canGoBack() ? router.back() : goTo('/quizzes'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 16 }}>
        <PageHead art="missed" title="عادت إليك" line={SECTION_LINE.missed} palette={palette} />
        {due.length ? due.map((item, at) => (
          <Parted key={`${item.kind}:${item.seed}`} line={at > 0}>
            <FeedQuiz kind={item.kind} seed={item.seed} sub={interestOf(item.kind)?.name} home={false} palette={palette} />
          </Parted>
        ))
          : <Empty text="لا سؤال عاد إليك الآن. ما تخطئ فيه من أسئلة العلوم والرئيسية يعود إليك بعد يوم." palette={palette} next={{ label: 'اختبر نفسك', Icon: CircleQuestionMark, onPress: () => goTo('/quizzes') }} />}
      </ScrollView>
    </PicturePage>
  );
}
