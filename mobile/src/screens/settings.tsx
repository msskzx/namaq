import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageTitle from '@/ui/PageTitle';
import { goTo } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import SettingsList from '@/components/Settings';

export default function SettingsScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <PageTitle text="الإعدادات" />
        <SettingsList palette={palette} />
      </ScrollView>
    </View>
  );
}
