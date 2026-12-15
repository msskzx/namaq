import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import type { Palette } from '@/lib/theme';

const AT = 8;
const LINE = 1.5;
const CHEVRON = 9;
const GAP = 12;
export const BRANCH_AT = 34;

export type TrunkRow = { key: string; head: ReactNode; body?: ReactNode; mark: 'chevron' | 'branch' };

export default function Trunk({ rows, palette }: { rows: readonly TrunkRow[]; palette: Pick<Palette, 'rule'> }) {
  return <View>{rows.map((row, i) => <Row key={row.key} row={row} first={i === 0} last={i === rows.length - 1} palette={palette} />)}</View>;
}

function Row({ row, first, last, palette }: { row: TrunkRow; first: boolean; last: boolean; palette: Pick<Palette, 'rule'> }) {
  const [middle, setMiddle] = useState(0);
  const line = { position: 'absolute', right: AT - LINE / 2, width: LINE, backgroundColor: palette.rule } as const;
  const cut = row.mark === 'chevron' ? CHEVRON : 0;
  const top = first ? 0 : GAP;
  return (
    <View>
      <View style={{ paddingTop: top }}>
        {middle > 0 && !first && <View style={[line, { top: 0, height: top + middle - cut }]} />}
        {middle > 0 && !last && <View style={[line, { top: top + middle + cut, bottom: 0 }]} />}
        {row.mark === 'branch' && middle > 0 && <View style={{ position: 'absolute', right: AT, width: BRANCH_AT - AT - 2, top: top + middle - LINE / 2, height: LINE, backgroundColor: palette.rule }} />}
        <View onLayout={event => setMiddle(event.nativeEvent.layout.height / 2)} style={row.mark === 'branch' ? { flexDirection: 'row', marginRight: BRANCH_AT } : undefined}>{row.head}</View>
      </View>
      {row.body !== undefined && (
        <View style={{ paddingTop: 8 }}>
          {!last && <View style={[line, { top: 0, bottom: 0 }]} />}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginRight: BRANCH_AT + 10, paddingRight: 12, borderRightWidth: 1, borderStyle: 'dashed', borderColor: `${palette.rule}99` }}>
            {row.body}
          </View>
        </View>
      )}
    </View>
  );
}
