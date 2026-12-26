import { Canvas, Fill, Points, PointMode, Shader, Skia, StrokeCap } from '@shopify/react-native-skia';
import { Image, PixelRatio, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';
import { reportError } from '@shared/errors';
import { bulgeAt, bulgeStars } from '@shared/scenes/galaxy';
import { RAHMAN_ART } from '@/lib/theme';
import { useAppActive } from '@/lib/hooks/useAppActive';
import { useFramesRunning } from '@/lib/hooks/useFramesRunning';
import { GALAXY_SKSL } from './galaxyShader';
import { BULGE_DOTS, TIME_SCALE, galaxyRadius, galaxyUniforms } from './galaxyLook';

const GALAXY = Skia.RuntimeEffect.Make(GALAXY_SKSL);
if (!GALAXY) reportError('galaxy: shader', new Error('the galaxy shader did not compile on this device'));

const FRAME = 1 / 30;
const SLACK_MS = 4;
const STARS = bulgeStars();
const SMALL = STARS.filter(star => !star.big);
const BIG = STARS.filter(star => star.big);

function placed(stars: typeof STARS, t: number, cx: number, cy: number, radius: number) {
  'worklet';
  return stars.map(star => { const [x, y] = bulgeAt(star, t); return { x: cx + x * radius, y: cy + y * radius }; });
}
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
  const radius = galaxyRadius(width, height);
  for (const [stars, size] of [[SMALL, BULGE_DOTS.small], [BIG, BULGE_DOTS.big]] as const) {
    const ink = Skia.Paint();
    ink.setColor(Skia.Color(RAHMAN_ART.table));
    ink.setAlphaf(BULGE_DOTS.ink);
    ink.setStrokeWidth(size);
    ink.setStrokeCap(StrokeCap.Round);
    canvas.drawPoints(PointMode.Points, placed(stars, 0, width / 2, height / 2, radius), ink);
  }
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
  const frames = useFrameCallback(now => {
    'worklet';
    const before = last.get();
    if (before && now.timestamp - before < FRAME * 1000 - SLACK_MS) return;
    last.set(now.timestamp);
    if (!before) return;
    clock.set(clock.get() + Math.min(0.1, (now.timestamp - before) / 1000) * TIME_SCALE);
  }, false);
  useFramesRunning(frames, !reduced && focused && active);
  const fixed = galaxyUniforms(width, height, 0, px);
  const uniforms = useDerivedValue(() => ({ ...fixed, time: clock.get() }));
  const radius = galaxyRadius(width, height);
  const small = useDerivedValue(() => placed(SMALL, clock.get(), width / 2, height / 2, radius));
  const big = useDerivedValue(() => placed(BIG, clock.get(), width / 2, height / 2, radius));
  if (!GALAXY) return null;
  return (
    <Canvas style={{ width, height }}>
      <Fill><Shader source={GALAXY} uniforms={uniforms} /></Fill>
      <Points points={small} mode="points" color={RAHMAN_ART.table} opacity={BULGE_DOTS.ink} strokeWidth={BULGE_DOTS.small} strokeCap="round" />
      <Points points={big} mode="points" color={RAHMAN_ART.table} opacity={BULGE_DOTS.ink} strokeWidth={BULGE_DOTS.big} strokeCap="round" />
    </Canvas>
  );
}

export default function GalaxySkia({ width, height, moving }: { width: number; height: number; moving: boolean }) {
  if (moving) return <Live width={width} height={height} />;
  const uri = still(width, height);
  return uri ? <View style={{ width, height }}><Image source={{ uri }} style={{ width, height }} /></View> : null;
}
