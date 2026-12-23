import { memo, useCallback, useRef, useState } from 'react';
import { FlatList, ScrollView, useWindowDimensions, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { List, Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { sharePages } from '@shared/sharePages';
import { RAHMAN_KEY, RAHMAN_NAME, SCENE_HADITH_BY_ID, rahmanSections, SADI_OPENING, type RahmanBlock, type RahmanSection } from '@shared/quran/scenes/rahman';
import { rahmanHadithParts, rahmanTeaserWords, sadiOpeningQuote } from '@shared/quran/scenes/rahmanText';
import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import { GALAXY_PAPERS } from '@shared/scenes/galaxy';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { tafsirSadiPage } from '@shared/quran/tafsirSadi';
import { MUSHAF_BOOK, type QuizSource } from '@shared/quiz/sources';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card, { useInsideCard } from '@/ui/Card';
import IconButton, { StandardButton } from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import { FadeEdge } from '@/ui/FadeCut';
import LoadingDots from '@/ui/LoadingDots';
import Sheet from '@/ui/Sheet';
import { ThreadList, ThreadRow } from '@/ui/ThreadList';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { goTo, pushPage } from '@/lib/ways';
import { shareCard } from '@/lib/shareImage';
import { ForcePalette, PAGE_GUTTER, RAHMAN_PAPER, type Palette } from '@/lib/theme';
import { BLOCK_GAP, BLOCK_W, hadithRef, PAGE_H, PAGE_ROOM, PAGE_W, rahmanAyat, RahmanBlockView, RahmanPage, ScaledPage } from './scenes/RahmanPage';
import { reportRahmanHeights, shippedRahmanHeights } from '@/lib/rahmanSizes';
import { showsSpread, spreadPairs, spreadStart } from '@/ui/column';

let sections: RahmanSection[] | null = null;
const SECTIONS = () => (sections ??= rahmanSections(rahmanAyat(), rahmanHadithParts));
export const openRahman = () => pushPage({ pathname: '/scene', params: { id: RAHMAN_KEY } });

type Laid = { section: number; blocks: number[]; fit: number };
let laidOnce: Laid[] | null = null;
const FIRST_SECTIONS = 2;
const MORE_SECTIONS = 4;

function layOut(heights: Record<string, number>, upTo = SECTIONS().length): Laid[] {
  const laid: Laid[] = [];
  for (const [s, section] of SECTIONS().slice(0, upTo).entries()) {
    const hs = section.blocks.map((_, i) => heights[`${s}/${i}`]);
    if (hs.some(h => h === undefined)) return laid;
    for (const blocks of sharePages({ heights: hs, room: PAGE_ROOM, firstRoom: PAGE_ROOM, gap: BLOCK_GAP })) {
      const tall = blocks.reduce((sum, i) => sum + hs[i], 0) + BLOCK_GAP * (blocks.length - 1);
      laid.push({ section: s, blocks, fit: Math.min(1, PAGE_ROOM / tall) });
    }
  }
  return laid;
}

function shippedLayout(): Laid[] | null {
  const shipped = shippedRahmanHeights();
  const laid = shipped ? layOut(shipped) : [];
  return laid.at(-1)?.section === SECTIONS().length - 1 ? laid : null;
}

const MeasuredBlock = memo(function MeasuredBlock({ id, block, onHeight }: { id: string; block: RahmanBlock; onHeight: (id: string, height: number) => void }) {
  return (
    <View collapsable={false} style={{ position: 'absolute', top: 0, width: BLOCK_W }} onLayout={(event: LayoutChangeEvent) => onHeight(id, event.nativeEvent.layout.height)}>
      <RahmanBlockView block={block} live={false} />
    </View>
  );
});

const PART_NAMES: Record<string, string> = { name: '«الرحمن» في القرآن والصحيحين', mercy: 'مئة رحمة' };
const HADITH_PART = 'الأحاديث';

type Part = { title: string; page: number; hadith: boolean };
function partsOf(pages: Laid[]): Part[] {
  return SECTIONS().map((section, s) => ({
    title: section.title || PART_NAMES[section.id] || hadithRef(section.id).split(/ · |، /)[0],
    page: pages.findIndex(page => page.section === s),
    hadith: !section.title && !PART_NAMES[section.id] && !!SCENE_HADITH_BY_ID[section.id],
  })).filter(part => part.page >= 0);
}

function Contents({ open, onClose, pages, at, onJump }: { open: boolean; onClose: () => void; pages: Laid[]; at: number; onJump: (page: number) => void }) {
  const parts = partsOf(pages);
  const here = parts.reduce((found, part, i) => (part.page <= at ? i : found), 0);
  const firstHadith = parts.findIndex(part => part.hadith);
  const numbers = parts.map((_, i) => parts.slice(0, i + 1).filter(part => !part.hadith).length + (firstHadith >= 0 && i >= firstHadith ? 1 : 0));
  const row = (key: string, title: string, page: number, number: number | undefined, on: boolean) => (
    <ThreadRow key={key} number={number} title={title} end={num(page + 1)} on={on} surface={RAHMAN_PAPER.paper} palette={RAHMAN_PAPER} onPress={() => onJump(page)} />
  );
  return (
    <Sheet open={open} onClose={onClose} palette={RAHMAN_PAPER} title="الفهرس" tall>
      <ScrollView style={{ flex: 1 }}>
        <ThreadList palette={RAHMAN_PAPER}>
          {parts.map((part, i) => (
            <View key={i}>
              {i === firstHadith ? row('hadith', HADITH_PART, part.page, numbers[i] - (part.hadith ? 0 : 1), false) : null}
              {row(String(i), part.title, part.page, part.hadith ? undefined : numbers[i], i === here)}
            </View>
          ))}
        </ThreadList>
      </ScrollView>
    </Sheet>
  );
}

const pageOf = (page: Laid, live: boolean, brand = false, moving = false) => {
  const section = SECTIONS()[page.section];
  return <RahmanPage title={section.title} blocks={page.blocks.map(i => section.blocks[i])} live={live} moving={moving} brand={brand} fit={page.fit} />;
};

export default function RahmanScene() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const measuring = useLocalSearchParams<{ measure?: string }>().measure === '1';
  const all = SECTIONS().length;
  const heights = useRef<Record<string, number>>({});
  const [pages, setPages] = useState<Laid[] | null>(() => (measuring ? null : laidOnce ?? (laidOnce = shippedLayout())));
  const start = pages ? all : FIRST_SECTIONS;
  const upTo = useRef(start);
  const [mounted, setMounted] = useState(start);
  const done = mounted >= all && !!pages && pages.at(-1)?.section === all - 1;
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(false);
  const [contents, setContents] = useState(false);
  const reader = useScreenReader();
  const bars = shown || reader;
  const measured = useCallback((key: string, h: number) => {
    if (heights.current[key] === h) return;
    heights.current[key] = h;
    const laid = layOut(heights.current, upTo.current);
    if (laid.at(-1)?.section !== upTo.current - 1) return;
    setPages(laid);
    if (upTo.current < all) {
      upTo.current = Math.min(all, upTo.current + MORE_SECTIONS);
      setMounted(upTo.current);
      return;
    }
    laidOnce = laid;
    if (measuring) reportRahmanHeights(heights.current);
  }, [all, measuring]);
  const [listHeight, setListHeight] = useState(height);
  const wide = showsSpread(width, height);
  const scale = Math.min(width / (wide ? 2 : 1) / PAGE_W, height / PAGE_H);
  const list = useRef<FlatList<Laid[]>>(null);
  const scrolled = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const item = Math.round(event.nativeEvent.contentOffset.y / listHeight);
    setAt(wide ? item * 2 : item);
  }, [listHeight, wide]);
  const share = () => {
    if (!pages) return;
    const section = pages[at]?.section ?? 0;
    const pictures = pages.filter(page => page.section === section).map((page, i) => <View key={i}>{pageOf(page, false, i === 0)}</View>);
    if (!pictures.length) return;
    shareCard({ content: () => null, paged: () => ({ head: null, blocks: [], pictures, ratio: PAGE_H / PAGE_W }) });
  };
  return (
    <ForcePalette value={RAHMAN_PAPER}>
      <View testID={pages?.some(page => page.fit < 1) ? 'rahman-shrunk' : 'rahman-fits'} style={{ flex: 1, backgroundColor: RAHMAN_PAPER.paper }}>
        {!done ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width: BLOCK_W, opacity: 0 }}>
            {SECTIONS().slice(0, mounted).flatMap((section, s) => section.blocks.map((block, i) => (
              <MeasuredBlock key={`${s}/${i}`} id={`${s}/${i}`} block={block} onHeight={measured} />
            )))}
          </View>
        ) : null}
        {!pages ? (
          <LoadingDots fill label={`جارٍ تجهيز مشهد ${RAHMAN_NAME}`} />
        ) : (
          <FlatList ref={list} key={wide ? 'spread' : 'page'} data={wide ? spreadPairs(pages) : pages.map(page => [page])}
            keyExtractor={(_, i) => String(i)} pagingEnabled showsVerticalScrollIndicator={false}
            onScroll={scrolled} scrollEventThrottle={64} extraData={at} initialNumToRender={2} windowSize={3}
            initialScrollIndex={wide ? spreadStart(at) / 2 : at}
            onLayout={event => setListHeight(event.nativeEvent.layout.height)}
            getItemLayout={(_, index) => ({ length: listHeight, offset: listHeight * index, index })}
            renderItem={({ item, index }) => (
              <TapRow onPress={() => setShown(on => !on)} group={false} style={{ height: listHeight, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <View style={{ flexDirection: 'row' }}>
                  {item.map((page, side) => (
                    <ScaledPage key={side} width={PAGE_W * scale}>{pageOf(page, true, false, (wide ? index * 2 + side : index) === at)}</ScaledPage>
                  ))}
                </View>
              </TapRow>
            )} />
        )}
        {bars || !pages ? (
          <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <StandardButton kind="back" label="رجوع" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo('/scenes'))} />
            <View style={{ flex: 1 }} />
            <IconButton name="الفهرس" Icon={List} label={`فهرس مشهد ${RAHMAN_NAME}`} onPress={() => setContents(true)} disabled={!pages} />
            <IconButton name="شارك" Icon={Send} label="شارك هذه الصفحات" onPress={share} disabled={!pages} />
          </View>
        ) : null}
        {pages ? <Contents open={contents} onClose={() => setContents(false)} pages={pages} at={at}
          onJump={page => { setContents(false); setAt(page); list.current?.scrollToIndex({ index: wide ? spreadStart(page) / 2 : page, animated: false }); }} /> : null}
        {pages && bars ? (
          <View pointerEvents="none" style={{ position: 'absolute', bottom: insets.bottom + 14, left: 0, right: 0 }}>
            <Text style={{ color: RAHMAN_PAPER.muted, fontSize: 14, textAlign: 'center' }}>{wide && spreadStart(at) + 1 < pages.length ? `${num(spreadStart(at) + 1)}–${num(spreadStart(at) + 2)} من ${num(pages.length)}` : `${num(at + 1)} من ${num(pages.length)}`}</Text>
          </View>
        ) : null}
      </View>
    </ForcePalette>
  );
}

export const RahmanCover = ({ width, brand = false }: { width: number; brand?: boolean }) => <ScaledPage width={width}>{pageOf({ section: 0, blocks: SECTIONS()[0].blocks.map((_, i) => i), fit: 1 }, false, brand)}</ScaledPage>;

export function rahmanTeaser(): { by: string; words: Passage; source: string } | null {
  const teaser = rahmanTeaserWords();
  return teaser ? { by: 'السعدي', words: teaser.words, source: `تيسير الكريم الرحمن ص ${num(teaser.page)}` } : null;
}

const CARD_RATIO = 5 / 4;
const CARD_MOST_OF_SCREEN = 0.6;
const COVER_FADE = 72;

export function RahmanCard({ palette, width, onPress, sources = false, bleed = false }: { palette: Palette; width: number; onPress?: () => void;
  sources?: boolean; bleed?: boolean }) {
  const teaser = rahmanTeaser();
  const inside = useInsideCard();
  const { height: screen } = useWindowDimensions();
  const box = Math.min(width * CARD_RATIO, screen * CARD_MOST_OF_SCREEN);
  const cover = (
    <ForcePalette value={RAHMAN_PAPER}>
      <View style={{ width, height: box, overflow: 'hidden', backgroundColor: RAHMAN_PAPER.paper, alignItems: 'center', direction: 'rtl' }}>
        <RahmanCover width={width} />
        <FadeEdge height={COVER_FADE} palette={RAHMAN_PAPER} />
      </View>
    </ForcePalette>
  );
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
    ...GALAXY_PAPERS.map(paper => ({ book: paper.title, author: paper.authors, edition: paper.journal, url: paper.url })),
  ];
}
export const rahmanSourceList = () => sourcesOf(rahmanSources());

export const shareRahman = () => shareCard({ content: () => null, paged: () => ({ head: null, blocks: [], pictures: [<RahmanCover key={0} width={PAGE_W} brand />], ratio: PAGE_H / PAGE_W }) });

export function RahmanActions({ only }: { only?: 'open' | 'share' }) {
  return <>
    {only !== 'share' && <OpenButton label={`افتح مشهد ${RAHMAN_NAME}`} onPress={openRahman} />}
    {only !== 'open' && <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${RAHMAN_NAME}`} onPress={shareRahman} />}
  </>;
}
