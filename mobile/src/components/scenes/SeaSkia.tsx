import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { SEA_SKSL } from './seaShader';

const SEA = Skia.RuntimeEffect.Make(SEA_SKSL);

type Shot = { water: number; depth: number; swell: number; rows2: number; cloud: number; night: number; topdown: number; zoom: number;
  internal: number; light: number; span: number };
const KEYS = ['water', 'depth', 'swell', 'rows2', 'cloud', 'night', 'topdown', 'zoom', 'internal', 'light', 'span'] as const;

export const SHOTS: Shot[] = [
  { water: 0.64, depth: 0, swell: 0.55, rows2: 0.45, cloud: 0.25, night: 0, topdown: 0, zoom: 1, internal: 0.6, light: 1, span: 40 },
  { water: 0.64, depth: 0, swell: 0.5, rows2: 0, cloud: 0.2, night: 0, topdown: 1, zoom: 1.2, internal: 1, light: 1, span: 40 },
  { water: 0.36, depth: 0, swell: 0.85, rows2: 0, cloud: 0.5, night: 0, topdown: 0, zoom: 1, internal: 0.3, light: 0.8, span: 26 },
  { water: 0.44, depth: 0, swell: 1, rows2: 1, cloud: 0.7, night: 0, topdown: 0, zoom: 1, internal: 1, light: 0.68, span: 24 },
  { water: 0.47, depth: 0, swell: 1, rows2: 1, cloud: 1, night: 0, topdown: 0, zoom: 1, internal: 0.6, light: 0.55, span: 40 },
  { water: 0.1, depth: 0.25, swell: 1, rows2: 1, cloud: 1, night: 1, topdown: 0, zoom: 1, internal: 0.4, light: 0.12, span: 40 },
  { water: -0.05, depth: 0.7, swell: 1, rows2: 1, cloud: 1, night: 1, topdown: 0, zoom: 1, internal: 0, light: 0.03, span: 40 },
  { water: -0.05, depth: 1, swell: 1, rows2: 1, cloud: 1, night: 1, topdown: 0, zoom: 1, internal: 0, light: 0, span: 40 },
];
const RECITED: Partial<Shot> = { swell: 0.4, rows2: 0.5, cloud: 0.6, night: 0.35, light: -0.4 };

export function shotAt(look: number, recited = 0): Shot {
  'worklet';
  const at = Math.max(0, Math.min(SHOTS.length - 1, look));
  const i = Math.min(SHOTS.length - 2, Math.floor(at)), f = at - i, a = SHOTS[i], b = SHOTS[i + 1];
  const shot = { ...a };
  for (const key of KEYS) shot[key] = a[key] + (b[key] - a[key]) * f + (RECITED[key] ?? 0) * recited * (1 - Math.min(1, at));
  return shot;
}

export default function SeaSkia({ look, recited, width: W, height: H, still = false }: { look: SharedValue<number>; recited?: SharedValue<number>;
  width: number; height: number; still?: boolean }) {
  const reduced = useReducedMotion();
  const clock = useSharedValue(3);
  useFrameCallback(frame => { clock.set(3 + (frame.timeSinceFirstFrame ?? 0) / 1000); }, !still && !reduced);
  const uniforms = useDerivedValue(() => ({ res: [W, H], time: clock.get(), ...shotAt(look.get(), recited?.get() ?? 0) }));
  if (!SEA) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Fill><Shader source={SEA} uniforms={uniforms} /></Fill>
    </Canvas>
  );
}
