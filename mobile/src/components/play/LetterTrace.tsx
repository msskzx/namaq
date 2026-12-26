import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { LETTER_SAYS, shapeOf, traced, type Letter } from '@shared/play/letters';
import { useSceneSize } from '@/components/scenes/SceneFrame';
import { buzz } from '@/lib/haptics';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { holdTabSwipe } from '@/lib/tabSwipe';
import { PLAY_ART } from '@/lib/theme';
import { DRAWN } from './pictures';

const Stroke = Animated.createAnimatedComponent(Path);
const FAINT = 0.3;
const FADE = 700;
const DOT_REACH = 72;
const HEAD = 34;
const SHOW_WAY = 2600;

export default function LetterTrace({ letter, finished, say, done }: { letter: Letter; finished: boolean; say: (text: string) => void; done: () => void }) {
  const { width, height } = useSceneSize();
  const scale = Math.max(width / DRAWN.width, height / DRAWN.height);
  const left = (width - DRAWN.width * scale) / 2;
  const top = (height - DRAWN.height * scale) / 2;
  const { body, dots, stroke, width: wide, length, points } = shapeOf(letter.id);
  const last = points.length - 1;
  const [followed, setFollowed] = useState(false);
  const [touched, setTouched] = useState<readonly number[]>([]);
  const at = useSharedValue(0);
  const shown = useSharedValue(0);
  const way = useSharedValue(0);
  const seen = useSharedValue(1);

  useOnChange([followed], () => {
    if (followed) { cancelAnimation(way); way.set(0); } else way.set(withDelay(1200, withRepeat(withTiming(1, { duration: SHOW_WAY, easing: Easing.inOut(Easing.quad) }), -1)));
  });
  useOnChange([finished], () => { if (finished) seen.set(withTiming(0, { duration: FADE })); });
  useOnLeave(() => { cancelAnimation(way); holdTabSwipe(false); });

  const endStroke = () => {
    buzz();
    setFollowed(true);
    if (touched.length === dots.length) done();
    else say(LETTER_SAYS.rest(letter));
  };
  const touchDot = (x: number, y: number) => {
    const start = followed ? Infinity : Math.hypot(points[at.get()][0] - x, points[at.get()][1] - y);
    const far = dots.map(dot => Math.hypot(dot.x - x, dot.y - y));
    const near = far.map((_, dot) => dot).filter(dot => !touched.includes(dot) && far[dot] < Math.min(DOT_REACH, start)).sort((one, two) => far[one] - far[two])[0];
    if (near === undefined) return;
    buzz();
    const now = [...touched, near];
    setTouched(now);
    if (followed && now.length === dots.length) done();
  };
  const follow = (x: number, y: number) => {
    'worklet';
    if (at.get() >= last) return;
    const now = traced(points, at.get(), x, y);
    if (now === at.get()) return;
    if (at.get() === 0) { cancelAnimation(way); way.set(0); }
    at.set(now);
    shown.set(withTiming(now / last, { duration: 90 }));
    if (now === last) scheduleOnRN(endStroke);
  };
  const finger = Gesture.Pan().enabled(!finished).minDistance(0).maxPointers(1)
    .onBegin(event => {
      'worklet';
      holdTabSwipe(true);
      const x = (event.x - left) / scale, y = (event.y - top) / scale;
      follow(x, y);
      scheduleOnRN(touchDot, x, y);
    })
    .onUpdate(event => { 'worklet'; follow((event.x - left) / scale, (event.y - top) / scale); })
    .onFinalize(() => { 'worklet'; holdTabSwipe(false); });

  const filled = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - shown.get()) }));
  const placed = (share: number) => {
    'worklet';
    const [x, y] = points[Math.max(0, Math.min(last, Math.round(share * last)))];
    return [{ translateX: x - HEAD / 2 }, { translateY: y - HEAD / 2 }];
  };
  const head = useAnimatedStyle(() => ({ transform: placed(shown.get()) }));
  const guide = useAnimatedStyle(() => ({ opacity: interpolate(way.get(), [0, 0.08, 0.9, 1], [0, 0.7, 0.7, 0]), transform: placed(way.get()) }));
  const fade = useAnimatedStyle(() => ({ opacity: seen.get() }));
  const clip = `letter${letter.id.codePointAt(0)}`;
  const round = { position: 'absolute' as const, left: 0, top: 0, width: HEAD, height: HEAD, borderRadius: HEAD / 2 };

  return (
    <GestureDetector gesture={finger}>
      <Animated.View collapsable={false} pointerEvents={finished ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, { backgroundColor: PLAY_ART.dim }, fade]} accessible={!finished} accessibilityRole="button" accessibilityLabel={`حرف ${letter.name}`}
        accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={done}>
        <View style={{ position: 'absolute', left, top, width: DRAWN.width, height: DRAWN.height, transform: [{ scale }], transformOrigin: 'top left' }}>
          <Svg width={DRAWN.width} height={DRAWN.height} viewBox={`0 0 ${DRAWN.width} ${DRAWN.height}`}>
            <Defs><ClipPath id={clip}><Path d={body} /></ClipPath></Defs>
            <Path d={body} fill={PLAY_ART.letter} opacity={FAINT} />
            {dots.map((dot, i) => <Path key={dot.outline} d={dot.outline} fill={PLAY_ART.letter} opacity={touched.includes(i) ? 1 : FAINT} />)}
            {followed ? <Path d={body} fill={PLAY_ART.letter} /> : (
              <G clipPath={`url(#${clip})`}>
                <Stroke d={stroke} fill="none" stroke={PLAY_ART.letter} strokeWidth={wide} strokeLinejoin="round" strokeDasharray={`${length} ${length + wide}`} animatedProps={filled} />
              </G>
            )}
          </Svg>
          {followed ? null : <>
            <Animated.View style={[round, { backgroundColor: PLAY_ART.letter }, guide]} />
            <Animated.View testID="letter-head" style={[round, { borderWidth: 5, borderColor: PLAY_ART.letter, backgroundColor: PLAY_ART.shade }, head]} />
          </>}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
