import type { ReactNode } from 'react';
import { Image, View } from 'react-native';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import type { Palette } from '@/lib/theme';

const TILE = 52;
const PICTURE_WIDTH = 190;
const DRAWING_LEFT = 22;

export default function TileRow({ art, mark, title, line, label, onPress, actions, palette }: {
  art?: HeadArt;
  mark?: string;
  title: string;
  line: string;
  label: string;
  onPress: () => void;
  actions?: ReactNode;
  palette: Palette;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderColor: palette.rule, paddingVertical: 10 }}>
      <TapRow onPress={onPress} label={label} style={{ flex: 1, alignItems: 'center', gap: 12 }}>
        <View style={{ width: TILE, height: TILE, borderRadius: 10, overflow: 'hidden', backgroundColor: palette.paperDeep, alignItems: 'center', justifyContent: 'center' }}>
          {art ? <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: -DRAWING_LEFT, width: PICTURE_WIDTH, height: PICTURE_WIDTH * HEAD_ART_SHAPE }} />
            : <Text style={{ color: palette.ink, fontSize: 20, fontWeight: '700' }}>{mark}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text>
        </View>
      </TapRow>
      {actions}
    </View>
  );
}
