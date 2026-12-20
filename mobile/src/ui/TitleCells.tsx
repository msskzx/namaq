import { View } from 'react-native';
import { Text } from '@/ui/Text';
import FactCells, { type FactCell } from '@/ui/FactCells';
import type { Palette } from '@/lib/theme';

export default function TitleCells({ title, line, cells = [], palette }: { title?: string; line?: string; cells?: FactCell[]; palette: Palette }) {
  return (
    <View>
      {title || line ? (
        <View style={{ padding: 14, paddingBottom: cells.length ? 12 : 4, gap: 2 }}>
          {title ? <Text style={{ color: palette.ink, fontSize: 26, textAlign: 'right' }}>{title}</Text> : null}
          {line ? <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 24, textAlign: 'right' }}>{line}</Text> : null}
        </View>
      ) : null}
      <FactCells cells={cells} palette={palette} top={!!(title || line)} />
    </View>
  );
}
