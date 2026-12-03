import { useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { BranchPiece } from '@shared/quran/branchInventory';
import { pieceSources } from '@shared/quran/pieceSources';
import { EMPTY_LIST, type ListState } from '@/lib/branchList';
import { around as aroundSetting } from '@/lib/settings';
import { useFitHeight } from '@/lib/useFit';
import { toTab } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import OpenButton from '@/ui/OpenButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TreePager from './TreePager';

const TREE_HEIGHT = 470;
const TREE_SHARE = 0.68;

export default function TreePost({ pieces, list = EMPTY_LIST, head, open: leave, aside, palette }: { pieces: BranchPiece[]; list?: ListState; head: React.ReactNode;
  open?: { label: string; onPress: () => void }; aside?: React.ReactNode; palette: Palette }) {
  const [around] = aroundSetting.use();
  const [room, setRoom] = useState(0);
  const [at, setAt] = useState(0);
  const { height: screen } = useWindowDimensions();
  const [height, onFit] = useFitHeight(Math.max(TREE_HEIGHT, Math.round(screen * TREE_SHARE)));
  const shown = pieces[at] ?? pieces[0];
  const embedded = useMemo(() => {
    const open = (piece: BranchPiece) => toTab({ pathname: '/branches', params: { tree: piece.id } });
    const lead = <OpenButton label={leave?.label ?? 'افتح الشجرة في متشابهات القرآن'} onPress={leave?.onPress ?? (() => open(shown))} palette={palette} />;
    return { open, ayatRoom: { height: room, set: setRoom }, onFit, extra: { lead, aside } };
  }, [room, onFit, shown, aside, leave, palette]);
  const sources = useMemo(() => sourcesOf(pieceSources(shown.keys, shown.group)), [shown]);
  return (
    <View style={{ gap: 4 }}>
      {head}
      <View style={{ height: height + room }}>
        <TreePager pieces={pieces} list={list} palette={palette} around={around} start={0} onIndex={setAt} embedded={embedded} />
      </View>
      <SourceLine named={sources} sources={sources} palette={palette} />
    </View>
  );
}
