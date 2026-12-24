import { useCallback, useState } from 'react';
import { Canvas, createPicture, Picture, Skia, type SkImage } from '@shopify/react-native-skia';
import { useIsFocused } from 'expo-router';
import { useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { calm, grow, shown } from '@shared/scenes/live/growth';
import type { Shot } from '@shared/scenes/live';
import { useAppActive } from '@/lib/hooks/useAppActive';
import { useFrames } from '@/lib/hooks/useFrames';
import { useSceneSheet } from '@/lib/hooks/useSceneSheet';
import { drawnPen, grainOver, overWhole } from './drawnPen';
import type { SceneAssets } from './drawn/assets';

const FRAME = 1000 / 30;
const SLACK = 4;
const PAPER = 'paper';

export type Brush = { grown: SharedValue<number[]>; wind: SharedValue<number>; held: SharedValue<boolean> };

function Sheet({ name, source, onChange }: { name: string; source: number; onChange: (name: string, image: SkImage | null) => void }) {
  useSceneSheet(name, source, onChange);
  return null;
}

export default function DrawnSkia({ assets, shots, at, page, width, height, brush }: { assets: SceneAssets; shots: readonly Shot[]; at: SharedValue<number>; page: number;
  width: number; height: number; brush: Brush }) {
  const focused = useIsFocused();
  const active = useAppActive();
  const { grown, wind, held } = brush;
  const clock = useSharedValue(0);
  const last = useSharedValue(0);
  const [sheets, setSheets] = useState<Record<string, SkImage>>({});
  const onSheet = useCallback((name: string, image: SkImage | null) => setSheets(before => {
    const { [name]: _, ...rest } = before;
    return image ? { ...rest, [name]: image } : rest;
  }), []);
  const wanted = [...new Set([PAPER, ...shots.slice(Math.max(0, page - 1), page + 2).flatMap(shot => shot.sheets)])];
  const lengths = shots.map(shot => shot.length);
  useFrames(now => {
    'worklet';
    const before = last.get();
    if (before && now.timestamp - before < FRAME - SLACK) return;
    last.set(now.timestamp);
    if (!before) return;
    const step = Math.min(0.1, (now.timestamp - before) / 1000);
    clock.set(clock.get() + step);
    wind.set(calm(wind.get(), step));
    grown.set(grown.get().map((each, i) => grow(each, lengths[i], i ? at.get() - i + 1 : 1, step, held.get())));
  }, focused && active);
  const picture = useDerivedValue(() => createPicture(canvas => {
    'worklet';
    const paper = sheets[PAPER];
    if (!paper) return;
    overWhole(canvas, width, height);
    const here = at.get();
    for (let i = Math.max(0, Math.floor(here)); i < Math.min(shots.length, Math.floor(here) + 2); i++) {
      const { frame, length, sheets: own } = shots[i];
      const alpha = shown(here, i);
      if (alpha <= 0 || !own.every(name => sheets[name])) continue;
      if (alpha < 1) {
        const veil = Skia.Paint();
        veil.setAlphaf(alpha);
        canvas.saveLayer(veil);
      }
      frame(drawnPen(canvas, sheets, assets.places[i]), { grown: grown.get()[i], length, clock: clock.get(), wind: wind.get() });
      grainOver(canvas, paper);
      if (alpha < 1) canvas.restore();
    }
  }, { width, height }));
  return (
    <>
      {wanted.map(name => <Sheet key={name} name={name} source={assets.sheets[name]} onChange={onSheet} />)}
      <Canvas style={{ position: 'absolute', left: 0, top: 0, width, height }} pointerEvents="none"><Picture picture={picture} /></Canvas>
    </>
  );
}
