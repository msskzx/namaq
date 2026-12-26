import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import type { ClipId } from '@shared/play/clips';
import { LETTER_SAYS, moved, shapeOf, touched, UNTRACED, type Letter } from '@shared/play/letters';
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

export default function LetterTrace({ letter, finished, say, done }: { letter: Letter; finished: boolean; say: (clips: readonly ClipId[]) => void; done: () => void }) {
  const { width, height } = useSceneSize();
  const scale = Math.max(width / DRAWN.width, height / DRAWN.height);
  const left = (width - DRAWN.width * scale) / 2;
  const top = (height - DRAWN.height * scale) / 2;
  const { body, dots, stroke, width: wide, length, points } = shapeOf(letter.id);
  const last = points.length - 1;
  const [followed, setFollowed] = useState(false);
  const [dotted, setDotted] = useState<readonly number[]>([]);
  const trace = useSharedValue(UNTRACED);
  const shown = useSharedValue(0);
  const way = useSharedValue(0);
  const seen = useSharedValue(1);

  useOnChange([followed], () => {
    if (followed) { cancelAnimation(way); way.set(0); } else way.set(withDelay(1200, withRepeat(withTiming(1, { duration: SHOW_WAY, easing: Easing.inOut(Easing.quad) }), -1)));
  });
  useOnChange([followed], () => { if (followed && dotted.length < dots.length) say(LETTER_SAYS.rest(letter)); });
  useOnChange([followed, dotted], () => { if (followed && dotted.length === dots.length) done(); });
  useOnChange([finished], () => { if (finished) seen.set(withTiming(0, { duration: FADE })); });
  useOnLeave(() => { cancelAnimation(way); holdTabSwipe(false); });

  const endStroke = () => { buzz(); setFollowed(true); };
  const touchDot = (x: number, y: number) => {
    const start = followed ? Infinity : Math.hypot(points[trace.get().at][0] - x, points[trace.get().at][1] - y);
    const far = dots.map(dot => Math.hypot(dot.x - x, dot.y - y));
    const near = far.map((_, dot) => dot).filter(dot => !dotted.includes(dot) && far[dot] < Math.min(DOT_REACH, start)).sort((one, two) => far[one] - far[two])[0];
    if (near === undefined) return;
    buzz();
    setDotted(before => before.includes(near) ? before : [...before, near]);
  };
  const finger = Gesture.Pan().enabled(!finished).minDistance(0).maxPointers(1)
    .onBegin(event => {
      'worklet';
      const x = (event.x - left) / scale, y = (event.y - top) / scale;
      holdTabSwipe(true);
      trace.set(touched(trace.get(), x, y));
      scheduleOnRN(touchDot, x, y);
    })
    .onUpdate(event => {
      'worklet';
      const before = trace.get();
      if (before.at === last) return;
      const now = moved(points, before, (event.x - left) / scale, (event.y - top) / scale);
      trace.set(now);
      if (now.at === before.at) return;
      if (before.at === 0) { cancelAnimation(way); way.set(0); }
      shown.set(withTiming(now.at / last, { duration: 90 }));
      if (now.at === last) scheduleOnRN(endStroke);
    })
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
            {dots.map((dot, i) => <Path key={dot.outline} d={dot.outline} fill={PLAY_ART.letter} opacity={dotted.includes(i) ? 1 : FAINT} />)}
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
