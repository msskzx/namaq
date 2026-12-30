import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ArrowLeftRight, ChevronLeft } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { sourcesOf } from '@/ui/SourceLine';
import { sadiSource } from '@shared/quiz/bookSources';
import { num } from '@shared/quran/arabicNumber';
import { tafsirSadiCredit, type TafsirPassage as TafsirPassageData } from '@shared/quran/tafsirSadi';
import { sadiPassages, tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import Preserved from '@/ui/Preserved';
import { bookState, useBooks } from '@/lib/books';
import { BookList } from './Books';
import { pairsOfAyah, treePiecesOfAyah } from '@/lib/ayahPreview';
import PairPost from './PairPost';
import { BOTH_KINDS_LIST } from '@/lib/branchList';
import { surahName } from '@/lib/compare';
import { openBookAt, openIntent, openTreesOf } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import TreeIcon from './TreeIcon';
import TreePost from './TreePost';
import OpenInBook from '@/ui/OpenInBook';
import { CardWithRow } from '@/ui/Card';
import { FadeEdge } from '@/ui/FadeCut';
import QuoteBar from '@/ui/QuoteBar';
import { useSheetHead } from '@/ui/SheetHead';
import { useSheetStop } from '@/ui/Sheet';
import { useOnChange } from '@/lib/hooks/useOnChange';
import QiraatPlace from './QiraatPlace';

export type Preview = { kind: 'trees' | 'compare' | 'readings' | 'tafsir'; key: string };

type Seen = ComponentRef<typeof View>;

export function PreviewBody({ preview, onClose, fromWords = false, palette }: { preview: Preview; onClose: () => void; fromWords?: boolean; palette: Palette }) {
  const frame = useRef<Seen>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const started = useRef(false);
  const [under, setUnder] = useState(false);
  const { small } = useSheetStop();
  const offset = useRef(0);
  const lineTop = useRef<number | null>(null);
  const startAt = (y: number) => scroller.current?.scrollTo({ y: Math.max(0, small ? y : y - TOP_FADE), animated: false });
  useOnChange([small], () => { if (lineTop.current !== null && Math.abs(offset.current - lineTop.current) <= TOP_FADE + 1) startAt(lineTop.current); });
  const passQuote = (quote: Seen) => {
    if (started.current) return;
    started.current = true;
    quote.measureInWindow((_, y, _w, height) => frame.current?.measureInWindow((_x, top) => { lineTop.current = y + height - top - SADI_LINE; startAt(lineTop.current); }));
  };
  const trees = useMemo(() => (preview.kind === 'trees' ? treePiecesOfAyah(preview.key) : []), [preview]);
  const [treeAt, setTreeAt] = useState(0);
  useBooks();
  const sadi = bookState('sadi') === 'on';
  const tafsir = useMemo(() => (preview.kind === 'tafsir' && sadi ? tafsirSadiOf(preview.key) : null), [preview, sadi]);
  const go = (open: () => void) => { onClose(); open(); };
  const [surah] = preview.key.split(':').map(Number);
  const sheetHead = useSheetHead();
  const open = preview.kind === 'trees' || preview.kind === 'compare' ? (
    <Pressable onPress={() => go(() => (preview.kind === 'trees' ? openTreesOf(preview.key) : openIntent({ tab: 'compare', lead: surah })))} accessibilityRole="button"
      style={{ marginTop: 6, minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: palette.rule, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      {preview.kind === 'trees' ? <TreeIcon size={20} color={palette.ink} /> : <ArrowLeftRight size={20} color={palette.ink} />}
      <Text style={{ color: palette.ink, fontSize: 17 }}>{preview.kind === 'trees' ? 'افتح في المتشابهات' : `كل مقارنات ${surahName(surah)}`}</Text>
      <ChevronLeft size={18} color={palette.muted} />
    </Pressable>
  ) : null;
  return (
    <View ref={frame} collapsable={false} style={{ flexShrink: 1 }}>
    <ScrollView ref={scroller} style={{ flexShrink: 1 }} onScroll={event => { offset.current = event.nativeEvent.contentOffset.y; setUnder(offset.current > 1); }} scrollEventThrottle={32} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 12 }}>
      {sheetHead}
      {preview.kind === 'tafsir' && !tafsir && <>
        <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>لم تبقِ تفسيرًا على هاتفك. اختر ما تريد، ويعمل بلا اتصال.</Text>
        <BookList kind="tafsir" palette={palette} />
      </>}
      {tafsir && <TafsirPassage ayah={preview.key} palette={palette} onClose={onClose} whole={fromWords} onOpening={fromWords ? passQuote : undefined} />}
      {preview.kind === 'readings' && <QiraatPlace ayah={preview.key} palette={palette} />}
      {preview.kind === 'compare' && <CompareBody ayah={preview.key} palette={palette} onClose={onClose} />}
      {trees.length > 0 && <TreePost key={preview.key} pieces={trees} list={BOTH_KINDS_LIST} lit={preview.key} onLeave={onClose} onIndex={setTreeAt} below={open} palette={palette}
        head={trees.length > 1 ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'left' }}>{`${num(treeAt + 1)} / ${num(trees.length)}`}</Text> : null} />}
      {preview.kind === 'compare' && open}
    </ScrollView>
    {fromWords && under && !small && <FadeEdge height={TOP_FADE} side="top" palette={palette} />}
    </View>
  );
}

export const tafsirSources = (passage: TafsirPassageData) => sourcesOf([{ ...sadiSource(passage), edition: tafsirSadiCredit(passage) }]);

export function TafsirPassage({ ayah, palette, onClose, onOpening, whole = false, inline = false, selectable = true }: { whole?: boolean; ayah: string; palette: Palette; onClose?: () => void; onOpening?: (quote: Seen) => void; inline?: boolean; selectable?: boolean }) {
  const passage = useMemo(() => tafsirSadiOf(ayah), [ayah]);
  if (!passage) return null;
  if (inline) return <SadiText ayah={ayah} palette={palette} selectable={selectable} />;
  return (
    <CardWithRow uncapped={whole ? 'opened' : undefined} palette={palette} pad={[10, 14]} lead={onClose && <OpenInBook lead book="sadi" ayah={ayah} onClose={onClose} palette={palette} />}
      onPress={onClose ? () => { onClose(); openBookAt('sadi', ayah); } : undefined} accessibilityHint={onClose ? 'يقرأ التفسير في الكتاب' : undefined}
      source={tafsirSources(passage)}>
      <QuoteBar palette={palette}><SadiText ayah={ayah} palette={palette} selectable={!onClose} onOpening={onOpening} /></QuoteBar>
    </CardWithRow>
  );
}

export function CompareBody({ ayah, palette, onClose }: { ayah: string; palette: Palette; onClose?: () => void }) {
  const pairs = useMemo(() => pairsOfAyah(ayah), [ayah]);
  return <View style={{ gap: 14 }}>{pairs.map(pair => <PairPost key={pair.id} pair={pair} onLeave={onClose} palette={palette} />)}</View>;
}

const SADI_LINE = 36;
const TOP_FADE = 25;

function SadiText({ ayah, palette, selectable = true, onOpening }: { ayah: string; palette: Palette; selectable?: boolean; onOpening?: (quote: Seen) => void }) {
  return <Preserved passage={sadiPassages(ayah)} between={'\n'} quran={palette.quote} selectable={selectable} onOpening={onOpening} style={{ color: palette.ink, fontSize: 19, lineHeight: SADI_LINE, textAlign: 'right', writingDirection: 'rtl', paddingHorizontal: 2 }} />;
}
