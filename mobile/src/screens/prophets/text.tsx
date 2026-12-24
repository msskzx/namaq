import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { findProphet } from '@shared/quran/prophets';
import { toldStory } from '@shared/quran/prophets/told';
import NotFound from '@/screens/notFound';
import ProphetText from '@/components/prophets/ProphetText';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import TopBar from '@/ui/TopBar';

export default function ProphetTextScreen() {
  const palette = usePalette();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const prophet = findProphet(slug);
  const story = toldStory(slug);
  if (!prophet || !story) return <NotFound />;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/prophets'))} />
      <ProphetText prophet={prophet} story={story} />
    </View>
  );
}
