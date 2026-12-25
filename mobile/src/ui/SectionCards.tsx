import { Image, View } from 'react-native';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { ON_PICTURE } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import type { Way } from '@/lib/ways';
import ZoomOpen from '@/ui/ZoomOpen';

const WINDOW_SHAPE = 2;
const DRAWN_PART = 0.56;

export type SectionLink = { label: string; art: HeadArt; line?: string } & ({ open: () => void; way?: undefined } | { way: Way; open?: undefined });

function PictureCard({ label, line, art, open, role, palette }: { label: string; line?: string; art: HeadArt; open: () => void; role: 'button' | 'link'; palette: Palette }) {
  return (
    <Card tile palette={palette} pad={0} clip onPress={open} accessibilityRole={role} accessibilityLabel={line ? undefined : label} style={{ flexGrow: 1 }}>
      <View style={{ aspectRatio: WINDOW_SHAPE, backgroundColor: ON_PICTURE.ground, overflow: 'hidden' }}>
        <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width: `${100 / DRAWN_PART}%`, height: `${(100 / DRAWN_PART) * HEAD_ART_SHAPE * WINDOW_SHAPE}%` }} />
      </View>
      <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 24, textAlign: 'center', paddingHorizontal: 4, paddingVertical: 4 }}>{label}</Text>
      {line ? <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', paddingHorizontal: 8, paddingBottom: 8 }}>{line}</Text> : null}
    </Card>
  );
}

function SectionCard({ label, line, art, open, way, palette }: SectionLink & { palette: Palette }) {
  return (
    <View style={{ flex: 1 }}>
      {way
        ? <ZoomOpen way={way} fill>{openWay => <PictureCard label={label} line={line} art={art} open={openWay} role="link" palette={palette} />}</ZoomOpen>
        : <PictureCard label={label} line={line} art={art} open={open} role="button" palette={palette} />}
    </View>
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
