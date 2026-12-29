import { useCallback, useMemo, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { Dimensions, Platform, ScrollView, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Text } from '@/ui/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from 'expo-router';
import { ArrowLeft, EyeOff, List, Settings } from 'lucide-react-native';
import Sheet from '@/ui/Sheet';
import { MushafSettings } from './Settings';
import { num } from '@shared/quran/arabicNumber';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { ayahHref, markAyah, wordMarkKey, markForgotten, toggleForgotten, rememberAyah, readAyahMarks, subscribeAyahMarks } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { placeAfter, readFasilas, readMemorizePage, serverFasilas, serverMemorizePage, setMemorizePage, setQuranFasila, subscribeFasilas, subscribeMemorizePage, type QuranFasila, type ReaderPlace } from '@shared/readingMarks';
import { liftMark, readGestures, type Gesture as Touching, type GestureAction } from '@shared/readerGestures';
import { forgotToggle, inSelection, isForgotten, isPhrase, selectedText, selectionOf, wordKeys, type HeldLines, type Selection } from '@shared/quran/selection';
import { ALL_FORGOTTEN, forgottenAyat, isKey, isReviewScope, nextInReview, reviewAyatIn, reviewedBefore, reviewPosition, reviewStart, type RecitePosition, type ReviewScope } from '@shared/quran/recite';
import ReciteSheet, { type ReciteStart } from './recite/ReciteSheet';
import MoveHint from './MoveHint';
import TopBar, { TOP_BAR } from '@/ui/TopBar';
import { LISTEN_BAR, tabBarBottom, tabBarTop } from '@/ui/tabBarSpace';
import TurnWatch from './TurnWatch';
import ReaderPager from './ReaderPager';
import MushafPageView, { isOpening, type Touch, type Write } from './MushafPageView';
import { IndexSheet, type Jump } from './ReaderSheets';
import BulbPop, { type Pop } from '@/ui/BulbPop';
import GlassPill from '@/ui/GlassPill';
import AyahSheet, { type AyahPart, type AyahSheetOpen } from './AyahSheet';
import TopicSheet, { type TopicOpen } from './TopicSheet';
import NoteSheet from './NoteSheet';
import type { ButtonBox } from '@/ui/ActButton';
import FloatingMenu from '@/ui/FloatingMenu';
import { ayahMenuGroups, PartChoice, useAyahMenuFacts, type PartBubble, type PartKind } from './AyahMenu';
import { isPartSaved, savedMarks, toggleAyahBookmark, togglePartBookmark } from '@shared/ayahBookmarks';
import FasilaIcon from './FasilaIcon';
import { shareAyah } from './AyahShare';
import ListenFloat from './ListenFloat';
import ListenSheet from './ListenSheet';
import { useOwnListenBar } from '@/lib/listenBarOwner';
import RecitePill, { RECITE_BAR } from './recite/RecitePill';
import FloatingBar from '@/ui/FloatingBar';
import IconButton from '@/ui/IconButton';
import { useRecite } from './recite/useRecite';
import { useVoiceRecite } from './recite/useVoiceRecite';
import { listen, readListening, useListening } from '@/lib/listen';
import { firstAyahOfPage, PAGES, pageData, pageOfAyah, surahBefore } from '@/lib/mushaf';
import { spreadOf, turn } from '@shared/quran/readerPage';
import { pageModel, reciteView } from '@shared/quran/recitePage';
import { lemmasAtMushafWord } from '@shared/quran/words';
import { sectionAt, surahTopicsOf } from '@shared/quran/surahTopics';
import { words } from '@/lib/words';
import { back, openAyahPage } from '@/lib/ways';
import { isBoolean, isNumberIn, isRecord, readJson, writeJson } from '@/lib/storage';
import { holdImmersive } from '@/lib/chrome';
import { buzz } from '@/lib/haptics';
import { useKeyboardHeight } from '@/lib/keyboard';
import { usePageTouch } from '@/lib/usePageTouch';
import { fitsWidth, pageHeight, settleZoom } from '@/lib/pageZoom';
import { useIntent } from '@/lib/intent';
import { usePalette } from '@/lib/theme';
import { hintsSeen, mushafLook, mushafSpread, penRule } from '@/lib/settings';
import { gestureDone, hintDue } from '@/lib/moveHints';
import { useMoveHint } from '@/lib/hooks/useMoveHint';
import { showsSpread } from '@/ui/column';
import { surahName, SURAH_TITLES } from '@shared/quran/surahNames';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useBeforePaint } from '@/lib/hooks/useBeforePaint';
import { useLatest } from '@/lib/hooks/useLatest';
import { useLater } from '@/lib/hooks/useLater';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { cameraRoom } from '@/lib/cameraRoom';
import { useReaderOrientation } from '@/lib/hooks/useReaderOrientation';
import { plainKey, useKeys } from '@/lib/hooks/useKeys';
import { useAwakeWhileFocused } from '@/lib/hooks/useAwakeWhileFocused';

const PLACE = 'reader-place';
const INDICATOR = 20;
const UNDO_PLACE = 5000;
const FASILA_PILL = 44;
const LAST_RECITE = 'reader-recite-last';
const BARS_IDLE = 4000;
const TURNS_BEFORE_HINT = 3;
type Place = ReaderPlace & { position?: RecitePosition | null; reviewing?: boolean; reviewFrom?: string; reviewScope?: ReviewScope; y?: number };
const isPosition = (value: unknown): value is RecitePosition =>
  isRecord(value) && isKey(value.start as string) && (value.shown === null || isKey(value.shown as string)) && isNumberIn(0, Infinity)(value.words) && (value.gaps === undefined || (Array.isArray(value.gaps) && value.gaps.every(isNumberIn(0, Infinity))));
const isPlace = (value: unknown): value is Place =>
  isRecord(value) && isNumberIn(1, PAGES)(value.page) && (value.reading === undefined || isNumberIn(1, PAGES)(value.reading)) && (value.position == null || isPosition(value.position)) && (value.reviewing === undefined || isBoolean(value.reviewing)) && (value.reviewFrom === undefined || isKey(value.reviewFrom as string)) && (value.reviewScope === undefined || isReviewScope(value.reviewScope)) && (value.y === undefined || isNumberIn(-Infinity, Infinity)(value.y));
const ZOOM = 'reader-zoom';
const WRITE = 'reader-write';

const models = new Map<number, ReturnType<typeof pageModel>>();
const modelOf = (page: number) => {
  let model = models.get(page);
  if (!model) models.set(page, (model = pageModel(pageData(page), surahBefore(page))));
  return model;
};

const plainSurah = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return `${surahName(surah)} ${num(ayah)}`; };

const countSize = (at: number, total: number) => {
  const digits = String(at).length + String(total).length;
  return digits <= 4 ? 12 : digits <= 6 ? 10 : 9;
};

export type ReaderStart = { at: string; words?: { from: number; to: number }; through?: string };

// see docs/plans/links-stay-in-tab.md
export default function Reader({ start }: { start?: ReaderStart } = {}) {
  const own = !start;
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  useReaderOrientation();
  useAwakeWhileFocused('mushaf-reader');
  useOwnListenBar(focused);
  const place = useMemo(() => (own ? readJson(PLACE, isPlace) : start && { page: pageOfAyah(start.at) ?? 1, position: null }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [page, setPage] = useState(() => Math.min(PAGES, Math.max(1, place?.page ?? 1)));
  const [memorizing, setMemorizing] = useState(() => place?.reading !== undefined && readMemorizePage() !== null);
  const memorize = useSyncExternalStore(subscribeMemorizePage, readMemorizePage, serverMemorizePage);
  const [position, setPosition] = useState<RecitePosition | null>(place?.position ?? null);
  const [reviewing, setReviewing] = useState(!!place?.reviewing && !!place?.position);
  const [reviewFrom, setReviewFrom] = useState(place?.reviewFrom ?? null);
  const [reviewScope, setReviewScope] = useState<ReviewScope>(place?.reviewScope ?? ALL_FORGOTTEN);
  useOnChange([reviewing], () => { if (!reviewing) { setReviewFrom(null); setReviewScope(ALL_FORGOTTEN); } });
  const [reciteSheet, setReciteSheet] = useState<'page' | 'forgotten' | null>(null);
  const [mark, setMark] = useState<{ key: string; page: number; words?: { from: number; to: number }; through?: string } | null>(() => (start ? { key: start.at, page: pageOfAyah(start.at) ?? 1, ...(start.words ? { words: start.words } : {}), ...(start.through ? { through: start.through } : {}) } : null));
  const [ayahSheet, setAyahSheet] = useState<AyahSheetOpen | null>(null);
  const [tools, setTools] = useState(!own);
  const [activity, setActivity] = useState(0);
  const wakeBars = useCallback(() => setActivity(was => was + 1), []);
  const [sheet, setSheet] = useState<'index' | 'settings' | null>(null);
  const [actions, setActions] = useState<{ key: string; x: number; y: number; lines?: HeldLines; lemmas: number[]; words?: Selection; holding?: boolean; dragging?: boolean;
    bubble?: PartBubble } | null>(null);
  const [phrase, setPhrase] = useState<string | null>(null);
  const [size, setSize] = useState(() => { const { width, height } = Dimensions.get('window'); return { width, height }; });
  const [facing, setFacing] = useState(0);
  const [zoom, setZoom] = useState(() => settleZoom(readJson(ZOOM, isNumberIn(0, Infinity)) ?? 1));
  const flowing = zoom > 1;
  const [heights, setHeights] = useState<Record<number, number>>({});
  const onHeight = useCallback((at: number, h: number) => setHeights(prev => (Math.abs((prev[at] ?? 0) - h) < 1 ? prev : { ...prev, [at]: h })), []);
  const [drawn, setDrawn] = useState<ReadonlySet<number>>(new Set());
  const onDrawn = useCallback((at: number) => setDrawn(was => (was.has(at) ? was : new Set(was).add(at))), []);
  const anchor = useRef<{ share: number; screen: number; from: number } | null>(null);
  const quietUntil = useRef(0);
  const forgot = useSyncExternalStore(subscribeAyahMarks, readAyahMarks);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const fasila = useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas).quran ?? null;
  const [noting, setNoting] = useState<string | null>(null);
  const listening = useListening();
  const [listenFrom, setListenFrom] = useState<string | null>(null);
  const [listenOpen, setListenOpen] = useState(false);
  const [following, setFollowing] = useState(() => !readListening());
  const [startedHere, setStartedHere] = useState(false);
  const listenPage = listening ? pageOfAyah(listening.key) ?? null : null;
  useOnChange([listenPage, following, position, focused], () => { if (focused && listenPage && following && !position) setPage(listenPage); });
  useOnChange([listening?.range], () => {
    if (listening) {
      setFollowing(startedHere);
      const [first, final] = [listening.range.from, listening.range.to].map(key => pageOfAyah(key) ?? page);
      if (startedHere && (page < first || page > final)) setMemorizing(false);
    }
    setStartedHere(false);
  });
  useOnChange([listening], () => { if (!listening) setFollowing(true); });
  const marks = useMemo(() => savedMarks(bookmarks), [bookmarks]);
  const { ayat: saved, words: savedWords } = marks;
  const forgotten = useMemo(() => forgottenAyat(Object.keys(forgot)), [forgot]);
  const reviewAyat = useMemo(() => reviewAyatIn(forgotten, reviewScope), [forgotten, reviewScope]);
  const last = useMemo(() => (focused && own ? readJson(LAST_RECITE, isPlace) : undefined), [focused, position]); // eslint-disable-line react-hooks/exhaustive-deps

  const reciting = !!position;
  const mode = reciting ? 'recite' : 'read';
  const model = modelOf(page);
  const [writing, setWriting] = useState(() => readJson(WRITE, isBoolean) ?? false);
  const [pen] = penRule.use();
  const turnTo = useCallback((next: number) => {
    setPage(next);
    setActions(null);
  }, []);
  const hint = useMoveHint();
  const { ask, play } = hint;
  const turns = useRef(0);
  const menuOpened = useRef(false);
  const gear = useRef<ComponentRef<typeof View>>(null);
  const turnByHand = useCallback((next: number) => {
    setFollowing(false);
    turnTo(next);
    turns.current += 1;
    if (turns.current >= TURNS_BEFORE_HINT && readGestures().read.long === 'actions') ask('hold');
  }, [turnTo, ask]);
  useOnChange([actions], () => {
    if (actions) menuOpened.current = true;
    else if (menuOpened.current && !reciting) {
      menuOpened.current = false;
      if (!own || !hintDue('settings') || !hintsSeen.get().includes('hold')) return;
      setTools(true);
      gear.current?.measureInWindow((x, _, width) => ask('settings', { at: { x: x + width / 2, y: insets.top + TOP_BAR * 0.8 }, follows: true }));
    }
  });
  const jump = useCallback((to: Jump, recite?: 'review') => {
    setFollowing(false);
    setMemorizing(false);
    setPage(to.page);
    setActions(null);
    setTools(false);
    setMark(to.mark && !position ? { key: to.key, page: to.page, ...(to.through ? { through: to.through } : {}) } : null);
    if (recite === 'review') {
      setReviewing(true);
      setPosition(reviewPosition(to.key, readAyahMarks()));
    } else if (position) {
      setReviewing(false);
      setPosition(reviewPosition(to.key));
    }
  }, [position]);
  const recite = useRecite({ model, position, setPosition, writing, pen, autoFocus: true,
    until: reviewing ? position?.start ?? null : null,
    onPastEnd: () => {
      if (reviewing) { if (reviewNext) jump({ page: pageOfAyah(markAyah(reviewNext)) ?? page, key: reviewNext, mark: false }, 'review'); }
      else if (page < PAGES) turnTo(page + 1);
    } });
  const voice = useVoiceRecite({ model, position: reviewing ? null : position, setPosition, onPastEnd: () => { if (page < PAGES) turnTo(page + 1); } });
  const { view, boxes, checked, setChecked } = recite;
  const writeKey = recite.write?.key ?? null;
  const keyboard = useKeyboardHeight(reciting && writing);
  const toggleWriting = () => { setWriting(on => { writeJson(WRITE, !on); return !on; }); setChecked(null); boxes.blur(); };

  useWhileOpen(() => (focused && !tools ? holdImmersive() : undefined), [focused, tools]);

  useOnChange([reciting], () => {
    if (reciting) { setTools(false); setActions(null); }
  });

  const scrollY = useRef(place?.y ?? 0);
  const scrolled = useRef(0);
  const [scrollTop, setScrollTop] = useState(0);
  const keep = () => own && writeJson(PLACE, { ...placeAfter(readJson(PLACE, isPlace), page, memorizing), position, reviewing, ...(reviewFrom ? { reviewFrom } : {}), ...(reviewScope.kind !== 'all' ? { reviewScope } : {}), y: flowing || fitsWidth(size.width, size.height) ? Math.round(scrollY.current) : 0 } satisfies Place);
  useOnChange([page, memorizing], () => { if (memorizing) setMemorizePage(page); });
  useOnChange([page, memorizing, position, reviewing, reviewFrom, reviewScope], () => {
    if (!own) return;
    keep();
    if (position && !reviewing) writeJson(LAST_RECITE, { page, position } satisfies Place);
  });

  useIntent('read', own, intent => {
    setFollowing(false);
    setActions(null);
    setTools(false);
    if (intent.setup) { setReciteSheet(intent.setup); return; }
    if (intent.show) { setSheet(null); setPosition(null); setMark(null); play(intent.show); return; }
    const to = (intent.at && pageOfAyah(intent.at)) || intent.page || page;
    setPage(to);
    setMemorizing(!!intent.memorize);
    setReviewing(false);
    setMark(intent.at && !intent.recite ? { key: intent.at, page: to } : null);
    setPosition(!intent.recite ? null : intent.at ? reviewPosition(intent.at) : { start: modelOf(to).order[0], shown: null, words: 0 });
  });

  const startRecite = (from: string = model.order[0]) => {
    setActions(null);
    setTools(false);
    setReviewing(false);
    setMark(null);
    setPosition({ start: from, shown: null, words: 0 });
  };
  const restartPage = () => { setActions(null); setReviewing(false); setChecked(null); setPosition({ start: model.order[0], shown: null, words: 0 }); };
  const stopRecite = () => { setActions(null); setReviewing(false); setPosition(null); setChecked(null); boxes.blur(); };
  const reviewKey = position?.start ?? '';
  const from = reviewFrom ?? reviewAyat[0] ?? reviewKey;
  const reviewNext = reviewing && position ? nextInReview(reviewAyat, reviewKey, from) : null;
  const reviewAt = position ? reviewedBefore(reviewAyat, reviewKey, from) + 1 : 1;
  const reviewTotal = reviewAyat.length + (position && !reviewAyat.includes(reviewKey) ? 1 : 0);
  const beginReview = (scope: ReviewScope, fromPage: boolean) => {
    const first = reviewStart(reviewAyatIn(forgotten, scope), fromPage ? firstAyahOfPage(page) : null);
    if (!first) return;
    jump({ page: pageOfAyah(first) ?? page, key: first, mark: false }, 'review');
    setReviewScope(scope);
    setReviewFrom(first);
  };
  const startFrom = (start: ReciteStart) => {
    setReciteSheet(null);
    if (start.kind === 'page') startRecite();
    else if (start.kind === 'ayah' && mark) startRecite(mark.key);
    else if (start.kind === 'continue' && last?.position) { setReviewing(false); setPosition(last.position); if (last.page !== page) setMemorizing(false); setPage(last.page); }
    else if (start.kind === 'forgotten') beginReview(start.scope, start.fromPage);
  };

  const revealNextAyah = recite.nextAyah;
  const revealNextWord = recite.nextWord;
  const stepBackOne = recite.back;

  const modelAt = (key: string) => modelOf(pageOfAyah(key) ?? page);
  const ayahText = (key: string) => modelAt(key).lines.flatMap(line => line?.filter(group => group.word && `${group.surah}:${group.ayah}` === key).map(group => group.word) ?? []).join(' ');
  const ayahWords = (key: string) => modelAt(key).lines.flatMap(line => line?.filter(group => group.word && group.word !== '۞' && `${group.surah}:${group.ayah}` === key).map(group => group.word) ?? []);
  const toggleSaved = (key: string) => toggleAyahBookmark(key, ayahText(key), ayahHref(key), marks);

  const [pop, setPop] = useState<Pop | null>(null);
  const root = useRef<ComponentRef<typeof View>>(null);
  const origin = useRef(0);
  const popAt = (x: number, y: number, kind: Pop['kind'], on: boolean) => setPop(was => ({ id: (was?.id ?? 0) + 1, x, y: y - origin.current, kind, on }));
  const [undo, setUndo] = useState<{ from: QuranFasila; to: QuranFasila } | null>(null);
  const undoLater = useLater();
  const [memorizeUndo, setMemorizeUndo] = useState<{ page: number; memorizing: boolean } | null>(null);
  const memorizeLater = useLater();
  const placeFasila = (next: QuranFasila | null) => {
    buzz();
    const was = readFasilas().quran;
    setQuranFasila(next);
    popAt(size.width / 2, origin.current + size.height / 2, 'fasila', !!next);
    if (next && was?.page === next.page) return;
    undoLater.cancel();
    setUndo(next && was ? { from: was, to: next } : null);
    if (next && was) undoLater.after(UNDO_PLACE, () => setUndo(null));
  };
  const putFasilaBack = () => {
    if (undo && readFasilas().quran?.page === undo.to.page) { buzz(); setQuranFasila(undo.from); }
    undoLater.cancel();
    setUndo(null);
  };
  const liftFasila = () => { setActions(null); placeFasila({ key: firstAyahOfPage(page), page }); };
  const lift = () => {
    const picked = actions ? { key: actions.key, words: actions.words } : mark?.page === page && !mark.through ? { key: mark.key, words: mark.words && selectionOf(mark.key, mark.words.from, mark.words.to) } : null;
    if (!picked) { liftFasila(); return; }
    const kind = liftMark(readGestures().read.double);
    const { key, words: part } = picked;
    const on = kind === 'forgot'
      ? toggleForgotten(part ? wordKeys(part) : key)
      : part ? togglePartBookmark(part, selectedText(ayahWords(key), part), ayahHref(key), marks) : toggleSaved(key);
    buzz();
    popAt(actions?.x ?? size.width / 2, actions?.y ?? origin.current + size.height / 2, kind, on);
    setActions(null);
    setMark(null);
  };
  const run = (action: GestureAction, key: string | null, x: number, y: number, word?: number, gesture?: Touching, lines?: HeldLines) => {
    if (action === 'tools') setTools(on => !on);
    else if (action === 'next-ayah') revealNextAyah();
    else if (action === 'next-word') revealNextWord();
    else if (action === 'back') stepBackOne();
    else if (key && action === 'actions') {
      buzz();
      if (gesture === 'long') gestureDone('hold');
      setActions({ key, x, y, lines, holding: gesture === 'long' && word !== undefined, ...(word === undefined ? { lemmas: [] } : { words: selectionOf(key, word), lemmas: lemmasAtMushafWord(words, key, word) }) });
    }
    else if (key && action === 'forgot') popAt(x, y, 'forgot', toggleForgotten(position?.start === key && position.gaps ? position.gaps.map(word => wordMarkKey(key, word)) : key));
    else if (key && action === 'save') popAt(x, y, 'save', toggleSaved(key));
  };

  const moved = useRef(0);
  const actionsRef = useLatest(actions);
  const onSelect = useCallback((key: string, anchor: number, now: number, x: number, y: number, done: boolean, lines?: HeldLines) => {
    const current = actionsRef.current;
    if (!current || current.key !== key || !current.holding) return;
    const picked = selectionOf(key, anchor, now);
    const dragged = !!current.dragging || picked.to > picked.from;
    const lemmas = picked.to > picked.from ? [] : lemmasAtMushafWord(words, key, picked.from);
    setActions(done
      ? { ...current, words: picked, lemmas, holding: false, dragging: false, ...(dragged ? { x, y, lines } : {}) }
      : { ...current, words: picked, lemmas, dragging: dragged });
    setMark(was => (was?.key === key ? { ...was, words: { from: picked.from, to: picked.to } } : was));
  }, [actionsRef]);
  const openIndex = useCallback(() => { setActions(null); setSheet('index'); }, []);
  const [spreadOn] = mushafSpread.use();
  const spread = spreadOn && showsSpread(size.width, size.height) && !flowing && !reciting;
  const [look] = mushafLook.use();
  const sides = cameraRoom(insets, facing, flowing ? 'flowing' : look);
  const watchesTurn = focused && Platform.OS === 'ios' && !Platform.isPad && fitsWidth(size.width, size.height);
  const pageWidth = size.width - sides.left - sides.right;
  const markFor = (gesture: Touching, key: string | null, word?: number) =>
    setMark(current => (key && !(gesture === 'tap' && current?.key === key) ? { key, page: pageOfAyah(key) ?? page, ...(gesture === 'long' && word !== undefined ? { words: { from: word, to: word } } : {}) } : null));
  const touches = usePageTouch((gesture, key, x, y, word, lines) => {
    const open = actions;
    if (open?.words && inSelection(open.words, key, word)) {
      setActions(null);
      const action = readGestures()[mode].double;
      if (gesture !== 'double') return;
      if (action === 'forgot') { buzz(); popAt(x, y, 'forgot', toggleForgotten(wordKeys(open.words))); }
      else run(action, key, x, y, word, gesture);
      return;
    }
    if (mode === 'read' && gesture === 'tap' && key && readGestures().read.long === 'actions') ask('hold', { at: { x, y: y - origin.current } });
    const touched = key ? pageOfAyah(key) : undefined;
    if (touched && touched !== page && spread) setPage(touched);
    if (mode === 'read' && gesture === 'tap' && !tools) { setTools(true); wakeBars(); return; }
    wakeBars();
    if (mode === 'read' && gesture !== 'tap') markFor(gesture, key, word);
    run(readGestures()[mode][gesture], key, x, y, word, gesture, lines);
  }, () => readGestures()[mode].double !== 'none', (key, word) => { if (mode === 'read' && !actions) markFor('tap', key, word); });
  const cancelTouch = touches.cancel;
  const onMove = useCallback(() => {
    moved.current = Date.now();
    setScrollTop(scrolled.current);
    cancelTouch();
    wakeBars();
  }, [cancelTouch, setScrollTop, wakeBars]);
  const touchRef = useLatest((touch: Touch, key: string | null, x: number, y: number, word?: number, lines?: HeldLines) => {
    if (Date.now() - moved.current < 350) return;
    if (writeKey) { boxes.focus(); return; }
    if (actions && !(touch !== 'long' && inSelection(actions.words, key, word) && readGestures()[mode].double !== 'none')) { setActions(null); return; }
    touches.touch(touch, key, x, y, word, lines);
  });
  const onTouch = useCallback((touch: Touch, key: string | null, x: number, y: number, word?: number, lines?: HeldLines) => touchRef.current(touch, key, x, y, word, lines), [touchRef]);

  const pageInsets = { top: insets.top, bottom: Platform.OS === 'ios' ? Math.max(0, insets.bottom - INDICATOR) : insets.bottom };
  const barClear = { top: insets.top + (tools ? TOP_BAR : 0) + 8, bottom: keyboard ? keyboard + 8 : tools ? tabBarTop(insets.bottom) + 8 : tabBarBottom(insets.bottom) };
  const height = size.height - pageInsets.top - pageInsets.bottom;
  const printedOf = (at: number) => (spread || flowing ? height : pageHeight(pageWidth, height, isOpening(at)));
  const printedHeight = printedOf(page);
  const scrolls = flowing || printedHeight > height;
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollGesture = useMemo(() => Gesture.Native(), []);
  const [pinching, setPinching] = useState(false);
  const pinchFrom = useRef(0);
  const onPinch = useCallback((on: boolean) => {
    if (on) pinchFrom.current = scrolled.current;
    setPinching(on);
    wakeBars();
  }, [wakeBars]);
  const scrollTo = (y: number) => { scroller.current?.scrollTo({ y, animated: false }); scrolled.current = y; scrollY.current = y; };
  useOnChange([keyboard, scrolls], () => { if (!keyboard && !scrolls) { scrollTo(0); setScrollTop(0); } });
  const pagerHeight = flowing ? Math.max(height, heights[page] ?? 0) : printedHeight;
  const restoring = useRef(scrolls && !!place?.y);
  const shownPage = useRef(page);
  useBeforePaint([page], () => {
    if (shownPage.current === page) return;
    shownPage.current = page;
    restoring.current = false;
    scrollTo(0);
    setScrollTop(0);
  });
  const drawnHeight = heights[page];
  const scrollLater = useLater();
  useOnChange([drawnHeight, zoom], () => {
    scrollLater.cancel();
    if (!drawnHeight) return;
    let y: number | null = null;
    if (restoring.current && drawnHeight > height + 1) {
      restoring.current = false;
      y = Math.min(place?.y ?? 0, drawnHeight - height);
    } else if (anchor.current && (!scrolls || drawnHeight !== anchor.current.from)) {
      const { share, screen } = anchor.current;
      anchor.current = null;
      y = scrolls ? Math.max(0, Math.min(drawnHeight - height, share * drawnHeight - screen)) : 0;
    }
    if (y === null) return;
    scrollLater.nextFrame(() => { scrollTo(y); setScrollTop(y); });
  });
  const zoomTo = useCallback((next: number, focalY: number) => {
    anchor.current = { share: focalY / Math.max(1, pagerHeight), screen: focalY - pinchFrom.current, from: heights[page] ?? 0 };
    restoring.current = false;
    quietUntil.current = Date.now() + 800;
    setZoom(next);
    wakeBars();
    writeJson(ZOOM, next);
  }, [pagerHeight, heights, page, wakeBars]);
  const followFocus = (y: number, h: number) => {
    if (!keyboard && (!scrolls || Date.now() < quietUntil.current)) return;
    const top = pageInsets.top + 8;
    const bottom = keyboard ? size.height - keyboard - RECITE_BAR - 16 : size.height - (position ? barClear.bottom + RECITE_BAR : pageInsets.bottom) - 8;
    const opensHere = !keyboard && !flowing && !position;
    if (y + h > bottom) scroller.current?.scrollTo({ y: scrolled.current + y + (opensHere ? -top - h : h - bottom + 24), animated: true });
    else if (y < top) scroller.current?.scrollTo({ y: Math.max(0, scrolled.current - (top - y) - 24), animated: true });
  };
  const followRef = useLatest(followFocus);
  const onFocus = useCallback((y: number, h: number) => followRef.current(y, h), [followRef]);
  const write: Write | null = recite.write ? { ...recite.write, onActive: onFocus } : null;
  const [topic, setTopic] = useState<TopicOpen | null>(null);
  const barsLater = useLater();
  const barsBusy = !!sheet || !!reciteSheet || !!actions || !!ayahSheet || !!topic || !!noting || listenOpen || !!keyboard || reciting;
  useKeys(press => {
    if (!focused || barsBusy || !plainKey(press)) return false;
    if (press.key === 'ArrowLeft') { turnByHand(turn(page, spread, 1)); return true; }
    if (press.key === 'ArrowRight') { turnByHand(turn(page, spread, -1)); return true; }
    return false;
  });
  const pointing = hint.now?.id === 'settings';
  useOnChange([focused, tools, barsBusy, activity, pointing], () => {
    barsLater.cancel();
    if (focused && tools && !barsBusy && !pointing) barsLater.after(BARS_IDLE, () => setTools(false));
  });
  const fasilaAway = !position && fasila && fasila.page !== page ? fasila : null;
  const jumpToAyah = useCallback((surah: number, ayah: number, last = ayah) => {
    const key = `${surah}:${ayah}`;
    const to = pageOfAyah(key) ?? 1;
    jump({ page: to, key, mark: true, ...(last !== ayah ? { through: `${surah}:${last}` } : {}) });
  }, [jump]);
  const focus = scrolls ? (position ? view?.upcoming ?? null : mark?.page === page ? mark.key : null) : null;
  const selected = position ? (actions ? { key: actions.key, page: pageOfAyah(actions.key) ?? page, words: actions.words } : null) : mark;
  const through = selected && 'through' in selected ? selected.through ?? null : null;
  const markRun = selected ? { key: selected.key, through, first: selected.page, last: through ? pageOfAyah(through) ?? selected.page : selected.page } : null;
  const markOn = (at: number) => (markRun && at >= markRun.first && at <= markRun.last ? markRun : null);
  const pageView = (at: number, width: number) => {
    const atModel = modelOf(at);
    return (
      <MushafPageView page={at} data={pageData(at)} model={atModel} palette={palette} width={width} height={printedOf(at)} wide={scrolls && !flowing}
        zoom={zoom} onHeight={onHeight} onDrawn={onDrawn} focus={at === page ? focus : null} onFocus={onFocus}
        top={surahBefore(at)} names={SURAH_TITLES} mark={markOn(at)?.key ?? null} markThrough={markOn(at)?.through ?? null} markWords={selected?.page === at ? selected.words ?? null : null}
        recite={position ? reciteView(atModel, position) : null} playing={listening?.key ?? null} forgot={forgot} saved={saved} savedWords={savedWords} onTouch={onTouch} onSelect={onSelect}
        write={at === page ? write : null} checked={position && at === page ? checked : null} />
    );
  };
  const render = (at: number) => {
    const { width } = size;
    if (!spread) return <View style={{ paddingLeft: sides.left, paddingRight: sides.right }}>{pageView(at, pageWidth)}</View>;
    return (
      <View style={{ flexDirection: 'row', width, height }}>
        {spreadOf(at * 2 - 1).map(one => <View key={one} style={{ width: width / 2 }}>{pageView(one, width / 2)}</View>)}
      </View>
    );
  };

  const actionKey = actions?.key;
  const fasilaHere = !!fasila && (spread ? spreadOf(page).includes(fasila.page) : fasila.page === page);
  const memorizeHere = memorize !== null && (spread ? spreadOf(page).includes(memorize) : memorize === page);
  const placeMemorize = (on: boolean) => {
    buzz();
    memorizeLater.cancel();
    setMemorizeUndo(memorize === null ? null : { page: memorize, memorizing });
    memorizeLater.after(UNDO_PLACE, () => setMemorizeUndo(null));
    setMemorizing(on);
    setMemorizePage(on ? page : null);
  };
  const undoMemorize = memorizeUndo && (() => {
    buzz();
    memorizeLater.cancel();
    setMemorizing(memorizeUndo.memorizing && memorizeUndo.page === page);
    setMemorizePage(memorizeUndo.page);
    setMemorizeUndo(null);
  });
  const goMemorize = () => {
    if (memorize === null) return;
    setReciteSheet(null);
    jump({ page: memorize, key: firstAyahOfPage(memorize), mark: false });
    setMemorizing(true);
  };
  const lit = actions?.words;
  const litKeys = lit ? wordKeys(lit) : [];
  const litText = actions && lit ? selectedText(ayahWords(actions.key), lit) : '';
  const ayahForgot = !!actionKey && !!forgot[actionKey];
  const litForgot = isForgotten(litKeys, forgot);
  const toggleForgot = (keys: string[]) => {
    const { rest, forget } = forgotToggle(keys, forgot);
    for (const key of rest) rememberAyah(key);
    for (const key of forget) markForgotten(key);
    return forget.length > 0;
  };
  const chose = (kind: Pop['kind'], on: boolean) => { if (actions) { buzz(); popAt(actions.x, actions.y, kind, on); } setActions(null); setMark(null); };
  const copyAyah = (key: string) => { setActions(null); void Clipboard.setStringAsync(`«${ayahText(key)}»\n${plainSurah(key)}`); };
  const openBubble = (kind: PartKind) => (box: ButtonBox) => setActions(was => was && { ...was, bubble: was.bubble?.kind === kind ? undefined : { box, kind } });
  const litSaved = !!lit && isPartSaved(lit, marks);
  const saveLit = () => !!actions && !!lit && togglePartBookmark(lit, litText, ayahHref(actions.key), marks);
  const facts = useAyahMenuFacts(actionKey);
  const part = (to: AyahPart) => () => { const key = actions!.key; setActions(null); setAyahSheet({ key, part: to, word: lit?.from }); };
  const [actionSurah, actionAyah] = (actionKey ?? '0:0').split(':').map(Number);
  const topics = !!actionKey && !position && !!surahTopicsOf(actionSurah);
  const actionsAt = actions && !actions.dragging ? { x: actions.x, y: actions.lines?.top ?? actions.y } : null;
  return (
    <View ref={root} style={{ flex: 1, backgroundColor: palette.card }} onLayout={event => { const { width, height } = event.nativeEvent.layout; setSize(was => (was.width === width && was.height === height ? was : { width, height })); root.current?.measureInWindow((_x: number, y: number) => { origin.current = y; }); }}>
      {watchesTurn && <TurnWatch onTurn={setFacing} />}
      <GestureDetector gesture={scrollGesture}>
      <ScrollView ref={scroller} scrollEnabled={!pinching && !actions?.holding && (!!keyboard || scrolls)} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always" scrollEventThrottle={32}
        onScroll={event => { scrolled.current = event.nativeEvent.contentOffset.y; scrollY.current = scrolled.current; }}
        onScrollBeginDrag={() => { moved.current = Date.now(); touches.cancel(); }}
        onScrollEndDrag={() => { setScrollTop(scrolled.current); keep(); }} onMomentumScrollEnd={() => { setScrollTop(scrolled.current); keep(); }}
        style={{ flex: 1 }} contentContainerStyle={{ paddingTop: pageInsets.top, paddingBottom: keyboard ? keyboard + RECITE_BAR + 24 : pageInsets.bottom }}>
        {height > 0 && (
          <ReaderPager key={spread ? 'spread' : 'page'} page={spread ? Math.ceil(page / 2) : page} count={spread ? Math.ceil(PAGES / 2) : PAGES} width={size.width} height={pagerHeight} onPage={spread ? at => turnByHand(at * 2 - 1) : turnByHand} onMove={onMove} render={render} ready={at => (spread ? spreadOf(at * 2 - 1) : [at]).every(one => drawn.has(one))} onPull={keyboard || scrolls ? undefined : openIndex} onLift={keyboard || reciting || scrolls ? undefined : lift} zoom={zoom} onZoom={zoomTo} scrollTop={scrollTop}
            scroll={scrollGesture} onPinch={onPinch} hold={!!actions?.holding} />
        )}
      </ScrollView>
      </GestureDetector>
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
          <TopBar pinned away={!tools} back={own ? undefined : back} end={<View ref={gear} collapsable={false}><IconButton name="الإعدادات" Icon={Settings} label="إعدادات المصحف" tone="ink" onPress={() => { wakeBars(); gestureDone('settings'); setSheet('settings'); }} /></View>} below={fasilaAway && (
            <GlassPill small onPress={() => jump({ page: fasilaAway.page, key: fasilaAway.key, mark: false })} label={`عد إلى فاصلتك، ${plainSurah(fasilaAway.key)}`}
              icon={<FasilaIcon size={16} color={palette.accent} filled />} text={`عُد إلى فاصلتك · ${plainSurah(fasilaAway.key)}`} style={{ position: 'relative' }} />
          )}>
            <IconButton name="الفهرس" Icon={List} label="فهرس السور والبحث" tone="ink" onPress={() => { wakeBars(); setSheet('index'); }} />
            <IconButton name="الفاصلة" Icon={FasilaIcon} label={fasilaHere ? 'أزل الفاصلة من هذه الصفحة' : 'ضع الفاصلة في هذه الصفحة: هنا توقفت'} on={fasilaHere} tone="ink"
              render={shown => <FasilaIcon size={shown.size} color={palette.accent} filled={fasilaHere} />}
              onPress={() => { wakeBars(); placeFasila(fasilaHere ? null : { key: firstAyahOfPage(page), page }); }} />
            <IconButton name={reciting ? 'أنهِ' : 'سمّع'} Icon={EyeOff} label={reciting ? 'إنهاء التسميع' : 'تسميع: أخفِ الآيات وأظهرها واحدة واحدة'} tone="ink" on={reciting} onPress={() => { wakeBars(); if (reciting) stopRecite(); else setReciteSheet('page'); }} />
          </TopBar>
      </View>
      <ReciteSheet memorize={memorize} memorizeHere={memorizeHere} onMemorize={placeMemorize} onUndoMemorize={undoMemorize} onGoMemorize={goMemorize} open={!!reciteSheet} first={reciteSheet ?? 'page'} page={page} here={firstAyahOfPage(page)} picked={mark?.page === page ? mark.key : null}
        last={last?.position?.start ?? null} forgotten={forgotten} writing={writing} onWriting={on => { if (on !== writing) toggleWriting(); }}
        onStart={startFrom} onClose={() => setReciteSheet(null)} palette={palette} />
      {actions && (
        <FloatingMenu at={actionsAt} span={actions?.lines?.height ?? 0} label={`الآية ${num(actionAyah)} من السورة ${num(actionSurah)}`} onClose={() => setActions(null)} top={pageInsets.top} palette={palette}
          groups={ayahMenuGroups(facts, {
            listen: () => { const key = actions.key; setActions(null); setStartedHere(true); listen(key); },
            page: () => { const key = actions.key; setActions(null); openAyahPage(key); },
            recite: reciting ? undefined : () => startRecite(actions.key),
            forgot: lit
              ? { on: ayahForgot || litForgot, label: 'نسيت: الآية أو ما أضاءته', expanded: actions.bubble?.kind === 'forgot', onPressAt: openBubble('forgot') }
              : { on: ayahForgot, onPress: () => chose('forgot', toggleForgot([actions.key])) },
            save: lit
              ? { on: saved.has(actions.key) || litSaved, label: 'احفظ: الآية أو ما أضاءته', expanded: actions.bubble?.kind === 'save', onPressAt: openBubble('save') }
              : { on: saved.has(actions.key), onPress: () => chose('save', toggleSaved(actions.key)) },
            note: { on: !!notes[actions.key], onPress: () => { setNoting(actions.key); setActions(null); } },
            tafsir: part('tafsir'),
            irab: lit ? part('irab') : undefined,
            meaning: lit ? part('meaning') : undefined,
            balagha: part('balagha'),
            readings: part('readings'),
            trees: part('trees'),
            compare: part('compare'),
            places: lit && isPhrase(lit)
              ? { label: `مواضع «${litText}» في القرآن`, onPress: () => { setActions(null); setPhrase(litText); setSheet('index'); } }
              : actions.lemmas.length > 0 ? { label: `مواضع «${words.lemmas[actions.lemmas[0]][0]}» في القرآن`, onPress: part('places') } : undefined,
            topics: topics ? () => { setActions(null); setTopic({ surah: actionSurah, section: Math.max(0, sectionAt(actionSurah, actionAyah)), ayah: actionAyah }); } : undefined,
            copy: () => copyAyah(actions.key),
            share: () => { const key = actions.key; setActions(null); shareAyah(key, palette, notes[key]?.text); },
          }, palette)} />
      )}
      {actions?.bubble && lit && !actions.dragging && (
        <PartChoice bubble={actions.bubble} part={litText} {...(actions.bubble.kind === 'save'
          ? { ayahOn: saved.has(actions.key), partOn: litSaved, onAyah: () => chose('save', toggleSaved(actions.key)), onPart: () => chose('save', saveLit()) }
          : { ayahOn: ayahForgot, partOn: litForgot, onAyah: () => chose('forgot', toggleForgot([actions.key])), onPart: () => chose('forgot', toggleForgot(litKeys)) })}
          onClose={() => setActions(was => was && { ...was, bubble: undefined })} top={pageInsets.top} palette={palette} />
      )}
      <AyahSheet open={ayahSheet} onClose={() => setAyahSheet(null)} palette={palette} />
      <BulbPop pop={pop} palette={palette} />
      <TopicSheet open={topic} onClose={() => setTopic(null)} onJump={jumpToAyah} palette={palette} />
      <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
      {position && (
        <FloatingBar id="recite" label="أدوات التسميع" Icon={EyeOff} screen={size} clear={barClear} palette={palette}
          start={{ x: size.width / 2, y: size.height - barClear.bottom - RECITE_BAR / 2 }}>
          {fold => (
            <RecitePill recite={recite} voice={reviewing ? undefined : voice} writing={writing} onWriting={toggleWriting} onClose={stopRecite} onRestart={reviewing ? undefined : restartPage} palette={palette} onFold={fold}
              more={reviewing ? !!reviewNext : page < PAGES} after={reviewing ? { Icon: ArrowLeft, label: 'الآية المنسية التالية', name: 'آية منسية' } : undefined}
              lead={reviewing ? (
                <View accessible accessibilityLabel={`مراجعة ${num(reviewAt)} من ${num(reviewTotal)}`} style={{ alignItems: 'center', paddingHorizontal: 4, flexShrink: 0 }}>
                  <Text style={{ color: palette.muted, fontSize: 11 }}>مراجعة</Text>
                  <Text style={{ color: palette.muted, fontSize: countSize(reviewAt, reviewTotal) }}>{num(reviewAt)} من {num(reviewTotal)}</Text>
                </View>
              ) : null} />
          )}
        </FloatingBar>
      )}
      {listening && focused && (
        <ListenFloat screen={size} clear={barClear} lift={reciting ? RECITE_BAR + 8 : 0} palette={palette}
          onRepeat={() => { setStartedHere(true); setListenFrom(listening.key); setListenOpen(true); }} />
      )}
      {listening && listenPage && listenPage !== page && (
        <GlassPill small onPress={() => { setFollowing(true); setMemorizing(false); setPage(listenPage); setActions(null); }} label={`عُد إلى الآية التي تُتلى، ${plainSurah(listening.key)}`}
          text={`عُد إلى الآية · ${plainSurah(listening.key)}`} style={{ top: barClear.top + (fasilaAway && tools ? FASILA_PILL : 0) }} />
      )}
      {undo && (
        <GlassPill onPress={putFasilaBack} label={`أعد الفاصلة إلى ${plainSurah(undo.from.key)}`}
          icon={<FasilaIcon size={18} color={palette.accent} />} text={`أعِد الفاصلة إلى ${plainSurah(undo.from.key)}`}
          style={{ bottom: barClear.bottom + (reciting ? RECITE_BAR + 8 : 0) + (listening ? LISTEN_BAR + 8 : 0) }} />
      )}
      <ListenSheet open={listenOpen} start={listenFrom} onClose={() => setListenOpen(false)} palette={palette} />
      {boxes.field}
      <MoveHint hint={hint} hidden={barsBusy || (!hint.now?.played && (!own || !!undo || !!listening))} />
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title="إعدادات المصحف" palette={palette}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}><MushafSettings palette={palette} /></ScrollView>
      </Sheet>
      <IndexSheet open={sheet === 'index'} query={phrase} onClose={() => { setSheet(null); setPhrase(null); }} onJump={jump} palette={palette} page={page} recite={reciting} />
    </View>
  );
}
