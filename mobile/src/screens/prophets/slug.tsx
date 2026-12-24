import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toldPage } from '@shared/quran/prophets/told';
import ProphetStory from '@/components/ProphetStory';
import ProphetPage from '@/components/prophets/ProphetPage';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import TopBar from '@/ui/TopBar';

export default function ProphetScreen() {
  const palette = usePalette();
  const { slug = '', event, surah } = useLocalSearchParams<{ slug?: string; event?: string; surah?: string }>();
  const back = () => (router.canGoBack() ? router.back() : goTo('/prophets'));
  const told = toldPage(slug);
  if (told) return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ProphetPage {...told} />
    </View>
  );
  return <ProphetStory slug={slug} header={help => <TopBar back={back} help={help} />} startEvent={event !== undefined && /^\d+$/.test(event) ? Number(event) : undefined}
    startSurah={surah !== undefined && /^\d+$/.test(surah) ? Number(surah) : undefined} />;
}
