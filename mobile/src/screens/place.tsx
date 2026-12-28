import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { placeOf, placeSlugOf } from '@shared/history';
import BarShade from '@/ui/BarShade';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TapLayer from '@/ui/TapLayer';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, openOnMap } from '@/lib/ways';
import { useMapAspect, usePageWidth } from '@/ui/column';
import BattleMap, { FEED_MAP_ASPECT } from '@/components/battles/BattleMap';
import PlaceBody from '@/components/battles/PlaceBody';

export default function PlaceScreen() {
  const { palette, onScroll, atHead } = usePicturePage();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const width = usePageWidth();
  const aspect = useMapAspect(FEED_MAP_ASPECT) + top / width;
  const place = placeOf(placeSlugOf(name) ?? '');
  return (
    <PicturePage palette={palette} atHead={atHead && !!place?.at}>
      <TopBar back={back} />
      {place && (
        <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: place.at ? 0 : top, paddingBottom: bottom }}>
          {place.at && (
            <View style={{ aspectRatio: 1 / aspect }}>
              <BattleMap places={[{ ...place, at: place.at }]} palette={palette} aspect={aspect} />
              <BarShade />
              <TapLayer role="link" label={`${name} على الخريطة`} onPress={() => openOnMap(name)} />
            </View>
          )}
          <PlaceBody name={name} palette={palette} />
        </ScrollView>
      )}
    </PicturePage>
  );
}
