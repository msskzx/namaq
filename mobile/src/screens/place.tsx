import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { placeOf, placeSlugOf } from '@shared/history';
import TapLayer from '@/ui/TapLayer';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { back, openOnMap } from '@/lib/ways';
import { useMapAspect } from '@/ui/column';
import BattleMap, { FEED_MAP_ASPECT } from '@/components/battles/BattleMap';
import PlaceBody from '@/components/battles/PlaceBody';

export default function PlaceScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const aspect = useMapAspect(FEED_MAP_ASPECT);
  const place = placeOf(placeSlugOf(name) ?? '');
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {place && (
        <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}>
          {place.at && (
            <View style={{ aspectRatio: 1 / aspect }}>
              <BattleMap places={[{ ...place, at: place.at }]} palette={palette} aspect={aspect} />
              <TapLayer role="link" label={`${name} على الخريطة`} onPress={() => openOnMap(name)} />
            </View>
          )}
          <PlaceBody name={name} palette={palette} />
        </ScrollView>
      )}
    </View>
  );
}
