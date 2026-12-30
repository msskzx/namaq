import { createContext, useContext, useMemo, useRef, useState } from 'react';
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
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { useLatest } from '@/lib/hooks/useLatest';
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
const UNDER_CLOCK = 8;
const THROW = 500;
const SWIPE_UP = 40;

const FIRST_GUESS = 280;
const SMALL_SHOWS = 64;
const ONE_LINE = 40;
const CLOSE_UNDER = 0.65;

type Stop = 0 | 1 | 2;
const SMALL: Stop = 0;
const MIDDLE: Stop = 1;
const WHOLE: Stop = 2;

type SheetStop = { small: boolean; rise: () => void };
const SheetStopContext = createContext<SheetStop>({ small: false, rise: () => {} });
export const useSheetStop = () => useContext(SheetStopContext);

export function RaiseOnTap() {
  const { small, rise } = useSheetStop();
  return small ? <Pressable accessible={false} onPress={rise} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} /> : null;
}

export type HalfSheet = { first?: number; sight?: InSight; over?: React.ReactNode; onSwipeUp?: () => void };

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
  const tallest = half ? screen - insets.top - UNDER_CLOCK : Math.round((screen - keyboard) * TALL);
  const halfway = Math.min(tallest, Math.max(HALF_LEAST, Math.round(screen * HALF)));
  const [handleHigh, setHandleHigh] = useState(0);
  const small = Math.min(halfway, half?.first && handleHigh ? Math.round(handleHigh + half.first + Math.max(SMALL_SHOWS, ONE_LINE + insets.bottom)) : FIRST_GUESS);
  const stops = [small, halfway, tallest];
  const first = useScreenReader() ? MIDDLE : SMALL;
  const [stop, setStop] = useState<Stop>(first);
  const high = useSharedValue(small);
  const pulledFrom = useSharedValue(small);
  const lift = usePageLift();
  const isHalf = !!half;
  useWhileOpen(() => (isHalf && open ? holdLifted() : undefined), [isHalf, open]);
  useOnLeave(() => { if (isHalf) lift?.set(0); });

  const raise = (at: Stop) => {
    const over = Math.min(stops[at], halfway);
    if (half?.sight) lift?.set(withTiming(liftFor(half.sight, insets.top, screen - over, over), { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
  };
  useOnChange([half?.sight?.top, half?.sight?.bottom], () => { if (open && openNow.current) raise(stop); });
  useOnChange([small, halfway, tallest], () => { high.set(stops[stop]); if (open) raise(stop); });

  useOnChange([open], () => {
    openNow.current = open;
    if (open) {
      setShown(true);
      if (half) {
        setStop(first);
        high.set(stops[first]);
        raise(first);
      }
      drag.set(withTiming(0, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
    } else {
      if (half) lift?.set(withTiming(0, { duration: CLOSE_MS, easing: Easing.inOut(Easing.quad) }));
      drag.set(withTiming(screen, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, done => { if (done) scheduleOnRN(settle); }));
    }
  });

  const settleAt = (to: Stop) => {
    if (to > stop) setStop(to);
    raise(to);
    high.set(withTiming(stops[to], { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }, done => { if (done) scheduleOnRN(setStop, to); }));
    drag.set(withTiming(0, { duration: 180 }));
  };
  const letGo = (from: number, to: number, speed: number) => {
    const above = stops.findIndex(each => each > from + 1);
    const below = stops.findLastIndex(each => each < from - 1);
    if (speed < -THROW) return settleAt((above < 0 ? WHOLE : above) as Stop);
    if (speed > THROW) return below < 0 ? onClose() : settleAt(below as Stop);
    if (to < small * CLOSE_UNDER) return onClose();
    const near = stops.map(each => Math.abs(each - to));
    settleAt(near.indexOf(Math.min(...near)) as Stop);
  };
  const pulling = () => Gesture.Pan()
    .activeOffsetY([-10, 10])
    .onStart(() => { pulledFrom.set(high.get()); })
    .onUpdate(event => {
      const to = pulledFrom.get() - event.translationY;
      high.set(Math.min(tallest, Math.max(small, to)));
      drag.set(Math.max(0, small - to));
    })
    .onEnd(event => { scheduleOnRN(letGo, pulledFrom.get(), pulledFrom.get() - event.translationY, event.velocityY); });
  const pull = pulling();
  const pullBody = pulling().enabled(isHalf && stop === SMALL).failOffsetX([-10, 10]);
  const rise = useLatest(() => settleAt(MIDDLE));
  const sheetStop = useMemo<SheetStop>(() => ({ small: isHalf && stop === SMALL, rise: () => rise.current() }), [isHalf, stop, rise]);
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
      <View onLayout={event => setHandleHigh(event.nativeEvent.layout.height)}>
        {half
          ? <Tap onPress={() => settleAt(stop === WHOLE ? SMALL : (stop + 1) as Stop)} accessibilityRole="button" accessibilityLabel={stop === WHOLE ? 'صغّر الورقة' : 'كبّر الورقة'} style={{ alignItems: 'center', paddingVertical: 10 }}>{grabber}</Tap>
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
          {half ? <GestureDetector gesture={pullBody}><View style={{ height: (stop === WHOLE ? tallest : halfway) - 1, paddingBottom: bottom }}>
            <SheetStopContext.Provider value={sheetStop}>{inside}</SheetStopContext.Provider>
          </View></GestureDetector> : inside}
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
