import type { ReactNode } from 'react';
import { Image } from 'react-native';
import { Tap } from '@/ui/Tap';
import ZoomOpen from '@/ui/ZoomOpen';
import { usePageWidth } from '@/ui/column';
import { PAGE_GUTTER } from '@/lib/theme';
import type { Way } from '@/lib/ways';

const SHAPE = 25 / 14;
const TALLEST = 360;

export default function PictureBanner({ way, picture, label, children }: { way: Way; picture: number; label: string; children: (height: number) => ReactNode }) {
  const height = Math.round(Math.min(usePageWidth() / SHAPE, TALLEST));
  return (
    <ZoomOpen way={way} bleed>{open => (
      <Tap onPress={open} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ marginHorizontal: -PAGE_GUTTER, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: pressed ? 0.7 : 1 })}>
        <Image source={picture} resizeMode="cover" fadeDuration={0} accessible={false} style={{ position: 'absolute', width: '100%', height: '100%' }} />
        {children(height)}
      </Tap>
    )}</ZoomOpen>
  );
}
