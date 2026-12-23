import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import type { PairCard } from '@shared/quran/compareCards';
import { pieceSources } from '@shared/quran/pieceSources';
import { tanasubLink, tanasubSource } from '@shared/quran/tanasubCards';
import { treeList } from '@/lib/branches';
import { aliasesOf } from '@/lib/branchList';
import { sideKeys } from '@/lib/compare';
import { openIntent } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import CompareCard from './CompareCard';

export default function PairPost({ pair, head, aside, onLeave, palette }: { pair: PairCard; head?: React.ReactNode; aside?: React.ReactNode; onLeave?: () => void; palette: Palette }) {
  const [a, b] = pair.sides;
  const compare = useCallback(() => {
    onLeave?.();
    openIntent({ tab: 'compare', lead: a.surah, other: b.surah, ayat: [...sideKeys(a), ...sideKeys(b)] });
  }, [a, b, onLeave]);
  const sources = useMemo(() => {
    const link = pair.book ? tanasubLink(pair.book) : undefined;
    const group = pair.group ? treeList().find(piece => piece.id === pair.group || aliasesOf(piece).includes(pair.group!))?.group : undefined;
    return sourcesOf([...pieceSources([...sideKeys(a), ...sideKeys(b)], group), ...(link ? [tanasubSource(link)] : [])]);
  }, [a, b, pair.group, pair.book]);
  return (
    <View>
      {head}
      <CompareCard card={pair} palette={palette} onOpen={compare} aside={aside} capped={!!head} />
      <SourceLine named={sources} sources={sources} palette={palette} />
    </View>
  );
}
