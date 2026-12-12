import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { sharePages } from '@shared/sharePages';
import { RAHMAN_KEY, RAHMAN_NAME, rahmanSections, SADI_OPENING, type RahmanBlock, type RahmanSection } from '@shared/quran/scenes/rahman';
import { rahmanTeaserWords, sadiOpeningQuote } from '@shared/quran/scenes/rahmanText';
import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { tafsirSadiPage } from '@shared/quran/tafsirSadi';
import { MUSHAF_BOOK, type QuizSource } from '@shared/quiz/sources';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card, { useInsideCard } from '@/ui/Card';
import IconButton, { StandardButton } from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import LoadingDots from '@/ui/LoadingDots';
import { goTo } from '@/lib/ways';
import { shareCard } from '@/lib/shareImage';
import { dark, ForcePalette, PAGE_GUTTER, RAHMAN_ART, RAHMAN_PAPER, type Palette } from '@/lib/theme';
import { BLOCK_GAP, BLOCK_W, HADITH_SIZES, PAGE_H, PAGE_ROOM, PAGE_W, rahmanAyat, RahmanBlockView, RahmanPage, ScaledPage } from './scenes/RahmanPage';
import { useLater } from '@/lib/hooks/useLater';

let sections: RahmanSection[] | null = null;
const SECTIONS = () => (sections ??= rahmanSections(rahmanAyat()));
export const openRahman = () => router.push({ pathname: '/scene', params: { id: RAHMAN_KEY } });

const SETTLE_MS = 600;

type Laid = { section: number; blocks: number[]; size: number };
const sizesOf = (section: number) => (SECTIONS()[section].blocks.some(block => block.kind === 'hadith') ? HADITH_SIZES : HADITH_SIZES.slice(0, 1));
const measureKey = (section: number, block: number, size: number) => `${section}/${block}/${size}`;

function layOut(heights: Record<string, number>): Laid[] | null {
  const laid: Laid[] = [];
  for (const [s, section] of SECTIONS().entries()) {
    const options = sizesOf(s).map(size => {
      const hs = section.blocks.map((block, i) => heights[measureKey(s, i, block.kind === 'hadith' ? size : HADITH_SIZES[0])]);
      return hs.some(h => h === undefined) ? null : { size, pages: sharePages({ heights: hs, room: PAGE_ROOM, firstRoom: PAGE_ROOM, gap: BLOCK_GAP }) };
    });
    if (options.some(option => !option)) return null;
    const fewest = Math.min(...options.map(option => option!.pages.length));
    const fits = (size: number) => section.blocks.every((block, i) => heights[measureKey(s, i, block.kind === 'hadith' ? size : HADITH_SIZES[0])] <= PAGE_ROOM);
    const best = options.find(option => option!.pages.length === fewest && fits(option!.size)) ?? options[options.length - 1]!;
    laid.push(...best.pages.map(blocks => ({ section: s, blocks, size: best.size })));
  }
  return laid;
}

const MeasuredBlock = memo(function MeasuredBlock({ id, block, size, onHeight }: { id: string; block: RahmanBlock; size: number; onHeight: (id: string, height: number) => void }) {
  return (
    <View collapsable={false} style={{ position: 'absolute', top: 0, width: BLOCK_W }} onLayout={(event: LayoutChangeEvent) => onHeight(id, event.nativeEvent.layout.height)}>
      <RahmanBlockView block={block} size={size} live={false} />
    </View>
  );
});

const pageOf = (page: Laid, live: boolean) => {
  const section = SECTIONS()[page.section];
  return <RahmanPage title={section.title} blocks={page.blocks.map(i => section.blocks[i])} size={page.size} live={live && !section.intro} />;
};

export default function RahmanScene() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const heights = useRef<Record<string, number>>({});
  const [settled, setSettled] = useState<Record<string, number> | null>(null);
  const [at, setAt] = useState(0);
  const settle = useLater();
  const pages = useMemo(() => (settled ? layOut(settled) : null), [settled]);
  const measured = useCallback((key: string, h: number) => {
    if (heights.current[key] === h) return;
    heights.current[key] = h;
    settle.after(SETTLE_MS, () => setSettled({ ...heights.current }));
  }, [settle]);
  const [listHeight, setListHeight] = useState(height);
  const BAR = 56;
  const scale = Math.min((width - 24) / PAGE_W, (height - insets.top - insets.bottom - BAR * 2) / PAGE_H);
  const list = useRef<FlatList<Laid>>(null);
  const scrolled = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => setAt(Math.round(event.nativeEvent.contentOffset.y / listHeight)), [listHeight]);
  const share = () => {
    if (!pages) return;
    const section = pages[at]?.section ?? 0;
    const intro = !!SECTIONS()[section].intro;
    const together = (page: Laid) => (intro ? !!SECTIONS()[page.section].intro : page.section === section);
    const pictures = pages.filter(together).map((page, i) => <View key={i}>{pageOf(page, false)}</View>);
    if (!pictures.length) return;
    shareCard({ content: () => null, paged: () => ({ head: null, blocks: [], pictures }) });
  };
  return (
    <ForcePalette value={RAHMAN_PAPER}>
      <View style={{ flex: 1, backgroundColor: RAHMAN_ART.table }}>
        {!pages ? (
          <>
            <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width: BLOCK_W, opacity: 0 }}>
              {SECTIONS().flatMap((section, s) => section.blocks.flatMap((block, i) => (block.kind === 'hadith' ? sizesOf(s) : HADITH_SIZES.slice(0, 1)).map(size => (
                <MeasuredBlock key={measureKey(s, i, size)} id={measureKey(s, i, size)} block={block} size={size} onHeight={measured} />
              ))))}
            </View>
            <LoadingDots fill label={`جارٍ تجهيز مشهد ${RAHMAN_NAME}`} />
          </>
        ) : (
          <FlatList ref={list} data={pages} keyExtractor={(_, i) => String(i)} pagingEnabled showsVerticalScrollIndicator={false}
            onScroll={scrolled} scrollEventThrottle={64} initialNumToRender={2} windowSize={3}
            onLayout={event => setListHeight(event.nativeEvent.layout.height)}
            getItemLayout={(_, index) => ({ length: listHeight, offset: listHeight * index, index })}
            renderItem={({ item }) => (
              <View style={{ height: listHeight, alignItems: 'center', justifyContent: 'center', paddingTop: insets.top, paddingBottom: insets.bottom }}>
                <ScaledPage width={PAGE_W * scale}>{pageOf(item, true)}</ScaledPage>
              </View>
            )} />
        )}
        <ForcePalette value={dark}>
        <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <StandardButton kind="back" label="رجوع" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo('/scenes'))} />
          <View style={{ flex: 1 }} />
          <IconButton name="شارك" Icon={Send} label="شارك هذه الصفحات" onPress={share} disabled={!pages} />
        </View>
        </ForcePalette>
        {pages ? (
          <View pointerEvents="none" style={{ position: 'absolute', bottom: insets.bottom + 14, left: 0, right: 0 }}>
            <Text style={{ color: RAHMAN_ART.mark, fontSize: 14, textAlign: 'center' }}>{`${num(at + 1)} من ${num(pages.length)}`}</Text>
          </View>
        ) : null}
      </View>
    </ForcePalette>
  );
}

export const RahmanCover = ({ width }: { width: number }) => <ScaledPage width={width}>{pageOf({ section: 0, blocks: SECTIONS()[0].blocks.map((_, i) => i), size: HADITH_SIZES[0] }, false)}</ScaledPage>;

export function rahmanTeaser(): { by: string; words: Passage; source: string } | null {
  const teaser = rahmanTeaserWords();
  return teaser ? { by: 'السعدي', words: teaser.words, source: `تيسير الكريم الرحمن ص ${num(teaser.page)}` } : null;
}

export function RahmanCard({ palette, width, onPress, sources = false, bleed = false }: { palette: Palette; width: number; onPress?: () => void;
  sources?: boolean; bleed?: boolean }) {
  const teaser = rahmanTeaser();
  const inside = useInsideCard();
  const cover = <RahmanCover width={width} />;
  const body = (
    <View style={{ gap: 10 }}>
      {bleed ? (inside ? cover : <Card palette={palette} pad={0} clip bleed>{cover}</Card>) : <View style={{ alignSelf: 'center' }}><Card palette={palette} pad={0} clip>{cover}</Card></View>}
      {teaser ? (
        <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right', paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>
          <Text style={{ color: palette.ink }}>{teaser.by}: </Text>«<Preserved passage={teaser.words} quran={palette.quote} selectable={false} />»
          <Text style={{ color: palette.muted, fontSize: 14 }}> {teaser.source}</Text>
        </Text>
      ) : null}
    </View>
  );
  const card = onPress ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${RAHMAN_NAME}`} style={{ flexDirection: 'column' }}>{body}</TapRow> : body;
  return sources ? <View style={{ gap: 6 }}>{card}<SourceLine sources={rahmanSourceList()} palette={palette} /></View> : card;
}

export function rahmanSources(): QuizSource[] {
  const passage = tafsirSadiOf(SADI_OPENING.key);
  const quote = sadiOpeningQuote();
  return [
    { book: MUSHAF_BOOK },
    { book: 'صحيح البخاري', author: 'البخاري', edition: 'الطبعة السلطانية' },
    { book: 'صحيح مسلم', author: 'مسلم', edition: 'تحقيق محمد فؤاد عبد الباقي' },
    ...(passage ? [{ book: 'تيسير الكريم الرحمن', author: 'السعدي', at: `ص ${num(passage.pages[0])}`, url: tafsirSadiPage(passage), ...(quote ? { quote } : {}) }] : []),
    { book: 'المدونة القرآنية العربية', edition: 'التحليل الصرفي، الإصدار ٠٫٤', url: 'https://corpus.quran.com' },
  ];
}
export const rahmanSourceList = () => sourcesOf(rahmanSources());

export const shareRahman = () => shareCard({ content: () => null, paged: () => ({ head: null, blocks: [], pictures: [<RahmanCover key={0} width={PAGE_W} />] }) });

export function RahmanActions({ only }: { only?: 'open' | 'share' }) {
  return <>
    {only !== 'share' && <OpenButton label={`افتح مشهد ${RAHMAN_NAME}`} onPress={openRahman} />}
    {only !== 'open' && <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${RAHMAN_NAME}`} onPress={shareRahman} />}
  </>;
}
