import { useEffect } from 'react';
import { useImage, type SkImage } from '@shopify/react-native-skia';
import { reportError } from '@shared/errors';

export function useSceneSheet(name: string, source: number, onChange: (name: string, image: SkImage | null) => void) {
  const image = useImage(source, error => reportError(`drawn scene: ${name}`, error));
  useEffect(() => {
    if (image) onChange(name, image.makeNonTextureImage() ?? image);
    return () => onChange(name, null);
  }, [image, name, onChange]);
}
