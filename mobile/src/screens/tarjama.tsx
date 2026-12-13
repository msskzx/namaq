import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, personName } from '@/lib/tarajim';
import { useTarjama } from '@/lib/tarjama';
import { TarjamaWhole, tarjamaSource } from '@/components/Tarjama';

export default function TarjamaScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const pages = useTarjama(person ? slug : null);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 16 }}>
        {person && <PageTitle text={`ترجمة ${personName(person)}`} />}
        {person && <TarjamaWhole slug={slug} palette={palette} />}
        {person && pages && <SourceLine sources={sourcesOf([tarjamaSource(person.entry, pages.at(-1)?.page)])} palette={palette} />}
      </ScrollView>
    </View>
  );
}
