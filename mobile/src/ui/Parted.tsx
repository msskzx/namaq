import { View } from 'react-native';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';

export default function Parted({ line = true, gap, children }: { line?: boolean; gap?: number; children: React.ReactNode }) {
  const palette = usePalette();
  return (
    <View style={{ gap, ...(line ? { marginHorizontal: -PAGE_GUTTER, paddingHorizontal: PAGE_GUTTER, paddingTop: 14, borderTopWidth: 1, borderColor: palette.rule } : null) }}>
      {children}
    </View>
  );
}
