import { useRef, useState } from 'react';
import { OpenCards, OutsideCard } from '@/ui/cardContext';
import { Modal, Pressable, View, useWindowDimensions } from 'react-native';
import { ALL_ORIENTATIONS, COLUMN, PageWidthProvider } from './column';
import { useKeyboardHeight } from '@/lib/keyboard';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SHADE, type Palette } from '@/lib/theme';
import { Text } from '@/ui/Text';
import { SourceSlotContext } from '@/ui/sourceSlot';
import { AyahMenuContext } from './ayahMenuContext';
import { HeadPictures } from '@/ui/headArt';
import { BarOnPicture } from '@/ui/barOnPicture';
import { StandardButton } from '@/ui/IconButton';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { holdLifted } from '@/lib/chrome';
import { liftFor, usePageLift, type InSight } from './pageLift';
import { Tap } from './Tap';
import { useCloseOnLeave } from '@/lib/routeLeaf';
import ModalBar, { useLeave, type ModalEnd } from './ModalBar';

function CloseOnLeave({ onClose }: { onClose: () => void }) {
  useCloseOnLeave(onClose);
  return null;
}

const OPEN_MS = 260;
export const CLOSE_MS = 220;

const HALF = 0.58;
const HALF_LEAST = 420;
const TALL = 0.85;
const THROW = 500;
const SWIPE_UP = 40;

export type HalfSheet = { sight?: InSight; over?: React.ReactNode; onSwipeUp?: () => void };

type Task = { end: ModalEnd; loses: string | null };

export function FullScreen({ open, onClose, title, end, loses = null, onDismiss, palette, children }: { open: boolean; onClose: () => void; title: string; end: ModalEnd;
  loses?: string | null; onDismiss?: () => void; palette: Palette; children: React.ReactNode }) {
  return <Presented open={open} onClose={onClose} title={title} task={{ end, loses }} onDismiss={onDismiss} palette={palette}>{children}</Presented>;
}

export default function Sheet({ open, onClose, palette, tall, half, title, lead, end, onDismiss, children }: { open: boolean; onClose: () => void; palette: Palette; tall?: boolean; half?: HalfSheet;
  title: string | undefined; lead?: React.ReactNode; end?: React.ReactNode; onDismiss?: () => void; children: React.ReactNode }) {
  return <Presented open={open} onClose={onClose} palette={palette} tall={tall} half={half} title={title} lead={lead} end={end} onDismiss={onDismiss}>{children}</Presented>;
}

function Presented({ open, onClose, palette, tall, half, task, title: named, lead, end, onDismiss, children }: { open: boolean; onClose: () => void; palette: Palette; tall?: boolean; half?: HalfSheet;
  task?: Task; title?: string; lead?: React.ReactNode; end?: React.ReactNode; onDismiss?: () => void; children: React.ReactNode }) {
  const full = !!task;
  const [title, setTitle] = useState(named);
  if (named && named !== title) setTitle(named);
  const leaving = useLeave(onClose, task?.loses ?? null);
  const insets = useSafeAreaInsets();
  const { height: screen } = useWindowDimensions();
  const [shown, setShown] = useState(open);
  const drag = useSharedValue(open ? 0 : screen);
  const openNow = useRef(open);
  const settle = () => { if (!openNow.current) setShown(false); };
  const keyboard = useKeyboardHeight(shown && !!tall);
  const tallest = Math.round((screen - keyboard) * TALL);
  const halfway = Math.min(tallest, Math.max(HALF_LEAST, Math.round(screen * HALF)));
  const [raised, setRaised] = useState(false);
  const high = useSharedValue(halfway);
  const pulledFrom = useSharedValue(halfway);
  const lift = usePageLift();
  const isHalf = !!half;
  useWhileOpen(() => (isHalf && open ? holdLifted() : undefined), [isHalf, open]);
  useOnChange([halfway, tallest], () => { high.set(raised ? tallest : halfway); });
  useOnLeave(() => { if (isHalf) lift?.set(0); });

  const raise = () => {
    if (half?.sight) lift?.set(withTiming(liftFor(half.sight, insets.top, screen - halfway, halfway), { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
  };
  useOnChange([half?.sight?.top, half?.sight?.bottom], () => { if (open && openNow.current) raise(); });

  useOnChange([open], () => {
    openNow.current = open;
    if (open) {
      setShown(true);
      if (half) {
        setRaised(false);
        high.set(halfway);
        raise();
      }
      drag.set(withTiming(0, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
    } else {
      if (half) lift?.set(withTiming(0, { duration: CLOSE_MS, easing: Easing.inOut(Easing.quad) }));
      drag.set(withTiming(screen, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, done => { if (done) scheduleOnRN(settle); }));
    }
  });

  const settleAt = (up: boolean) => {
    if (up) setRaised(true);
    high.set(withTiming(up ? tallest : halfway, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }, done => { if (done && !up) scheduleOnRN(setRaised, false); }));
    drag.set(withTiming(0, { duration: 180 }));
  };
  const pull = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .onStart(() => { pulledFrom.set(high.get()); })
    .onUpdate(event => {
      const to = pulledFrom.get() - event.translationY;
      high.set(Math.min(tallest, Math.max(halfway, to)));
      drag.set(Math.max(0, halfway - to));
    })
    .onEnd(event => {
      const to = pulledFrom.get() - event.translationY;
      const low = pulledFrom.get() <= halfway;
      if (to < halfway - 100 || (low && event.velocityY > 800)) scheduleOnRN(onClose);
      else scheduleOnRN(settleAt, event.velocityY < -THROW || (event.velocityY < THROW && to > (halfway + tallest) / 2));
    });
  const onSwipeUp = half?.onSwipeUp;
  const swipeUp = Gesture.Pan().enabled(!!onSwipeUp).runOnJS(true).activeOffsetY(-SWIPE_UP).failOffsetX([-SWIPE_UP, SWIPE_UP]).onEnd(() => onSwipeUp?.());
  const swipe = Gesture.Pan()
    .activeOffsetY(10)
    .onUpdate(event => { drag.set(Math.max(0, event.translationY)); })
    .onEnd(event => {
      if (event.translationY > 100 || event.velocityY > 800) scheduleOnRN(onClose);
      else drag.set(withTiming(0, { duration: 180 }));
    });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: drag.get() }] }));
  const grown = useAnimatedStyle(() => (isHalf ? { height: high.get() } : {}));
  const dim = useAnimatedStyle(() => ({ opacity: interpolate(drag.get(), [0, screen * 0.6], [1, 0], 'clamp') }));
  const grabber = <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: palette.rule }} />;
  const handle = task ? <ModalBar title={title} end={task.end} onEnd={leaving.ask} /> : (
    <GestureDetector gesture={half ? pull : swipe}>
      <View>
        {half
          ? <Tap onPress={() => settleAt(!raised)} accessibilityRole="button" accessibilityLabel={raised ? 'صغّر الورقة' : 'كبّر الورقة'} style={{ alignItems: 'center', paddingVertical: 10 }}>{grabber}</Tap>
          : <View style={{ alignItems: 'center', paddingVertical: 10 }}>{grabber}</View>}
        {title && <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 52 }}>
          {half ? <View style={{ flex: 1, alignItems: 'flex-start' }}>{lead}</View> : lead}
          <Text accessibilityRole="header" style={{ ...(half ? { flexShrink: 1 } : { flex: 1 }), color: palette.ink, fontSize: 16, lineHeight: 36, fontWeight: '600', paddingHorizontal: 8, textAlign: half ? 'center' : 'right' }} numberOfLines={1}>{title}</Text>
          {end}
          <View style={half ? { flex: 1, alignItems: 'flex-end' } : undefined}><StandardButton label="إغلاق" onPress={onClose} kind="close" tone="ink" /></View>
        </View>}
      </View>
    </GestureDetector>
  );
  const inside = <>{handle}<PageWidthProvider value={null}><OutsideCard>{children}</OutsideCard></PageWidthProvider></>;
  const bottom = (keyboard ? 0 : insets.bottom) + 8;
  const size = full ? { flex: 1 }
    : half ? { overflow: 'hidden' as const }
    : tall ? { height: tallest } : { maxHeight: '85%' as const };
  const edge = full ? {} : { borderTopWidth: 1, borderColor: palette.rule, borderTopLeftRadius: 16, borderTopRightRadius: 16, width: '100%' as const, maxWidth: COLUMN, alignSelf: 'center' as const };
  return (
    <>
    {open && <CloseOnLeave onClose={onClose} />}
    <Modal visible={shown} transparent animationType="none" supportedOrientations={[...ALL_ORIENTATIONS]} onRequestClose={full ? leaving.ask : onClose} onDismiss={onDismiss} statusBarTranslucent>
      <SourceSlotContext.Provider value={null}>
      <AyahMenuContext.Provider value={null}>
      <HeadPictures.Provider value={false}>
      <OpenCards.Provider value={false}>
      <BarOnPicture.Provider value={false}>
      <GestureHandlerRootView style={{ flex: 1, paddingBottom: keyboard }}>
        {!full && <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: half ? undefined : SHADE.scrim }, dim]}>
          <GestureDetector gesture={swipeUp}><Pressable accessible={!title} accessibilityLabel={title ? undefined : 'إغلاق'} onPress={onClose} style={{ flex: 1 }} /></GestureDetector>
        </Animated.View>}
        {!full && <View pointerEvents="none" style={{ flex: 1 }} />}
        <Animated.View style={[{ direction: 'rtl', ...size, backgroundColor: palette.paper, ...edge, paddingBottom: half ? 0 : bottom }, moved, grown]}>
          {half ? <View style={{ height: (raised ? tallest : halfway) - 1, paddingBottom: bottom }}>{inside}</View> : inside}
        </Animated.View>
        {half?.over}
        {leaving.prompt}
      </GestureHandlerRootView>
      </BarOnPicture.Provider>
      </OpenCards.Provider>
      </HeadPictures.Provider>
      </AyahMenuContext.Provider>
      </SourceSlotContext.Provider>
    </Modal>
    </>
  );
}
