import { Image, View } from 'react-native';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import PictureHead from '@/ui/PictureHead';
import { Text } from '@/ui/Text';
import { usePageWidth } from '@/ui/column';

const SECTION_SHAPE = 1.86;
const WIDEST = 520;

export default function SectionHead({ picture, shape = SECTION_SHAPE, side, title, label, over, aside, size, palette }: { picture?: number; shape?: number; side?: number; title: string; label?: string; over?: string; aside?: string; size: number; palette: Palette }) {
  const width = usePageWidth();
  const words = <>
    {over ? <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>{over}</Text> : null}
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
      <Text accessibilityRole="header" accessibilityLabel={label} style={{ flex: 1, color: palette.ink, fontSize: size, lineHeight: size * 1.5, textAlign: 'right' }}>{title}</Text>
      {aside ? <Text style={{ color: palette.muted, fontSize: 14 }}>{aside}</Text> : null}
    </View>
  </>;
  if (!picture) return words;
  return <View style={{ marginHorizontal: -PAGE_GUTTER }}><PictureHead picture={<Image source={picture} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />} height={Math.round(Math.min(width, WIDEST) / shape)} side={side && width * side} below={!side} inset={PAGE_GUTTER} palette={palette}>{words}</PictureHead></View>;
}
