import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { reportError } from '@shared/errors';
import { useAppActive } from '@/lib/hooks/useAppActive';
import { useFramesRunning } from '@/lib/hooks/useFramesRunning';
import { SEA_SKSL } from './seaShader';
import { CLOUD_START, SEA_COLOURS, cloudSpeed, shotAt } from './seaShots';

const SEA = Skia.RuntimeEffect.Make(SEA_SKSL);
if (!SEA) reportError('sea: shader', new Error('the sea shader did not compile on this device'));

const HALF = 0.5;
const FRAME = 0.03;

export default function SeaSkia({ look, recited, width: W, height: H, still = false, full = false }: { look: SharedValue<number>; recited?: SharedValue<number>;
  width: number; height: number; still?: boolean; full?: boolean }) {
  const detail = full ? 1 : HALF;
  const frame = full ? 0 : FRAME;
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  const active = useAppActive();
  const clock = useSharedValue(3);
  const drift = useSharedValue(CLOUD_START);
  const last = useSharedValue(0);
  const frames = useFrameCallback(now => {
    'worklet';
    const before = last.get();
    if (before && now.timestamp - before < frame * 1000) return;
    last.set(now.timestamp);
    if (!before) return;
    const shot = shotAt(look.get(), recited?.get() ?? 0);
    if (shot.night >= 0.999) return;
    const step = Math.min(0.1, (now.timestamp - before) / 1000);
    clock.set(clock.get() + step);
    drift.set(drift.get() + cloudSpeed(shot.wind) * step);
  }, false);
  useFramesRunning(frames, !still && !reduced && focused && active);
  const uniforms = useDerivedValue(() => ({ res: [W, H], time: clock.get(), drift: drift.get(), detail, ...shotAt(look.get(), recited?.get() ?? 0), ...SEA_COLOURS }));
  if (!SEA) return null;
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: W * detail, height: H * detail, transformOrigin: 'top left', transform: [{ scale: 1 / detail }] }} pointerEvents="none">
      <Canvas style={{ width: W * detail, height: H * detail }}>
        <Fill><Shader source={SEA} uniforms={uniforms} /></Fill>
      </Canvas>
    </View>
  );
}
