import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { findProphet } from '@shared/quran/prophets';
import { toldStory } from '@shared/quran/prophets/told';
import ProphetStory from '@/components/ProphetStory';
import ProphetPage from '@/components/prophets/ProphetPage';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import TopBar from '@/ui/TopBar';

export default function ProphetScreen() {
  const palette = usePalette();
  const { slug = '', event, surah } = useLocalSearchParams<{ slug?: string; event?: string; surah?: string }>();
  const back = () => (router.canGoBack() ? router.back() : goTo('/prophets'));
  const prophet = findProphet(slug);
  const story = toldStory(slug);
  if (prophet && story) return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ProphetPage prophet={prophet} story={story} />
    </View>
  );
  return <ProphetStory slug={slug} header={help => <TopBar back={back} help={help} />} startEvent={event !== undefined && /^\d+$/.test(event) ? Number(event) : undefined}
    startSurah={surah !== undefined && /^\d+$/.test(surah) ? Number(surah) : undefined} />;
}
