import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import type { KnownPlace } from '@shared/mapPlaces';
import { placeQuote } from '@shared/battles/places';
import { useShrinkOnScroll } from '@/lib/chrome';
import type { Palette } from '@/lib/theme';
import { hiddenProps } from '@/ui/motion';
import TapLayer from '@/ui/TapLayer';
import TopBar from '@/ui/TopBar';
import PlaceBody from './PlaceBody';
import { kindsLine } from './PlaceKinds';
import type { PlaceRise } from './usePlaceRise';

const CORNER = 18;

export default function PlaceSheet({ shown, place, rise, head, height, peek, side, bottom, onOpening, palette }: {
  shown: boolean; place: KnownPlace; rise: PlaceRise; head: number; height: number; peek: number; side: number; bottom: number; onOpening: (height: number) => void; palette: Palette;
}) {
  const onScroll = useShrinkOnScroll();
  const open = shown && rise.stage === 'open';
  const { scrolled, stage, lower, list } = rise;
  const said = [place.name, kindsLine(place), placeQuote(place.refs)?.text].filter(Boolean).join('، ');
  return (
    <>
      <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, height }, rise.sheet]}>
        <GestureDetector gesture={Gesture.Simultaneous(rise.pull, rise.edge, Gesture.Native())} touchAction="pan-y">
          <Animated.ScrollView ref={list} {...hiddenProps(!open)} bounces={false} overScrollMode="never" scrollEventThrottle={16} showsVerticalScrollIndicator={open}
            onScroll={event => { scrolled.set(event.nativeEvent.contentOffset.y); onScroll(event); }}>
            <View style={{ height: head }}><TapLayer label="ارجع إلى الخريطة" onPress={lower} /></View>
            <View style={{ minHeight: height - head, paddingHorizontal: side, paddingBottom: bottom, backgroundColor: palette.paper, borderTopLeftRadius: open ? 0 : CORNER, borderTopRightRadius: open ? 0 : CORNER }}>
              <PlaceBody key={place.name} name={place.name} onOpening={onOpening} palette={palette} />
            </View>
          </Animated.ScrollView>
        </GestureDetector>
        {shown && !open && (
          <GestureDetector gesture={rise.lift}>
            <View style={{ position: 'absolute', left: 0, right: 0, top: head, height: peek }}>
              <TapLayer label={said} hint="يفتح صفحة المكان" onPress={rise.open} disabled={stage !== 'peek'} />
            </View>
          </GestureDetector>
        )}
      </Animated.View>
      <Animated.View {...hiddenProps(!open, 'box-none')} style={[{ position: 'absolute', left: 0, right: 0, top: 0 }, rise.top]}>
        <TopBar pinned back={lower} />
      </Animated.View>
    </>
  );
}
