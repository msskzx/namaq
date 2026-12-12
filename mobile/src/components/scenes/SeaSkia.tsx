import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { reportError } from '@shared/errors';
import { SEA_SKSL } from './seaShader';
import { CLOUD_START, SEA_COLOURS, cloudSpeed, shotAt } from './seaShots';

const SEA = Skia.RuntimeEffect.Make(SEA_SKSL);
if (!SEA) reportError('sea: shader', new Error('the sea shader did not compile on this device'));

export default function SeaSkia({ look, recited, width: W, height: H, still = false }: { look: SharedValue<number>; recited?: SharedValue<number>;
  width: number; height: number; still?: boolean }) {
  const reduced = useReducedMotion();
  const clock = useSharedValue(3);
  const drift = useSharedValue(CLOUD_START);
  useFrameCallback(frame => {
    clock.set(3 + (frame.timeSinceFirstFrame ?? 0) / 1000);
    const wind = shotAt(look.get(), recited?.get() ?? 0).wind;
    drift.set(drift.get() + cloudSpeed(wind) * Math.min(0.1, (frame.timeSincePreviousFrame ?? 0) / 1000));
  }, !still && !reduced);
  const uniforms = useDerivedValue(() => ({ res: [W, H], time: clock.get(), drift: drift.get(), ...shotAt(look.get(), recited?.get() ?? 0), ...SEA_COLOURS }));
  if (!SEA) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Fill><Shader source={SEA} uniforms={uniforms} /></Fill>
    </Canvas>
  );
}
