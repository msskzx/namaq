import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { CopyWords } from '@/ui/copySlot';
import type { Palette } from '@/lib/theme';
import type { Sayer } from '@shared/tarajim';

export default function SayingBand({ by, tone, palette, children }: { by: Sayer; tone: string; palette: Palette; children: ReactNode }) {
  return (
    <View style={{ backgroundColor: `${tone}14`, borderBottomWidth: 1, borderColor: `${palette.rule}66`, padding: 16, gap: 14 }}>
      <Text style={{ color: tone, fontSize: 15, textAlign: 'right' }}>{by}</Text>
      <CopyWords>{`${by}:`}</CopyWords>
      {children}
    </View>
  );
}
