import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Palette } from '@/lib/theme';

export default function ActBand({ label, children, palette }: { label: string; children: ReactNode; palette: Palette }) {
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={label}
      style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 7, borderRadius: 14, backgroundColor: palette.card === palette.paper ? palette.paperDeep : palette.card }}>
      {children}
    </View>
  );
}
