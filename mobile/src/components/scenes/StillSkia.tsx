import { useMemo } from 'react';
import { Image } from 'react-native';
import { ImageFormat, Skia, type SkImage } from '@shopify/react-native-skia';
import type { Shot } from '@shared/scenes/live';
import { HEIGHT, WIDTH } from '@shared/scenes/live/pen';
import { drawnPen, grainOver } from './drawnPen';
import { PAPER, Sheet, useSheets } from './DrawnSkia';
import type { SceneAssets } from './drawn/assets';

const QUALITY = 95;

function painted({ frame, begin, length, picture }: Shot, assets: SceneAssets, sheets: Record<string, SkImage>): string {
  const surface = Skia.Surface.MakeOffscreen(WIDTH, HEIGHT);
  if (!surface) throw new Error('no room to draw the picture');
  const canvas = surface.getCanvas();
  frame(drawnPen(canvas, sheets, assets.places[picture]), { grown: begin + length, length, clock: 0, wind: 0 });
  if (sheets[PAPER]) grainOver(canvas, sheets[PAPER]);
  surface.flush();
  const snapshot = surface.makeImageSnapshot();
  const encoded = snapshot.encodeToBase64(ImageFormat.JPEG, QUALITY);
  snapshot.dispose();
  surface.dispose();
  return `data:image/jpeg;base64,${encoded}`;
}

export default function StillSkia({ assets, shot, page, width, height, onDrawn }: { assets: SceneAssets; shot: Shot; page: number; width: number; height: number; onDrawn: () => void }) {
  const [sheets, onSheet] = useSheets();
  const wanted = [...new Set([...(PAPER in assets.sheets.places ? [PAPER] : []), ...shot.sheets])];
  const ready = wanted.every(name => sheets[name]);
  const uri = useMemo(() => (ready ? painted(shot, assets, sheets) : null), [ready, shot, assets, sheets]);
  return (
    <>
      {wanted.map(name => <Sheet key={name} name={name} pack={assets.sheets} onChange={onSheet} />)}
      {uri ? <Image key={page} source={{ uri }} onLoad={onDrawn} style={{ position: 'absolute', left: 0, top: 0, width, height }} /> : null}
    </>
  );
}
