import { useCallback, useContext, useMemo } from 'react';
import type { PairCard } from '@shared/quran/compareCards';
import { pieceSources } from '@shared/quran/pieceSources';
import { tanasubLink, tanasubSource } from '@shared/quran/tanasubCards';
import { treeList } from '@/lib/branches';
import { aliasesOf } from '@/lib/branchList';
import { sideKeys } from '@/lib/compare';
import { openIntent } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { HeadPictures } from '@/ui/headArt';
import { PostGround } from '@/ui/PostHead';
import CompareCard from './CompareCard';

export const openPair = ({ sides: [a, b] }: PairCard) => openIntent({ tab: 'compare', lead: a.surah, other: b.surah, ayat: [...sideKeys(a), ...sideKeys(b)] });

export default function PairPost({ pair, head, aside, tools, onLeave, palette }: { pair: PairCard; head?: React.ReactNode; aside?: React.ReactNode; tools?: boolean; onLeave?: () => void; palette: Palette }) {
  const [a, b] = pair.sides;
  const pictures = useContext(HeadPictures);
  const compare = useCallback(() => {
    onLeave?.();
    openPair(pair);
  }, [pair, onLeave]);
  const sources = useMemo(() => {
    const link = pair.book ? tanasubLink(pair.book) : undefined;
    const group = pair.group ? treeList().find(piece => piece.id === pair.group || aliasesOf(piece).includes(pair.group!))?.group : undefined;
    return sourcesOf([...pieceSources([...sideKeys(a), ...sideKeys(b)], group), ...(link ? [tanasubSource(link)] : [])]);
  }, [a, b, pair.group, pair.book]);
  return (
    <PostGround palette={palette}>
      {head}
      <CompareCard card={pair} palette={palette} onOpen={compare} aside={aside} tools={tools} capped={!!head} frameless={pictures} />
      <SourceLine named={sources} sources={sources} palette={palette} />
    </PostGround>
  );
}
