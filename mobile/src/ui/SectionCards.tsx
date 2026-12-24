import { Image, View } from 'react-native';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { ON_PICTURE } from '@/lib/palette';
import type { Palette } from '@/lib/theme';

const WINDOW_SHAPE = 2;
const DRAWN_PART = 0.56;

export type SectionLink = { label: string; art: HeadArt; open: () => void };

function SectionCard({ label, art, open, palette }: SectionLink & { palette: Palette }) {
  return (
    <Card palette={palette} pad={0} clip onPress={open} accessibilityRole="button" accessibilityLabel={label} style={{ flex: 1 }}>
      <View style={{ aspectRatio: WINDOW_SHAPE, backgroundColor: ON_PICTURE.ground, overflow: 'hidden' }}>
        <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width: `${100 / DRAWN_PART}%`, height: `${(100 / DRAWN_PART) * HEAD_ART_SHAPE * WINDOW_SHAPE}%` }} />
      </View>
      <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 16, lineHeight: 32, textAlign: 'center' }}>{label}</Text>
    </Card>
  );
}

export default function SectionCards({ rows, palette }: { rows: readonly (readonly SectionLink[])[]; palette: Palette }) {
  return (
    <View style={{ gap: 8 }}>
      {rows.map(row => (
        <View key={row[0].label} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map(link => <SectionCard key={link.label} {...link} palette={palette} />)}
        </View>
      ))}
    </View>
  );
}
