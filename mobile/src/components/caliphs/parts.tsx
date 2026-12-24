import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { FadeEdge } from '@/ui/FadeCut';
import { usePackedPicture } from '@/lib/hooks/usePackedPicture';
import { dark } from '@/lib/theme';
import { ease } from '../umar/model';
import type { Art } from './art';
import { PACKS } from './packs';

export type Shot = { k: number; t: SharedValue<number>; life: SharedValue<number>; from: number; cue: Readonly<Record<string, number>> };
export type Pose = { o?: number; x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number };
type Moved = { t?: SharedValue<number>; life?: SharedValue<number>; pose?: (now: number, beat: number) => Pose };
type Drive = (now: number) => number;
type Place = { k: number; x: number; y: number; w: number; h: number };

const STARTS = 0.15;

export const part = (now: number, step: number, from: number, to: number) => { 'worklet'; return ease((now - step + 1 - from) / (to - from)); };
export const go = (now: number, step: number) => { 'worklet'; return part(now, step, STARTS, 1); };
export const slow = (now: number, from: number, to: number) => { 'worklet'; return Math.max(0, Math.min(1, (now - from) / (to - from))); };

const turned = (pose: Pose, k: number) => {
  'worklet';
  const s = pose.s ?? 1;
  return { opacity: pose.o ?? 1, transform: [{ translateX: (pose.x ?? 0) * k }, { translateY: (pose.y ?? 0) * k }, { rotate: `${pose.r ?? 0}deg` }, { scaleX: s * (pose.sx ?? 1) }, { scaleY: s * (pose.sy ?? 1) }] };
};

const boxed = ({ k, x, y, w, h }: Place) => ({ position: 'absolute' as const, left: x * k, top: y * k, width: w * k, height: h * k });
const about = ({ k, x, y }: Place, pivot?: readonly [number, number]) => (pivot ? { transformOrigin: [(pivot[0] - x) * k, (pivot[1] - y) * k, 0] } : undefined);

export function Picture({ art, style }: { art: Art; style: ComponentProps<typeof Animated.Image>['style'] }) {
  const uri = usePackedPicture(PACKS[art.pack], art.name);
  return <Animated.Image source={uri ? { uri } : undefined} resizeMode="stretch" fadeDuration={0} accessible={false} style={style} />;
}

export function Layer({ art, k, pivot, t, life, pose }: Moved & { art: Art; k: number; pivot?: readonly [number, number] }) {
  const place = { k, ...art };
  const style = useAnimatedStyle(() => (pose ? turned(pose(t ? t.get() : 0, life ? life.get() : 0), k) : {}));
  return <Picture art={art} style={[boxed(place), about(place, pivot), style]} />;
}

export function Group({ k, pivot, t, pose, children }: { k: number; pivot?: readonly [number, number]; t: SharedValue<number>; pose: (now: number) => Pose; children: ReactNode }) {
  const place = { k, x: 0, y: 0, w: 440, h: 528 };
  const style = useAnimatedStyle(() => turned(pose(t.get()), k));
  return <Animated.View style={[boxed(place), about(place, pivot), style]}>{children}</Animated.View>;
}

export function Veil({ tone, t, shade }: { tone: string; t: SharedValue<number>; shade: Drive }) {
  const style = useAnimatedStyle(() => ({ opacity: shade(t.get()) }));
  return <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: tone }, style]} />;
}

export function Grow({ art, k, up = false, t, grown }: { art: Art; k: number; up?: boolean; t: SharedValue<number>; grown: Drive }) {
  const tall = art.h * k;
  const away = up ? tall : -tall;
  const outer = useAnimatedStyle(() => ({ transform: [{ translateY: away * (1 - grown(t.get())) }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ translateY: -away * (1 - grown(t.get())) }] }));
  return (
    <View style={[boxed({ k, ...art }), { overflow: 'hidden' }]}>
      <Animated.View style={[{ width: art.w * k, height: tall, overflow: 'hidden' }, outer]}>
        <Picture art={art} style={[{ width: art.w * k, height: tall }, inner]} />
      </Animated.View>
    </View>
  );
}

export function GroundFade({ height, solid, fade, tone }: { height: number; solid: number; fade: number; tone: string }) {
  const low = Math.ceil(height * solid);
  const tall = Math.ceil(height * fade);
  return <>
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: low - 1, height: tall }}><FadeEdge height={tall} palette={dark} tone={tone} /></View>
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: low + 1, backgroundColor: tone }} />
  </>;
}
