import { View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { toldPage } from '@shared/quran/prophets/told';
import ProphetText from '@/components/prophets/ProphetText';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import TopBar from '@/ui/TopBar';

export default function ProphetTextScreen() {
  const palette = usePalette();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const told = toldPage(slug);
  if (!told) return <Redirect href="/prophets" />;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/prophets'))} />
      <ProphetText {...told} />
    </View>
  );
}
