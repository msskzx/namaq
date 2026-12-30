import { useContext, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { measure, scrollTo, useAnimatedRef, useAnimatedStyle, useFrameCallback, useScrollOffset, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Check, GripVertical } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import { FadeEdge } from '@/ui/FadeCut';
import OrderResult, { GAP, NUMBER, ROW, useOrderClock } from '@/ui/OrderResult';
import { QuestionMoved } from '@/ui/QuestionScroll';
import { useHoldPager } from '@/ui/Pager';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { num } from '@shared/quran/arabicNumber';
import { boxNumbers, trayResults } from '@shared/quiz/orderTray';
import { listStart, moveTo, placeAfter, sentList } from '@shared/quiz/orderList';
import { picksOf } from '@shared/quiz/choiceKinds';
import { sentOrder } from '@shared/quiz/orderAnswer';
import { CARD, type Palette } from '@/lib/theme';
import { holdTabSwipe } from '@/lib/tabSwipe';

type Hand = 'row' | 'grip';
type Choice = { value: string; labelArabic: string };
const GRIP = 16;
const GRIP_AT = 10;
const GRIP_ROOM = GRIP_AT + GRIP + 6;
const GRIP_TOUCH = 48;
const STEP = ROW + GAP;
const EDGE = 56;
const EDGE_FADE = 40;
const SCROLL_PER_FRAME = 7;
const MOVE_FROM = 2;
const TAP_SLIP = 10;
const LIFT_AFTER = 180;
const NONE = -1;

function Row({ id, open, instant, gripped, places, lifted, from, target, palette, onTap, grab, follow, release, abandon, label, accessibilityLabel, onUp, onDown }: {
  id: number; open: boolean; instant: boolean; gripped: boolean; places: SharedValue<number[]>; lifted: SharedValue<number>; from: SharedValue<number>; target: SharedValue<number>; palette: Palette; onTap?: () => void;
  grab: (id: number, x: number, y: number) => void; follow: (id: number, x: number, y: number) => void; release: (id: number) => void;
  abandon: (id: number) => void; label: string; accessibilityLabel: string; onUp?: () => void; onDown?: () => void;
}) {
  useOnLeave(() => abandon(id));
  const heldBy = useSharedValue<Hand | null>(null);
  const dragged = (pan: ReturnType<typeof Gesture.Pan>, hand: Hand) => pan.enabled(open)
    .onStart(event => { 'worklet'; heldBy.set(hand); holdTabSwipe(true); grab(id, event.absoluteX, event.absoluteY); })
    .onUpdate(event => { 'worklet'; follow(id, event.absoluteX, event.absoluteY); })
    .onFinalize(() => { 'worklet'; if (heldBy.get() !== hand) return; heldBy.set(null); holdTabSwipe(false); release(id); });
  const lift = dragged(instant ? Gesture.Pan().minDistance(MOVE_FROM) : Gesture.Pan().activateAfterLongPress(LIFT_AFTER), 'row');
  const gripLift = dragged(Gesture.Pan().minDistance(MOVE_FROM), 'grip');
  const tap = Gesture.Tap().maxDistance(instant ? MOVE_FROM : TAP_SLIP).onEnd(() => { 'worklet'; if (onTap) scheduleOnRN(onTap); });
  const look = useAnimatedStyle(() => {
    const up = lifted.get() === id;
    const at = target.get() === NONE ? places.get()[id] : placeAfter(places.get()[id], from.get(), target.get());
    return { borderColor: up ? palette.accent : palette.rule, borderStyle: up ? 'dashed' : 'solid', borderWidth: up ? 1.5 : 1, transform: [{ translateY: (at - id) * STEP }] };
  });
  const words = useAnimatedStyle(() => ({ opacity: lifted.get() === id ? 0 : 1 }));
  const actions = [...(onUp ? [{ name: 'up', label: 'انقل إلى أعلى' }] : []), ...(onDown ? [{ name: 'down', label: 'انقل إلى أسفل' }] : []), ...(onTap ? [{ name: 'activate' }] : [])];
  return (
    <GestureDetector gesture={Gesture.Exclusive(lift, tap)}>
      <Animated.View testID="order-row" accessible accessibilityRole={onTap ? 'button' : undefined} accessibilityLabel={accessibilityLabel} accessibilityActions={actions}
        onAccessibilityAction={event => { const name = event.nativeEvent.actionName; if (name === 'up') onUp?.(); else if (name === 'down') onDown?.(); else if (name === 'activate') onTap?.(); }}
        style={[{ height: ROW, justifyContent: 'center', paddingHorizontal: 12, paddingLeft: open ? GRIP_ROOM : 12, backgroundColor: palette.card, ...CARD }, look]}>
        <Animated.View style={words}>
          <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{label}</Text>
        </Animated.View>
        {open && <Grip palette={palette} />}
        {open && gripped && <GestureDetector gesture={gripLift}><View testID="order-grip" collapsable={false} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: GRIP_TOUCH }} /></GestureDetector>}
      </Animated.View>
    </GestureDetector>
  );
}

function Grip({ palette }: { palette: Palette }) {
  return <View pointerEvents="none" style={{ position: 'absolute', left: GRIP_AT, top: 0, bottom: 0, justifyContent: 'center' }}><GripVertical size={GRIP} color={palette.muted} /></View>;
}

export default function OrderTray({ question, picked, palette, onPick, onDraft, onRetry, onLook, onBox, pinned = false, start, header, footer, moves = 'اسحب السورة إلى مكانها', taps, done = 'تحقق' }: {
  question: { key: string; choices: Choice[]; order?: string[] };
  picked: string | undefined;
  palette: Palette;
  onPick?: (value: string) => void;
  onDraft?: (value: string) => void;
  onRetry?: (start: string) => void;
  onLook?: (surah: number) => void;
  onBox?: (surah: number) => void;
  pinned?: boolean;
  start?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  moves?: string;
  taps?: string;
  done?: string;
}) {
  const values = question.choices.map(choice => choice.value);
  const numbers = boxNumbers(values);
  const label = (value: string) => question.choices.find(choice => choice.value === value)?.labelArabic ?? value;
  const [list, setList] = useState<string[]>(() => {
    const given = picksOf(start).filter(value => values.includes(value));
    return given.length === values.length ? given : listStart(values, question.order ?? numbers.map(String));
  });
  const [held, setHeld] = useState<string | null>(null);
  const holdPager = useHoldPager();
  const onScroll = useContext(QuestionMoved);
  const root = useAnimatedRef<Animated.View>();
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const rowsRef = useAnimatedRef<Animated.View>();
  const scrolled = useScrollOffset(scroller);
  const places = useSharedValue(values.map(value => list.indexOf(value)));
  const lifted = useSharedValue(NONE);
  const target = useSharedValue(NONE);
  const from = useSharedValue(NONE);
  const fingerX = useSharedValue(0);
  const fingerY = useSharedValue(0);
  const tall = useSharedValue(0);
  const grabbedY = useSharedValue(0);
  const [room, setRoom] = useState(0);
  const [rowsTall, setRowsTall] = useState(0);
  const long = pinned && room > 0 && rowsTall > room + 1;
  const above = useAnimatedStyle(() => ({ opacity: long && scrolled.get() > 1 ? 1 : 0 }));
  const below = useAnimatedStyle(() => ({ opacity: long && scrolled.get() < rowsTall - room - 1 ? 1 : 0 }));
  const answered = picked !== undefined && !!question.order?.length;
  const clock = useOrderClock(answered, question.order ?? [], picked);

  const latest = useRef(list);
  const change = (next: string[]) => {
    if (next.every((value, i) => value === latest.current[i])) return;
    latest.current = next;
    setList(next);
    onDraft?.(sentList(next));
  };
  const nudge = (value: string, at: number) => {
    const next = moveTo(latest.current, value, at);
    places.set(values.map(each => next.indexOf(each)));
    change(next);
  };

  const count = values.length;
  const aim = () => {
    'worklet';
    const rows = measure(rowsRef);
    if (!rows) return;
    const at = Math.min(count - 1, Math.max(0, Math.floor((fingerY.get() - rows.pageY) / STEP)));
    target.set(at);
  };
  const move = (x: number, y: number) => {
    'worklet';
    fingerX.set(x);
    fingerY.set(y);
    aim();
  };

  const autoScroll = useFrameCallback(() => {
    'worklet';
    if (lifted.get() === NONE || !pinned) return;
    const box = measure(scroller);
    if (!box) return;
    const fromTop = fingerY.get() - box.pageY;
    const fromBottom = box.pageY + box.height - fingerY.get();
    const travel = fingerY.get() - grabbedY.get();
    const step = fromTop < EDGE && travel < -ROW / 2 ? -SCROLL_PER_FRAME : fromBottom < EDGE && travel > ROW / 2 ? SCROLL_PER_FRAME : 0;
    const end = Math.max(0, tall.get() - box.height);
    const to = Math.min(end, Math.max(0, scrolled.get() + step));
    if (to === scrolled.get()) return;
    scrollTo(scroller, 0, to, false);
    aim();
  }, false);

  const lift = (id: number) => {
    setHeld(values[id]);
    holdPager(true);
    autoScroll.setActive(true);
  };
  const grab = (id: number, x: number, y: number) => {
    'worklet';
    if (lifted.get() !== NONE) return;
    from.set(places.get()[id]);
    lifted.set(id);
    target.set(NONE);
    grabbedY.set(y);
    scheduleOnRN(lift, id);
    move(x, y);
  };
  const follow = (id: number, x: number, y: number) => {
    'worklet';
    if (lifted.get() === id) move(x, y);
  };
  const drop = (id: number, at: number) => {
    autoScroll.setActive(false);
    setHeld(null);
    holdPager(false);
    if (at >= 0) change(moveTo(latest.current, values[id], at));
  };
  const release = (id: number) => {
    'worklet';
    if (lifted.get() !== id) return;
    const dropped = target.get();
    if (dropped !== NONE) places.set(places.get().map(at => placeAfter(at, from.get(), dropped)));
    lifted.set(NONE);
    target.set(NONE);
    scheduleOnRN(drop, id, dropped);
  };
  const abandon = (id: number) => {
    if (lifted.get() !== id) return;
    lifted.set(NONE);
    target.set(NONE);
    drop(id, NONE);
  };

  const ghost = useAnimatedStyle(() => {
    const frame = measure(root);
    const rows = measure(rowsRef);
    const width = rows ? rows.width : 160;
    const opacity = lifted.get() === NONE ? 0 : 1;
    return frame && rows ? { width, opacity, transform: [{ translateX: rows.pageX - frame.pageX }, { translateY: fingerY.get() - frame.pageY - ROW / 2 }] } : { width, opacity };
  });

  if (answered) {
    const all = trayResults(question.order!, picked);
    const body = (
      <>
        {header}
        <OrderResult right={question.order!} picked={picked} numbers={numbers} label={label} clock={clock} palette={palette} onBox={onBox} taps={taps}>
          {onRetry && all.some(each => each.state !== 'right') && <View style={{ alignItems: 'flex-start' }}>
            <Button variant="primary" label="أعد الخطأ فقط" onPress={() => onRetry(sentOrder(all.map(each => each.state === 'right' ? each.right : '')))} />
          </View>}
        </OrderResult>
        {footer}
      </>
    );
    return pinned
      ? <ScrollView style={{ flex: 1 }} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingBottom: 24, gap: 10 }}>{body}</ScrollView>
      : <View style={{ paddingHorizontal: 16, gap: 10 }}>{body}</View>;
  }

  const open = !!onPick;
  const placed = values.map(value => list.indexOf(value));
  const row = (value: string, id: number) => (
    <Row key={value} id={id} open={open} instant={pinned && !long} gripped={long} places={places} lifted={lifted} from={from} target={target} palette={palette} grab={grab} follow={follow} release={release} abandon={abandon}
      label={label(value)} accessibilityLabel={`${num(numbers[placed[id]])}، ${label(value)}`} onTap={onLook ? () => onLook(Number(value)) : undefined}
      onUp={open && placed[id] > 0 ? () => nudge(value, placed[id] - 1) : undefined}
      onDown={open && placed[id] < count - 1 ? () => nudge(value, placed[id] + 1) : undefined} />
  );

  return (
    <Animated.View ref={root} style={{ flex: pinned ? 1 : undefined, gap: 10 }}>
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        {header}
        {open && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`${onLook ? `${moves}، واضغط لترى البطاقة.` : `${moves}.`}${long ? ' القائمة طويلة: مرّرها بإصبعك، واسحب من النقاط.' : ''}`}</Text>}
      </View>
      <View style={{ flex: pinned ? 1 : undefined }}>
      <Animated.ScrollView ref={scroller} scrollEnabled={long && held === null} onLayout={event => setRoom(event.nativeEvent.layout.height)} onContentSizeChange={(_, height) => { tall.set(height); setRowsTall(height); }}
        style={{ flex: pinned ? 1 : undefined }} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', gap: GAP }}>
          <View style={{ width: NUMBER, gap: GAP }}>
            {numbers.map(n => <View key={n} style={{ height: ROW, justifyContent: 'center' }}><Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center' }}>{num(n)}</Text></View>)}
          </View>
          <Animated.View ref={rowsRef} style={{ flex: 1, gap: GAP }}>{values.map(row)}</Animated.View>
        </View>
      </Animated.ScrollView>
      {long && <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: EDGE_FADE }, above]}><FadeEdge height={EDGE_FADE} side="top" tone={palette.paper} palette={palette} /></Animated.View>}
      {long && <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: 0, left: 0, right: 0, height: EDGE_FADE }, below]}><FadeEdge height={EDGE_FADE} tone={palette.paper} palette={palette} /></Animated.View>}
      </View>
      {open && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: pinned ? 10 : 0 }}>
          <Button variant="primary" Icon={Check} label={done} onPress={() => onPick(sentList(list))} />
        </View>
      )}
      {footer && <View style={{ paddingHorizontal: 16 }}>{footer}</View>}
      {held && (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, height: ROW, borderWidth: 1.5, borderColor: palette.accent,
          backgroundColor: palette.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingLeft: GRIP_ROOM, ...CARD }, ghost]}>
          <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 17 }}>{label(held)}</Text>
          <Grip palette={palette} />
        </Animated.View>
      )}
    </Animated.View>
  );
}
