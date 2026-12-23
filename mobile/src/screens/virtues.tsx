import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import { CardWithRow } from '@/ui/Card';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, ofName } from '@/lib/tarajim';
import { Virtues } from '@/components/PersonView';

export default function VirtuesScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 16 }}>
        {person && <PageTitle text={`مناقب ${ofName(person)}`} />}
        {person && person.virtues.length > 0 && (
          <CardWithRow uncapped="later" palette={palette} pad={0} gap={0} clip>
            <Virtues person={person} palette={palette} />
          </CardWithRow>
        )}
      </ScrollView>
    </View>
  );
}
