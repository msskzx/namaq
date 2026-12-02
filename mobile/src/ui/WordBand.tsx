import type { ReactNode } from 'react';
import { PixelRatio, View } from 'react-native';
import type { BandJoin } from '@shared/quran/quranText/bands';

const ROUND = 4;
export const SEAM = 1 / PixelRatio.get();

const side = (joined: boolean | undefined, gap: number) => {
  const reach = joined ? gap / 2 + SEAM : gap / 4;
  return { margin: -reach, padding: reach, round: joined ? 0 : ROUND };
};

export default function WordBand({ tone, join, gap, children }: { tone?: string; join?: BandJoin; gap: number; children: ReactNode }) {
  const right = side(join?.before, gap);
  const left = side(join?.after, gap);
  return (
    <View style={{ backgroundColor: tone, marginRight: right.margin, paddingRight: right.padding, marginLeft: left.margin, paddingLeft: left.padding,
      borderTopRightRadius: right.round, borderBottomRightRadius: right.round, borderTopLeftRadius: left.round, borderBottomLeftRadius: left.round }}>
      {children}
    </View>
  );
}
