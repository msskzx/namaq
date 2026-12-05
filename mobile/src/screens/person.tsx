import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Network } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { goTo } from '@/lib/ways';
import IconButton from '@/ui/IconButton';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { findPerson } from '@/lib/tarajim';
import { PersonPage } from '@/components/PersonView';

export default function PersonScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  if (!person) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  const tree = () => goTo({ pathname: '/nasab', params: { slug: person.slug } });
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back}>
        <IconButton name="الشجرة" Icon={Network} label="شجرة النسب" onPress={tree} />
      </TopBar>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 18 }}>
        <PersonPage person={person} palette={palette} onPerson={open => goTo({ pathname: '/person', params: { slug: open } })} />
      </ScrollView>
    </View>
  );
}
