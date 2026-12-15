import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { Image, PixelRatio, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { reportError } from '@shared/errors';
import { useAppActive } from '@/lib/hooks/useAppActive';
import { GALAXY_SKSL } from './galaxyShader';
import { TIME_SCALE, galaxyUniforms } from './galaxyLook';

const GALAXY = Skia.RuntimeEffect.Make(GALAXY_SKSL);
if (!GALAXY) reportError('galaxy: shader', new Error('the galaxy shader did not compile on this device'));

const FRAME = 1 / 30;
const STILL_SCALE = 2;
const stills = new Map<string, string>();

function still(width: number, height: number): string | null {
  const key = `${width}x${height}`;
  const kept = stills.get(key);
  if (kept) return kept;
  if (!GALAXY) return null;
  const surface = Skia.Surface.MakeOffscreen(Math.round(width * STILL_SCALE), Math.round(height * STILL_SCALE));
  if (!surface) return null;
  const paint = Skia.Paint();
  paint.setShader(GALAXY.makeShader(Object.values(galaxyUniforms(width, height, 0, 1 / STILL_SCALE)).flat()));
  const canvas = surface.getCanvas();
  canvas.scale(STILL_SCALE, STILL_SCALE);
  canvas.drawPaint(paint);
  surface.flush();
  const uri = `data:image/png;base64,${surface.makeImageSnapshot().encodeToBase64()}`;
  stills.set(key, uri);
  return uri;
}

function Live({ width, height }: { width: number; height: number }) {
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  const active = useAppActive();
  const clock = useSharedValue(0);
  const last = useSharedValue(0);
  const px = 1 / PixelRatio.get();
  useFrameCallback(now => {
    const before = last.get();
    if (before && now.timestamp - before < FRAME * 1000) return;
    last.set(now.timestamp);
    if (!before) return;
    clock.set(clock.get() + Math.min(0.1, (now.timestamp - before) / 1000) * TIME_SCALE);
  }, !reduced && focused && active);
  const fixed = galaxyUniforms(width, height, 0, px);
  const uniforms = useDerivedValue(() => ({ ...fixed, time: clock.get() }));
  if (!GALAXY) return null;
  return (
    <Canvas style={{ width, height }}>
      <Fill><Shader source={GALAXY} uniforms={uniforms} /></Fill>
    </Canvas>
  );
}

export default function GalaxySkia({ width, height, moving }: { width: number; height: number; moving: boolean }) {
  if (moving) return <Live width={width} height={height} />;
  const uri = still(width, height);
  return uri ? <View style={{ width, height }}><Image source={{ uri }} style={{ width, height }} /></View> : null;
}
