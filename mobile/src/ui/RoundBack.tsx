import type { ReactNode } from 'react';
import { View } from 'react-native';
import { PLAY_ART } from '@/lib/palette';

const SIZE = 48;

export default function RoundBack({ children }: { children: ReactNode }) {
  return <View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: PLAY_ART.shade }}>{children}</View>;
}
