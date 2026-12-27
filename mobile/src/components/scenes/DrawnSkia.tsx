import { useCallback, useState } from 'react';
import { Canvas, ClipOp, createPicture, Picture, Skia, type SkImage } from '@shopify/react-native-skia';
import { useIsFocused } from 'expo-router';
import { useDerivedValue, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { calm, grow, shown } from '@shared/scenes/live/growth';
import type { Pack } from '@shared/pack';
import type { Shot } from '@shared/scenes/live';
import { HEIGHT, lerp, WIDTH } from '@shared/scenes/live/pen';
import { useAppActive } from '@/lib/hooks/useAppActive';
import { useFramesRunning } from '@/lib/hooks/useFramesRunning';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useSceneSheet } from '@/lib/hooks/useSceneSheet';
import { drawnPen, grainOver, overWhole } from './drawnPen';
import type { SceneAssets } from './drawn/assets';

const FRAME = 1000 / 30;
const SLACK = 4;
export const PAPER = 'paper';

export type Brush = { grown: SharedValue<number[]>; wind: SharedValue<number>; held: SharedValue<boolean> };

export function Sheet({ pack, name, onChange }: { pack: Pack; name: string; onChange: (name: string, image: SkImage | null) => void }) {
  useSceneSheet(pack, name, onChange);
  return null;
}

export function useSheets() {
  const [sheets, setSheets] = useState<Record<string, SkImage>>({});
  const onSheet = useCallback((name: string, image: SkImage | null) => setSheets(before => {
    const { [name]: _, ...rest } = before;
    return image ? { ...rest, [name]: image } : rest;
  }), []);
  return [sheets, onSheet] as const;
}

export default function DrawnSkia({ assets, shots, at, page, width, height, brush, still, onDrawn }: { assets: SceneAssets; shots: readonly Shot[]; at: SharedValue<number>; page: number;
  width: number; height: number; brush: Brush; still: boolean; onDrawn: () => void }) {
  const focused = useIsFocused();
  const active = useAppActive();
  const { grown, wind, held } = brush;
  const clock = useSharedValue(0);
  const last = useSharedValue(0);
  const [sheets, onSheet] = useSheets();
  const grainy = PAPER in assets.sheets.places;
  const wanted = [...new Set([...(grainy ? [PAPER] : []), ...shots.slice(Math.max(0, page - 1), page + 2).flatMap(shot => shot.sheets)])];
  const ready = [...(grainy ? [PAPER] : []), ...shots[page].sheets].every(name => sheets[name]);
  useOnChange([ready], () => { if (ready) onDrawn(); });
  const lengths = shots.map(shot => shot.length);
  const frames = useFrameCallback(now => {
    'worklet';
    const before = last.get();
    if (before && now.timestamp - before < FRAME - SLACK) return;
    last.set(now.timestamp);
    if (!before) return;
    const step = Math.min(0.1, (now.timestamp - before) / 1000);
    clock.set(clock.get() + step);
    wind.set(calm(wind.get(), step));
    grown.set(grown.get().map((each, i) => grow(each, lengths[i], i ? at.get() - i + 1 : 1, step, held.get())));
  }, false);
  useFramesRunning(frames, focused && active && !still);
  const picture = useDerivedValue(() => createPicture(canvas => {
    'worklet';
    const paper = sheets[PAPER];
    if (grainy && !paper) return;
    overWhole(canvas, width, height);
    const here = at.get(), first = Math.max(0, Math.min(shots.length - 1, Math.floor(here))), next = first + 1;
    const alpha = next < shots.length ? shown(here, next) : 0;
    const draw = (i: number, now: number) => {
      'worklet';
      const { frame, length, sheets: own, picture: of } = shots[i];
      if (!own.every(name => sheets[name])) return;
      frame(drawnPen(canvas, sheets, assets.places[of]), { grown: now, length, clock: clock.get(), wind: wind.get() });
      if (grainy) grainOver(canvas, paper);
    };
    const reached = (i: number) => {
      'worklet';
      return shots[i].begin + grown.get()[i];
    };
    const slid = next < shots.length && shots[next].below && shots[next].picture !== shots[first].picture ? here - first : 0;
    if (alpha > 0 && shots[first].picture === shots[next].picture) {
      draw(next, lerp(reached(first), reached(next), alpha));
      return;
    }
    if (slid > 0) {
      const moved = (i: number, down: number) => {
        'worklet';
        canvas.save();
        canvas.clipRect(Skia.XYWHRect(0, down, WIDTH, HEIGHT), ClipOp.Intersect, true);
        canvas.translate(0, down);
        draw(i, reached(i));
        canvas.restore();
      };
      moved(first, -slid * HEIGHT);
      moved(next, (1 - slid) * HEIGHT);
      return;
    }
    draw(first, reached(first));
    if (alpha <= 0) return;
    const veil = Skia.Paint();
    veil.setAlphaf(alpha);
    canvas.saveLayer(veil);
    draw(next, reached(next));
    canvas.restore();
  }, { width, height }));
  return (
    <>
      {wanted.map(name => <Sheet key={name} name={name} pack={assets.sheets} onChange={onSheet} />)}
      <Canvas style={{ position: 'absolute', left: 0, top: 0, width, height }} pointerEvents="none"><Picture picture={picture} /></Canvas>
    </>
  );
}
