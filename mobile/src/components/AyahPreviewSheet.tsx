import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ArrowLeftRight, ChevronLeft, Layers } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { sourcesOf } from '@/ui/SourceLine';
import { sadiSource } from '@shared/quiz/bookSources';
import { num } from '@shared/quran/arabicNumber';
import { tafsirRuns, tafsirSadiCredit } from '@shared/quran/tafsirSadi';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { bookState, useBooks } from '@/lib/books';
import { BookList } from './Books';
import { compareOfAyah, treePiecesOfAyah } from '@/lib/ayahPreview';
import { BOTH_KINDS_LIST } from '@/lib/branchList';
import { around as aroundSetting } from '@/lib/settings';
import type { BranchPiece } from '@shared/quran/branchInventory';
import { surahNames } from '@/lib/branches';
import { surahName } from '@/lib/compare';
import { openCompare, openIntent, openTreesOf } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import QuranWords from './quran/text/QuranWords';
import Sheet from '@/ui/Sheet';
import TreeIcon from './TreeIcon';
import TreePager, { PieceSources } from './TreePager';
import OpenInBook from '@/ui/OpenInBook';
import Card, { CardWithRow } from '@/ui/Card';
import QuoteBar from '@/ui/QuoteBar';
import QiraatPlace from './QiraatPlace';
import { FEATURE_ICON } from '@/components/featureIcons';

export type Preview = { kind: 'trees' | 'compare' | 'readings' | 'tafsir'; key: string };

export default function AyahPreviewSheet({ preview, onClose, palette }: { preview: Preview | null; onClose: () => void; palette: Palette }) {
  const trees = useMemo(() => (preview?.kind === 'trees' ? treePiecesOfAyah(preview.key) : []), [preview]);
  const [around] = aroundSetting.use();
  const [treeAt, setTreeAt] = useState(0);
  const [counted, setCounted] = useState(preview);
  if (preview !== counted) { setCounted(preview); setTreeAt(0); }
  const embedded = useMemo(() => ({
    open: (piece: BranchPiece) => { onClose(); openIntent({ tab: 'branches', open: piece.id }); },
    inScroll: false,
    lit: preview?.key,
    onLeave: onClose,
  }), [preview, onClose]);
  useBooks();
  const sadi = bookState('sadi') === 'on';
  const tafsir = useMemo(() => (preview?.kind === 'tafsir' && sadi ? tafsirSadiOf(preview.key) : null), [preview, sadi]);
  const go = (open: () => void) => { onClose(); open(); };
  const [surah, number] = (preview?.key ?? '0:0').split(':').map(Number);
  return (
    <Sheet open={!!preview} onClose={onClose} palette={palette} tall={preview?.kind === 'trees'}>
      {preview && <View style={preview.kind === 'trees' ? { flex: 1 } : { flexShrink: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingBottom: 8 }}>
          {preview.kind === 'trees' ? <TreeIcon size={20} color={palette.muted} /> : preview.kind === 'readings' ? <Layers size={20} color={palette.muted} />
            : preview.kind === 'tafsir' ? <FEATURE_ICON.tafsir size={20} color={palette.muted} /> : <ArrowLeftRight size={20} color={palette.muted} />}
          <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>
            {`${surahNames[surah] ?? num(surah)} ${tafsir && tafsir.from !== tafsir.to ? `${num(tafsir.from)}–${num(tafsir.to)}` : num(number)}`}
          </Text>
          {trees.length > 1 && <Text style={{ marginStart: 'auto', color: palette.muted, fontSize: 14 }}>{`${num(treeAt + 1)} / ${num(trees.length)}`}</Text>}
        </View>
        {preview.kind === 'trees' && trees.length > 0 && (
          <View style={{ flex: 1 }}>
            <TreePager key={preview.key} pieces={trees} list={BOTH_KINDS_LIST} palette={palette} around={around} start={0} onIndex={setTreeAt} embedded={embedded} />
          </View>
        )}
        {preview.kind === 'trees' && trees[treeAt] && <PieceSources piece={trees[treeAt]} palette={palette} />}
        {preview.kind !== 'trees' && <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 4 }}>
          {preview.kind === 'tafsir' && !tafsir && <>
            <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>لم تبقِ تفسيرًا على هاتفك. اختر ما تريد، ويعمل بلا اتصال.</Text>
            <BookList kind="tafsir" palette={palette} />
          </>}
          {tafsir && <TafsirPassage ayah={preview.key} passage={tafsir} palette={palette} onClose={onClose} />}
          {preview.kind === 'readings' && <QiraatPlace ayah={preview.key} palette={palette} />}
          {preview.kind === 'compare' && <CompareBody ayah={preview.key} palette={palette} onClose={onClose} />}
        </ScrollView>}
        {preview.kind === 'trees' || preview.kind === 'compare' ? <Pressable onPress={() => go(() => (preview.kind === 'trees' ? openTreesOf(preview.key) : openIntent({ tab: 'compare', lead: surah })))} accessibilityRole="button"
          style={{ marginHorizontal: 16, marginTop: 10, marginBottom: 8, minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: palette.rule, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {preview.kind === 'trees' ? <TreeIcon size={20} color={palette.ink} /> : <ArrowLeftRight size={20} color={palette.ink} />}
          <Text style={{ color: palette.ink, fontSize: 17 }}>{preview.kind === 'trees' ? 'افتح في المتشابهات' : `كل مقارنات ${surahName(surah)}`}</Text>
          <ChevronLeft size={18} color={palette.muted} />
        </Pressable> : null}
      </View>}
    </Sheet>
  );
}

export function TafsirPassage({ ayah, passage, palette, onClose }: { ayah: string; passage: NonNullable<ReturnType<typeof tafsirSadiOf>>; palette: Palette; onClose?: () => void }) {
  return (
    <CardWithRow palette={palette} pad={[10, 14]} lead={<OpenInBook lead book="sadi" ayah={ayah} onClose={onClose} palette={palette} />}
      source={sourcesOf([{ ...sadiSource(passage), edition: tafsirSadiCredit(passage) }])}>
      <QuoteBar palette={palette}><SadiText text={passage.text} palette={palette} /></QuoteBar>
    </CardWithRow>
  );
}

export function CompareBody({ ayah, palette, onClose }: { ayah: string; palette: Palette; onClose?: () => void }) {
  const pairs = useMemo(() => compareOfAyah(ayah), [ayah]);
  return pairs.map(({ target, partner, words }, n) => {
    const [other, at] = partner.split(':').map(Number);
    const label = target.lead === target.other ? `${surahName(target.lead)} مع نفسها` : `${surahName(target.lead)} مع ${surahName(target.other)}`;
    return (
      <Card key={`${target.lead}:${target.other}`} first={n === 0} palette={palette} pad={[10, 14]} gap={4} onPress={() => { onClose?.(); openCompare(target); }} accessibilityLabel={`${label}، ${surahName(other)} ${num(at)}`}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ flex: 1, color: palette.muted, fontSize: 14, textAlign: 'right' }}>{label}</Text>
          <Text style={{ color: palette.muted, fontSize: 14 }}>{`${surahName(other)} ${num(at)}`}</Text>
          <ChevronLeft size={16} color={palette.muted} />
        </View>
        <AyahFlow color={palette.ink} menu={false}>
          {words.map((word, i) => <AyahWords key={i} look={word.shared ? { color: palette.accent } : undefined}>{`${i ? ' ' : ''}${word.text}`}</AyahWords>)}
        </AyahFlow>
      </Card>
    );
  });
}

function SadiText({ text, palette }: { text: string; palette: Palette }) {
  return (
    <Text selectable style={{ color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right', writingDirection: 'rtl', paddingHorizontal: 2 }}>
      {tafsirRuns(text).map((run, i) => (run.quran ? <QuranWords key={i} style={{ color: palette.accent }}>{run.text}</QuranWords> : run.text))}
    </Text>
  );
}
