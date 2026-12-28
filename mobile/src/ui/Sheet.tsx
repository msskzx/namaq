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
import { useCloseOnLeave } from '@/lib/routeLeaf';
import ModalBar, { useLeave, type ModalEnd } from './ModalBar';

function CloseOnLeave({ onClose }: { onClose: () => void }) {
  useCloseOnLeave(onClose);
  return null;
}

const OPEN_MS = 260;
export const CLOSE_MS = 220;

type Task = { end: ModalEnd; loses: string | null };

export function FullScreen({ open, onClose, title, end, loses = null, onDismiss, palette, children }: { open: boolean; onClose: () => void; title: string; end: ModalEnd;
  loses?: string | null; onDismiss?: () => void; palette: Palette; children: React.ReactNode }) {
  return <Presented open={open} onClose={onClose} title={title} task={{ end, loses }} onDismiss={onDismiss} palette={palette}>{children}</Presented>;
}

export default function Sheet({ open, onClose, palette, tall, title, lead, end, onDismiss, children }: { open: boolean; onClose: () => void; palette: Palette; tall?: boolean;
  title: string | undefined; lead?: React.ReactNode; end?: React.ReactNode; onDismiss?: () => void; children: React.ReactNode }) {
  return <Presented open={open} onClose={onClose} palette={palette} tall={tall} title={title} lead={lead} end={end} onDismiss={onDismiss}>{children}</Presented>;
}

function Presented({ open, onClose, palette, tall, task, title: named, lead, end, onDismiss, children }: { open: boolean; onClose: () => void; palette: Palette; tall?: boolean;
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

  useOnChange([open], () => {
    openNow.current = open;
    if (open) {
      setShown(true);
      drag.set(withTiming(0, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
    } else {
      drag.set(withTiming(screen, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, done => { if (done) scheduleOnRN(settle); }));
    }
  });

  const swipe = Gesture.Pan()
    .activeOffsetY(10)
    .onUpdate(event => { drag.set(Math.max(0, event.translationY)); })
    .onEnd(event => {
      if (event.translationY > 100 || event.velocityY > 800) scheduleOnRN(onClose);
      else drag.set(withTiming(0, { duration: 180 }));
    });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: drag.get() }] }));
  const dim = useAnimatedStyle(() => ({ opacity: interpolate(drag.get(), [0, screen * 0.6], [1, 0], 'clamp') }));
  const handle = task ? <ModalBar title={title} end={task.end} onEnd={leaving.ask} /> : (
    <GestureDetector gesture={swipe}>
      <View>
        <View style={{ alignItems: 'center', paddingVertical: 10 }}>
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: palette.rule }} />
        </View>
        {title && <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 52 }}>
          {lead}
          <Text accessibilityRole="header" style={{ flex: 1, color: palette.ink, fontSize: 16, fontWeight: '600', paddingHorizontal: 8, textAlign: 'right' }} numberOfLines={1}>{title}</Text>
          {end}
          <StandardButton label="إغلاق" onPress={onClose} kind="close" tone="ink" />
        </View>}
      </View>
    </GestureDetector>
  );
  const size = full ? { flex: 1 }
    : tall ? { height: Math.round((screen - keyboard) * 0.85) } : { maxHeight: '85%' as const };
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
        {!full && <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: SHADE.scrim }, dim]}>
          <Pressable accessible={!title} accessibilityLabel={title ? undefined : 'إغلاق'} onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>}
        {!full && <View pointerEvents="none" style={{ flex: 1 }} />}
        <Animated.View style={[{ direction: 'rtl', ...size, backgroundColor: palette.paper, ...edge, paddingBottom: (keyboard ? 0 : insets.bottom) + 8 }, moved]}>
          {handle}
          <PageWidthProvider value={null}><OutsideCard>{children}</OutsideCard></PageWidthProvider>
        </Animated.View>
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
