import { Image, View } from 'react-native';
import type { SectionPicture } from '@/ui/sectionPicture';

const DRAWING_SHARE = 0.58;

export default function ArtThumb({ picture: { source, shape, from = 0 }, width, height, corner, faded = false }: { picture: SectionPicture; width: number; height: number; corner: number; faded?: boolean }) {
  const wide = Math.max(width / DRAWING_SHARE, height / shape);
  return (
    <View style={{ width, height, borderRadius: corner, overflow: 'hidden', opacity: faded ? 0.85 : 1 }}>
      <Image source={source} fadeDuration={0} accessible={false} style={{ position: 'absolute', left: -wide * from, bottom: 0, width: wide, height: wide * shape }} />
    </View>
  );
}
