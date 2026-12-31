import type { ReactNode } from 'react';
import { View, type DimensionValue } from 'react-native';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import { Tap } from '@/ui/Tap';
import ZoomOpen from '@/ui/ZoomOpen';
import type { Palette } from '@/lib/theme';
import type { Way } from '@/lib/ways';

export default function PictureCard({ way, picture, label, line, onPick, onHold, palette, width, fill = true, shape = PICTURE_SHAPE, children }: { way: Way; picture: ReactNode; label: string; line?: string; onPick?: () => void; onHold?: () => void; palette: Palette; width: DimensionValue; fill?: boolean; shape?: number; children?: ReactNode }) {
  const picked = (open: () => void) => () => { onPick?.(); open(); };
  const face = (
    <>
      <View style={{ width: '100%', aspectRatio: shape }}>{picture}</View>
      <View style={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: 10 }}>
        <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{label}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
    </>
  );
  if (children) return (
    <Card tile palette={palette} pad={0} clip style={{ width }}>
      <ZoomOpen way={way}>{open => <Tap onPress={picked(open)} onLongPress={onHold} accessibilityRole="link" style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>{face}</Tap>}</ZoomOpen>
      {children}
    </Card>
  );
  return (
    <View style={{ width }}>
      <ZoomOpen way={way} fill={fill}>{open => (
        <Card tile palette={palette} pad={0} clip onPress={picked(open)} onLongPress={onHold} accessibilityRole="link" style={fill && { flexGrow: 1 }}>{face}</Card>
      )}</ZoomOpen>
    </View>
  );
}
