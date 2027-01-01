import MoveHint from '@/components/MoveHint';
import { useMoveHint } from '@/lib/hooks/useMoveHint';
import { gestureDone } from '@/lib/moveHints';
import { memo, useCallback, useMemo, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import Preserved from '@/ui/Preserved';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { FlatList, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSwitchIn } from '@/ui/switchIn';
import { appScroll, useShrinkOnScroll } from '@/lib/chrome';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { Bookmark, BookOpenText, Copy, List, Search, Send } from 'lucide-react-native';
import { bookOf } from '@shared/books';
import { entryLabel, entryOfAyah, opensPassage, pageOfPrinted, pageOfSpot, paragraphWords, paragraphsOf, passageLabel, searchBook, spotOnPage, type BookEntry, type BookPage, type ReaderBookId, type Spot } from '@shared/bookReader';
import { isReaderBook, pageName } from '@shared/readerBooks';
import { readFasilas, readSavedParagraphs, serverFasilas, serverSavedParagraphs, setBookFasila, setLastBookSpot, lastBookSpot, subscribeFasilas, subscribeSavedParagraphs, toggleSavedParagraph } from '@shared/readingMarks';
import { counted, num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import GlassPill from '@/ui/GlassPill';
import Sheet from '@/ui/Sheet';
import { passageCite, passageText, sharePassage } from '@/components/BookPicture';
import ReaderPager from '@/components/ReaderPager';
import ActButton from '@/ui/ActButton';
import FloatingMenu from '@/ui/FloatingMenu';
import FasilaIcon, { FasilaRibbon } from '@/components/FasilaIcon';
import LoadingDots from '@/ui/LoadingDots';
import { BookList } from '@/components/Books';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useAwakeWhileFocused } from '@/lib/hooks/useAwakeWhileFocused';
import { surahNames } from '@/lib/branches';
import { useReaderBook, type ReaderBook } from '@/lib/readerBook';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { bookQuoteKey } from '@/lib/ayahSearch';
import { openMushaf, openPerson } from '@/lib/ways';
import { personOfEntry } from '@/lib/links';
import { sentenceName } from '@/lib/tarajim';
import { FEATURE_ICON } from '@/components/featureIcons';
import { buzz } from '@/lib/haptics';
import { usePalette, washOf, type Palette } from '@/lib/theme';
import IconButton, { StandardButton } from '@/ui/IconButton';
import { Tap } from '@/ui/Tap';
import Tabs from '@/ui/Tabs';
import { SearchField } from '@/ui/Field';
import Empty from '@/ui/Empty';
import { useDebounced } from '@/lib/hooks/useDebounced';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { hereRow } from '@/ui/hereRow';
import { useRecentSearches } from '@/lib/recentSearches';
import RecentSearches from '@/components/RecentSearches';
import { showsSpread, spreadStart } from '@/ui/column';
import { mushafSpread } from '@/lib/settings';
import { useReaderOrientation } from '@/lib/hooks/useReaderOrientation';
import { plainKey, useKeys } from '@/lib/hooks/useKeys';

// see docs/plans/book-reader.md
export default function BookScreen() {
  useReaderOrientation();
  const params = useLocalSearchParams<{ id?: string; entry?: string; at?: string; ayah?: string; printed?: string; head?: string; words?: string }>();
  const id: ReaderBookId = isReaderBook(params.id) ? params.id : 'sadi';
  const palette = usePalette();
  const book = useReaderBook(id);
  useStepDone('ayah', id === 'sadi' && !!book && !!params.ayah);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      {book ? <BookReader key={id} id={id} book={book} palette={palette} entry={params.entry} at={params.at} ayah={params.ayah} printed={params.printed} head={params.head} words={params.words} />
        : (
          <>
            <TopBar pinned shelf middle={<BookName id={id} />} />
            {book === null ? <LoadingDots fill /> : (
              <View style={{ padding: 16, gap: 12 }}>
                <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>هذا الكتاب ليس على هاتفك. نزّله ليُقرأ هنا بلا اتصال.</Text>
                <BookList kind={bookOf(id).kind} palette={palette} />
              </View>
            )}
          </>
        )}
    </View>
  );
}

const keyOf = (spot: Spot) => `${spot.entry}:${spot.at}`;
const nameOf = (surah: number | undefined) => (surah ? surahNames[surah] ?? num(surah) : surah === 0 ? 'المقدمة' : '');
const labelOf = (entry: BookEntry | undefined) => entry?.head ?? entryLabel(entry ?? { from: 0, to: 0 }, nameOf(entry?.surah));

const SAVED_WORDS = 160;

function BookReader({ id, book, palette, entry, at, ayah, printed, head, words }: { id: ReaderBookId; book: ReaderBook; palette: Palette; entry?: string; at?: string; ayah?: string; printed?: string; head?: string; words?: string }) {
  const { entries, pages } = book;
  useAwakeWhileFocused('book-reader');
  const shrink = useShrinkOnScroll();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const askedPage = (): number | null => {
    const [part, number] = (printed ?? '').split(':').map(Number);
    return part > 0 && number > 0 ? pageOfPrinted(pages, part, number) : null;
  };
  const asked = (): Spot | null => {
    if (entry !== undefined && Number.isInteger(Number(entry))) return { entry: Math.min(entries.length - 1, Math.max(0, Number(entry))), at: Number(at) || 0 };
    const [surah, number] = (ayah ?? '').split(':').map(Number);
    if (surah && number) return { entry: entryOfAyah(entries, surah, number), at: 0 };
    const printedPage = askedPage();
    return printedPage === null ? null : spotOnPage(entries, pages, printedPage, { head, words });
  };
  const [lit, setLit] = useState<Spot | null>(asked);
  const [aim, setAim] = useState<Spot | null>(asked);
  const [page, setPage] = useState(() => {
    const spot = asked() ?? lastBookSpot(id);
    return spot ? pageOfSpot(pages, spot) : askedPage() ?? 0;
  });
  const fasilas = useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas);
  const fasila = fasilas[id];
  const savedList = useSyncExternalStore(subscribeSavedParagraphs, readSavedParagraphs, serverSavedParagraphs);
  const saved = useMemo(() => new Set(savedList.filter(item => item.book === id).map(keyOf)), [savedList, id]);
  const [actions, setActions] = useState<{ spot: Spot; y: number } | null>(null);
  const [sheet, setSheet] = useState<'contents' | 'saved' | 'search' | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [spreadOn] = mushafSpread.use();
  const spread = spreadOn && !!size && showsSpread(size.width, size.height);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const onHeight = useCallback((at: number, h: number) => setHeights(prev => (Math.abs((prev[at] ?? 0) - h) < 1 ? prev : { ...prev, [at]: h })), []);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const moved = useRef(0);

  const linked = () => asked() !== null || askedPage() !== null;
  useAdjustOn([entry, at, ayah, printed, head, words], () => {
    const spot = asked();
    const printedPage = askedPage();
    if (!spot && printedPage === null) return;
    setLit(spot);
    setAim(spot);
    setPage(spot ? pageOfSpot(pages, spot) : printedPage!);
  });
  useOnChange([entry, at, ayah, printed, head, words], () => {
    if (linked()) router.setParams({ entry: undefined, at: undefined, ayah: undefined, printed: undefined, head: undefined, words: undefined });
  });

  const topRoom = insets.top + AIM_ROOM;
  const aimedAt = useRef<number | null>(null);
  const scrollToAim = () => {
    const aimed = aimedAt.current;
    if (aimed !== null) appScroll(() => scroller.current?.scrollTo({ y: Math.max(0, aimed - topRoom), animated: false }), false);
  };
  const onAim = (y: number) => { aimedAt.current = y; scrollToAim(); };
  const stopAiming = () => { aimedAt.current = null; setAim(null); };

  useOnChange([id, page, pages], () => {
    const first = pages[page]?.slices[0];
    if (first) setLastBookSpot(id, { entry: first.entry, at: first.from });
    if (aimedAt.current === null) scroller.current?.scrollTo({ y: 0, animated: false });
  });

  const hint = useMoveHint();
  const { ask } = hint;
  const turns = useRef(0);
  const turnTo = useCallback((next: number) => {
    setPage(next - 1);
    setActions(null);
    aimedAt.current = null;
    setAim(null);
    turns.current += 1;
    if (turns.current >= TURNS_BEFORE_HINT) ask('paragraph');
  }, [ask]);
  const onMove = useCallback(() => { moved.current = Date.now(); }, []);
  const goTo = (spot: Spot, light: boolean) => {
    setPage(pageOfSpot(pages, spot));
    setLit(light ? spot : null);
    aimedAt.current = null;
    setAim(light ? spot : null);
    setActions(null);
    setSheet(null);
  };
  const openAyah = useCallback((surah: number, ayah: number) => {
    openMushaf(`${surah}:${ayah}`);
  }, []);
  const onLong = useCallback((spot: Spot, y: number) => {
    if (Date.now() - moved.current < 350) return;
    buzz();
    gestureDone('paragraph');
    setLit(spot);
    setActions({ spot, y });
  }, []);
  const onTap = useCallback(() => {
    if (Date.now() - moved.current < 350) return;
    setActions(null);
    setLit(null);
  }, []);

  const openingWords = (spot: Spot) => entries[spot.entry].text.slice(spot.at, spot.at + SAVED_WORDS).split('\n')[0].trim();
  const where = (spot: Spot) => { const p = pages[pageOfSpot(pages, spot)]; return { part: p.part, page: p.page }; };
  const citedParagraph = (spot: Spot) => `${passageText({ id, entries, pages, spot })}\n\n${passageCite({ id, entries, pages, spot })}`;
  const height = size ? size.height - insets.top : 0;
  const shownPages = spread ? [spreadStart(page), spreadStart(page) + 1].filter(at => at < pages.length) : [page];
  const pagerHeight = Math.max(height, ...shownPages.map(at => heights[at + 1] ?? 0));
  const pageView = (at: number) => (
    <BookPageView book={id} entries={entries} page={pages[at]} index={at + 1} palette={palette} minHeight={height} bottom={bottom} top={insets.top + 56}
      lit={lit} aim={aim} saved={saved} onHeight={onHeight} onAim={onAim} onLong={onLong} onTap={onTap} onAyah={openAyah} />
  );
  const render = (at: number) => {
    if (!spread) return pageView(at - 1);
    const first = (at - 1) * 2;
    return (
      <View style={{ flexDirection: 'row', width: size?.width ?? 0 }}>
        {[first, first + 1].map(one => (
          <View key={one} style={{ width: (size?.width ?? 0) / 2 }}>{one < pages.length ? pageView(one) : null}</View>
        ))}
      </View>
    );
  };
  const focused = useIsFocused();
  useKeys(press => {
    if (!focused || sheet || !plainKey(press)) return false;
    const step = spread ? 2 : 1;
    const from = spread ? spreadStart(page) : page;
    if (press.key === 'ArrowLeft') { setPage(Math.min(pages.length - 1, from + step)); setActions(null); return true; }
    if (press.key === 'ArrowRight') { setPage(Math.max(0, from - step)); setActions(null); return true; }
    return false;
  });
  const fasilaPage = fasila ? pageOfSpot(pages, fasila) : -1;
  const spot = actions?.spot;
  const isSaved = !!spot && saved.has(keyOf(spot));
  const onFasila = spread ? shownPages.includes(fasilaPage) : fasilaPage === page;
  const markPage = () => {
    const first = pages[page]?.slices[0];
    if (!first) return;
    buzz();
    setBookFasila(id, onFasila ? null : { entry: first.entry, at: first.from, part: pages[page].part, page: pages[page].page });
  };
  const actionsAt = actions ? { x: (size?.width ?? 300) / 2, y: actions.y } : null;
  return (
    <View style={{ flex: 1 }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
      <ScrollView ref={scroller} showsVerticalScrollIndicator={false} scrollEventThrottle={32} onScroll={shrink} onScrollBeginDrag={() => { setActions(null); stopAiming(); }} onContentSizeChange={scrollToAim} style={{ flex: 1 }}>
        {size && height > 0 && (
          <ReaderPager key={spread ? 'spread' : 'page'} page={spread ? spreadStart(page) / 2 + 1 : page + 1} count={spread ? Math.ceil(pages.length / 2) : pages.length} width={size.width} height={pagerHeight} onPage={spread ? at => turnTo((at - 1) * 2 + 1) : turnTo} onMove={onMove} render={render} backEdge />
        )}
      </ScrollView>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
        <TopBar shelf middle={<BookName id={id} />} below={fasila && !onFasila && (
          <GlassPill small onPress={() => goTo(fasila, false)} label={`عد إلى فاصلتك، ${pageName(id, fasila.part, fasila.page)}`}
            icon={<FasilaIcon size={16} color={palette.accent} filled />} text={`عُد إلى فاصلتك، ${pageName(id, fasila.part, fasila.page)}`} style={{ position: 'relative' }} />
        )}>
          <IconButton name="الفاصلة" Icon={FasilaIcon} label={onFasila ? 'أزل الفاصلة من هذه الصفحة' : 'ضع الفاصلة في هذه الصفحة: هنا توقفت'} onPress={markPage} on={onFasila} tone="ink"
            render={icon => <FasilaIcon size={icon.size} color={icon.color} filled={onFasila} />} />
          <StandardButton kind="search" label="ابحث في الكتاب" onPress={() => setSheet('search')} />
          <IconButton name="الفهرس" Icon={List} label="فهرس الكتاب ومحفوظاته" onPress={() => setSheet('contents')} />
        </TopBar>
      </View>
      {actions && spot && (
        <FloatingMenu at={actionsAt} label="أزرار الفقرة" onClose={() => setActions(null)} top={insets.top + 52} palette={palette}>
          <ActButton Icon={Bookmark} label={isSaved ? 'أزلها من المحفوظات' : 'احفظ الفقرة'} name="احفظ" palette={palette} on={isSaved} tint={palette.root} filled
            onPress={() => { toggleSavedParagraph({ book: id, ...spot, ...where(spot), text: openingWords(spot) }); setActions(null); setLit(null); }} />
          {entries[spot.entry].surah > 0 && <ActButton Icon={BookOpenText} label="افتح الآية في المصحف" name="المصحف" palette={palette}
            onPress={() => { const { surah, from } = entries[spot.entry]; setActions(null); openAyah(surah, from || 1); }} />}
          <ActButton Icon={Copy} label="انسخ الفقرة" name="انسخ" palette={palette} onPress={() => { const text = citedParagraph(spot); setActions(null); void Clipboard.setStringAsync(text); }} />
          <ActButton Icon={Send} label="شارك" name="شارك" palette={palette}
            onPress={() => { setActions(null); setLit(null); sharePassage({ id, entries, pages, spot }, palette); }} />
        </FloatingMenu>
      )}
      <MoveHint hint={hint} hidden={!!sheet || !!actions} />
      <BookSheet open={sheet} onTab={setSheet} onClose={() => setSheet(null)} id={id} entries={entries} pages={pages} page={page} palette={palette}
        saved={savedList.filter(item => item.book === id)} onGo={goTo} />
    </View>
  );
}

const MARGIN = 20;
const AIM_ROOM = 72;
const TURNS_BEFORE_HINT = 2;

function BookName({ id }: { id: ReaderBookId }) {
  const palette = usePalette();
  return <Text accessibilityRole="header" numberOfLines={1} style={{ color: palette.ink, fontSize: 17, fontWeight: '600', textAlign: 'right' }}>{bookOf(id).title}</Text>;
}

function HeadPill({ Icon, text, label, onPress, palette }: { Icon: React.ComponentProps<typeof IconButton>['Icon']; text: string; label: string; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="link" accessibilityLabel={label} hitSlop={8}
      style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10, marginBottom: 4, paddingHorizontal: 10, height: 28, borderRadius: 14, borderWidth: 1, borderColor: palette.rule, backgroundColor: palette.card }}>
      <Icon size={14} color={palette.muted} />
      <Text style={{ color: palette.ink, fontSize: 14 }}>{text}</Text>
    </Tap>
  );
}

function quoteAction(quote: string) {
  const key = bookQuoteKey(quote);
  return key ? () => openMushaf(key) : undefined;
}

const BookPageView = memo(function BookPageView({ book, entries, page, index, palette, minHeight, bottom, top, lit, aim, saved, onHeight, onAim, onLong, onTap, onAyah }: {
  book: ReaderBookId; entries: BookEntry[]; page: BookPage; index: number; palette: Palette; minHeight: number; bottom: number; top: number;
  lit: Spot | null; aim: Spot | null; saved: ReadonlySet<string>;
  onHeight: (page: number, height: number) => void; onAim: (y: number) => void; onLong: (spot: Spot, y: number) => void; onTap: () => void; onAyah: (surah: number, ayah: number) => void;
}) {
  const pageView = useRef<ComponentRef<typeof View>>(null);
  const aimed = useRef<ComponentRef<typeof View>>(null);
  const measureAim = () => {
    if (pageView.current) aimed.current?.measureLayout(pageView.current, (_x, y) => onAim(y), () => {});
  };
  const aimAt = (node: ComponentRef<typeof View> | null) => {
    aimed.current = node;
    measureAim();
  };
  return (
    <Pressable ref={pageView} onPress={onTap} accessible={false} onLayout={event => { onHeight(index, event.nativeEvent.layout.height); measureAim(); }}
      style={{ minHeight, paddingTop: top, paddingBottom: bottom, paddingHorizontal: MARGIN + 4, backgroundColor: palette.paper }}>
      {page.slices.map(slice => {
        const entry = entries[slice.entry];
        const previous = entries[slice.entry - 1];
        const heads = slice.from === 0 && entry.surah > 0 && opensPassage(book, entry, previous);
        const ayah = entry.from || 1;
        const person = book === 'siyar' && slice.from === 0 ? personOfEntry(page.part, page.page, entry.head) : undefined;
        const aimsSlice = aim?.entry === slice.entry && aim.at === slice.from;
        return (
          <View key={`${slice.entry}:${slice.from}`} ref={aimsSlice ? aimAt : undefined} onLayout={aimsSlice ? measureAim : undefined}>
            {heads && (
              <HeadPill Icon={BookOpenText} text={passageLabel(book, entry, surahNames[entry.surah] ?? num(entry.surah))} palette={palette}
                label={`افتح ${passageLabel(book, entry, surahNames[entry.surah] ?? '')} في المصحف`} onPress={() => onAyah(entry.surah, ayah)} />
            )}
            {person && <HeadPill Icon={FEATURE_ICON.person} text={sentenceName(person)} palette={palette} label={`افتح صفحة ${sentenceName(person)}`} onPress={() => openPerson(person.slug)} />}
            {paragraphsOf(entry.text, slice).map(({ at, end }) => {
              const key = `${slice.entry}:${at}`;
              const on = lit?.entry === slice.entry && lit.at === at;
              const aimHere = !aimsSlice && aim?.entry === slice.entry && aim.at === at;
              const { words, open } = paragraphWords(book, entries, slice.entry, at, end);
              return (
                <Pressable key={at} ref={aimHere ? aimAt : undefined} onLayout={aimHere ? measureAim : undefined} onLongPress={event => onLong({ entry: slice.entry, at }, event.nativeEvent.pageY)} delayLongPress={350} onPress={onTap}
                  style={{ marginVertical: 3, borderRadius: 8, paddingHorizontal: 4, marginHorizontal: -4, backgroundColor: on ? washOf(palette, 'ink') : 'transparent' }}>
                  {saved.has(key) && <View style={{ position: 'absolute', right: -MARGIN + 4, top: 6 }}><FasilaRibbon color={palette.root} height={16} width={8} /></View>}
                  <Preserved passage={words} quranOpen={open} quran={palette.quote} selectable={false} quoteAction={quoteAction}
                    style={{ color: palette.ink, fontSize: 18, lineHeight: 36, textAlign: 'right', writingDirection: 'rtl', ...(at === 0 && entry.text.slice(0, end) === entry.head && { fontWeight: '700' }) }} />
                </Pressable>
              );
            })}
          </View>
        );
      })}
      <Text style={{ textAlign: 'center', color: palette.muted, fontSize: 14, marginTop: 14 }}>{pageName(book, page.part, page.page)}</Text>
    </Pressable>
  );
});

const TABS = [
  { tab: 'contents', label: 'الفهرس', Icon: List },
  { tab: 'saved', label: 'المحفوظات', Icon: Bookmark },
  { tab: 'search', label: 'البحث', Icon: Search },
] as const;

const HEAD_ROW = 44;
const ONE_LINE = 20;

function BookSheet({ open, onTab, onClose, id, entries, pages, page, palette, saved, onGo }: {
  open: 'contents' | 'saved' | 'search' | null; onTab: (tab: 'contents' | 'saved' | 'search') => void; onClose: () => void;
  id: ReaderBookId; entries: BookEntry[]; pages: BookPage[]; page: number; palette: Palette;
  saved: { entry: number; at: number; part: number; page: number; text: string }[]; onGo: (spot: Spot, light: boolean) => void;
}) {
  const [kept, setKept] = useState(open ?? 'contents');
  if (open && open !== kept) setKept(open);
  const switchIn = useSwitchIn(kept, TABS.map(each => each.tab));
  const heads = useMemo(() => {
    if (entries.some(entry => entry.head !== undefined)) return entries.map((entry, i) => ({ key: i, number: '', label: entry.head ?? '', spot: { entry: i, at: 0 } }));
    const seen = new Map<number, Spot>();
    entries.forEach((entry, i) => { if (!seen.has(entry.surah)) seen.set(entry.surah, { entry: i, at: 0 }); });
    return [...seen.entries()].map(([surah, spot]) => ({ key: surah, number: surah ? num(surah) : '', label: nameOf(surah), spot }));
  }, [entries]);
  const here = pages[page]?.slices[0]?.entry ?? 0;
  const hereKey = entries[here]?.head !== undefined ? here : entries[here]?.surah;
  const line = HEAD_ROW * Math.max(1, useWindowDimensions().fontScale);
  const oneLine = useMemo(() => heads.every(({ label }) => label.length <= ONE_LINE), [heads]);
  const [query, setQuery] = useState('');
  const recent = useRecentSearches(`book:${id}`);
  const settled = useDebounced(query, 250);
  const found = useMemo(() => ({ ...searchBook(entries, pages, settled), query: settled }), [settled, entries, pages]);
  const row = { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderColor: `${palette.rule}66` } as const;
  return (
    <Sheet open={!!open} onClose={onClose} palette={palette} tall title={bookOf(id).title}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
        <Tabs options={TABS.map(({ tab, label, Icon }) => ({ key: tab, label, Icon }))} value={kept} onChange={onTab} palette={palette} fill />
      </View>
      <Animated.View key={kept} entering={switchIn} style={{ flex: 1 }}>
        {kept === 'contents' && (
          <FlatList data={heads} keyExtractor={item => String(item.key)} style={{ flex: 1 }} initialNumToRender={40}
            initialScrollIndex={Math.max(0, heads.findIndex(item => item.key === hereKey))} onScrollToIndexFailed={() => {}}
            getItemLayout={oneLine ? (_, index) => ({ length: line, offset: line * index, index }) : undefined}
            renderItem={({ item: { key, number, label, spot } }) => {
              const at = pages[pageOfSpot(pages, spot)];
              const mark = hereRow(palette, key === hereKey, { padding: 16, label: `${label}، ${pageName(id, at.part, at.page)}` });
              return (
                <Pressable onPress={() => onGo(spot, false)} accessibilityRole="link" accessibilityLabel={mark.accessibilityLabel}
                  style={[oneLine ? { height: line } : { minHeight: HEAD_ROW }, { flexDirection: 'row', alignItems: 'center', gap: 8 }, mark.style]}>
                  {number ? <Text style={{ width: 30, color: palette.ink, fontSize: 13 }}>{number}</Text> : null}
                  <Text numberOfLines={oneLine ? 1 : 2} style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{label}</Text>
                  <Text style={{ color: palette.muted, fontSize: 13 }}>{pageName(id, at.part, at.page)}</Text>
                </Pressable>
              );
            }} />
        )}
        {kept === 'saved' && (
          <FlatList data={saved} keyExtractor={item => `${item.entry}:${item.at}`} style={{ flex: 1 }}
            ListEmptyComponent={<Empty text="لم تحفظ فقرة من هذا الكتاب بعد. اضغط على فقرة مطولًا لتحفظها." palette={palette} />}
            renderItem={({ item }) => (
              <Pressable onPress={() => onGo(item, true)} accessibilityRole="link" style={row}>
                <Text numberOfLines={2} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>{item.text}</Text>
                <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${pageName(id, item.part, item.page)}، ${labelOf(entries[item.entry])}`}</Text>
              </Pressable>
            )} />
        )}
        {kept === 'search' && (
          <View style={{ flex: 1 }}>
            <SearchField value={query} onChangeText={setQuery} onSubmitEditing={() => recent.remember(query)} placeholder="كلمة أو عبارة في الكتاب" label="ابحث في الكتاب" palette={palette} style={{ marginHorizontal: 16, marginBottom: 6 }} />
            {found.query === query && query.trim() && (
              <Text style={{ color: palette.muted, fontSize: 13, paddingHorizontal: 16, textAlign: 'right' }}>
                {found.hits.length ? `${found.more ? 'أول ' : ''}${counted(found.hits.length, ['موضع', 'موضعان', 'مواضع', 'موضعًا'])}` : 'لا يوجد هذا في الكتاب.'}
              </Text>
            )}
            <FlatList data={found.query === query ? found.hits : []} keyExtractor={hit => `${hit.entry}:${hit.at}`} style={{ flex: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
              ListHeaderComponent={query.trim() ? undefined : (
                <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
                  <RecentSearches title="بحثت في هذا الكتاب" searches={recent.searches} onPick={setQuery} onForget={recent.forget} onForgetAll={recent.forgetAll} palette={palette} />
                </View>
              )}
              renderItem={({ item: hit }) => {
                const at = pages[hit.page];
                const slice = at.slices.find(item => item.entry === hit.entry);
                const paragraph = Math.max(entries[hit.entry].text.lastIndexOf('\n', hit.at) + 1, slice?.from ?? 0);
                return (
                  <Pressable onPress={() => { recent.remember(query); onGo({ entry: hit.entry, at: paragraph }, true); }} accessibilityRole="link" style={row}>
                    <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>
                      {hit.before}<Text style={{ color: palette.ink, fontWeight: '700' }}>{hit.match}</Text>{hit.after}
                    </Text>
                    <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${pageName(id, at.part, at.page)}، ${labelOf(entries[hit.entry])}`}</Text>
                  </Pressable>
                );
              }} />
          </View>
        )}
      </Animated.View>
    </Sheet>
  );
}

