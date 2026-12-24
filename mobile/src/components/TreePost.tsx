import { useContext, useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { BranchPiece } from '@shared/quran/branchInventory';
import { pieceSources } from '@shared/quran/pieceSources';
import { EMPTY_LIST, type ListState } from '@/lib/branchList';
import { around as aroundSetting } from '@/lib/settings';
import { useFitHeight } from '@/lib/useFit';
import { goTo } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import OpenButton from '@/ui/OpenButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { CARD_CAP_SHARE } from '@shared/homeFeed';
import { HeadPictures } from '@/ui/headArt';
import { PostGround } from '@/ui/PostHead';
import TreePager from './TreePager';

const TREE_HEIGHT = 470;

export default function TreePost({ pieces, list = EMPTY_LIST, head, open: leave, aside, lit, onLeave, onIndex, below, palette }: { pieces: BranchPiece[]; list?: ListState; head: React.ReactNode;
  open?: { label: string; onPress: () => void }; aside?: React.ReactNode; lit?: string; onLeave?: () => void; onIndex?: (at: number) => void; below?: React.ReactNode; palette: Palette }) {
  const [around] = aroundSetting.use();
  const pictures = useContext(HeadPictures);
  const [room, setRoom] = useState(0);
  const [at, setAt] = useState(0);
  const { height: screen } = useWindowDimensions();
  const [height, onFit] = useFitHeight(Math.max(TREE_HEIGHT, Math.round(screen * CARD_CAP_SHARE)), CARD_CAP_SHARE);
  const shown = pieces[at] ?? pieces[0];
  const embedded = useMemo(() => {
    const open = (piece: BranchPiece) => { onLeave?.(); goTo({ pathname: '/branches', params: { tree: piece.id } }); };
    const lead = below ? undefined : <OpenButton label={leave?.label ?? 'افتح الشجرة في متشابهات القرآن'} onPress={leave?.onPress ?? (() => open(shown))} palette={palette} />;
    return { open, lit, onLeave, ayatRoom: { height: room, set: setRoom }, onFit, frameless: pictures, extra: { lead, aside } };
  }, [room, onFit, shown, aside, leave, below, lit, onLeave, pictures, palette]);
  const turn = (next: number) => { setAt(next); onIndex?.(next); };
  const sources = useMemo(() => sourcesOf(pieceSources(shown.keys, shown.group)), [shown]);
  return (
    <PostGround gap={4} palette={palette}>
      {head}
      <View testID="tree-card-body" style={{ height: Math.min(height + room, Math.round(screen * CARD_CAP_SHARE)) }}>
        <TreePager pieces={pieces} list={list} palette={palette} around={around} start={0} onIndex={turn} embedded={embedded} />
      </View>
      <SourceLine named={sources} sources={sources} palette={palette} />
      {below}
    </PostGround>
  );
}
