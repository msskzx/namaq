import { View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import Button from '@/ui/Button';
import GlassBar from '@/ui/GlassBar';
import { tabBarTop } from '@/ui/tabBarSpace';
import { useRun } from '@/lib/soloStore';
import { quizToReturn, useOpenParty } from '@/lib/quizAway';
import { useRootPage } from '@/lib/ways';

const LABEL = 'عُد إلى الاختبار';
const ABOVE_PAGE_PILLS = 64;

export default function BackToQuiz() {
  const insets = useSafeAreaInsets();
  const page = useRootPage();
  const pathname = usePathname();
  const run = useRun();
  const party = useOpenParty();
  const quiz = quizToReturn(pathname, run, party);
  if (!quiz) return null;
  const bottom = page === '(tabs)' ? tabBarTop(insets.bottom) + ABOVE_PAGE_PILLS : insets.bottom + 12;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', bottom, left: 0, right: 0, alignItems: 'center' }}>
      <GlassBar label={LABEL} plain style={{ paddingHorizontal: 8 }}>
        <Button variant="plain" pill label={LABEL} Icon={ArrowLeft} onPress={() => router.push(quiz)} />
      </GlassBar>
    </View>
  );
}
