import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toldPage } from '@shared/quran/prophets/told';
import ProphetPage from '@/components/prophets/ProphetPage';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import Empty from '@/ui/Empty';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';

export default function ProphetScreen() {
  const palette = usePalette();
  const top = useTopBarSpace();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const told = toldPage(slug);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/prophets'))} />
      {told ? <ProphetPage {...told} /> : <View style={{ paddingTop: top }}><Empty text="لا توجد قصة بهذا العنوان." palette={palette} /></View>}
    </View>
  );
}
