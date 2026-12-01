import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { BandJoin } from '@shared/quran/quranText/bands';

const ROUND = 4;

export default function WordBand({ tone, join, pad, children }: { tone?: string; join?: BandJoin; pad: number; children: ReactNode }) {
  const right = join?.before ? 0 : ROUND;
  const left = join?.after ? 0 : ROUND;
  return (
    <View style={{ paddingHorizontal: pad / 2, backgroundColor: tone, borderTopRightRadius: right, borderBottomRightRadius: right, borderTopLeftRadius: left, borderBottomLeftRadius: left }}>
      {children}
    </View>
  );
}
