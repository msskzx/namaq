import type { ReactNode } from 'react';
import { View } from 'react-native';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';

export function MiniLine({ palette, marked = false }: { palette: Palette; marked?: boolean }) {
  return marked
    ? <View style={{ height: 11, width: '100%', borderRadius: 3, justifyContent: 'center', paddingHorizontal: 4, backgroundColor: bandTone(palette, 'mark') }}><View style={{ height: 2, backgroundColor: palette.ink }} /></View>
    : <View style={{ height: 2, width: '100%', backgroundColor: palette.muted, opacity: 0.7 }} />;
}

export function MiniBlock({ palette, lines, children }: { palette: Palette; lines: number; children?: ReactNode }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: palette.rule, borderRadius: 3, padding: 4 }}>
      {children}{Array.from({ length: lines }, (_, at) => <MiniLine key={at} palette={palette} />)}
    </View>
  );
}

export const MiniPicture = ({ palette, children }: { palette: Palette; children: ReactNode }) => (
  <View style={{ flex: 1, justifyContent: 'center', gap: 5, padding: 9, backgroundColor: palette.card }}>{children}</View>
);
