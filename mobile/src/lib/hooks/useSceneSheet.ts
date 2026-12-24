import { useEffect } from 'react';
import { Skia, type SkImage } from '@shopify/react-native-skia';
import { reportError } from '@shared/errors';
import type { Pack } from '@shared/pack';
import { readPacked } from '../pack';

async function sheetOf(pack: Pack, name: string) {
  const image = Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(await readPacked(pack, name)));
  if (!image) throw new Error('not a picture');
  return image.makeNonTextureImage() ?? image;
}

export function useSceneSheet(pack: Pack, name: string, onChange: (name: string, image: SkImage | null) => void) {
  useEffect(() => {
    let here = true;
    sheetOf(pack, name).then(image => { if (here) onChange(name, image); }, (error: unknown) => reportError(`drawn scene: ${name}`, error));
    return () => {
      here = false;
      onChange(name, null);
    };
  }, [pack, name, onChange]);
}
