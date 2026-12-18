'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { BookOpen, ArrowDownWideNarrow, ArrowLeftRight, Bookmark, BookmarkCheck, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleHelp, Clapperboard, GalleryHorizontal, Pause, Play, RotateCcw, Send, UnfoldHorizontal, X } from 'lucide-react';
import Button from '@/components/common/Button';
import Sheet from '@/components/common/Sheet';
import Segmented from '@/components/common/Segmented';
import Toggle from '@/components/common/Toggle';
import TreeIcon from '@/components/common/TreeIcon';
import { NavActions } from '@/components/common/NavBar';
import { SettingsHelp } from '@/components/common/SettingsHelp';
import { useRouter } from 'next/navigation';
import { useNavigatingRouter } from '@/components/common/NavigationLoader';
import { ShareImageButton } from '@/components/share/ShareImage';
import { useLanguage } from '@/components/language/LanguageContext';
import PageSpread, { MatchLegend, type SpreadAyah, type SpreadPage } from '@/components/quran/PageSpread';
import { readBookmarks, serverBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { isMemorizedScope, memorizedScope, readMemorized, serverMemorized, subscribeMemorized } from '@shared/memorized';
import { pageInScope, scopeParam, SCOPE_MAX, type CompareScope, type SurahSpans } from '@shared/quran/compareScope';
import { isRangeUnit, ScopeFields, scopeRange, type ScopeDraft } from '@/components/quran/ScopeFilter';
import { compareAnchor, compareBookmarkId, savedAs, savedSurahPairs } from '@shared/compareBookmarks';
import { num } from '@shared/quran/arabicNumber';
import { branchesHref } from '@shared/quran/branches';
import { curatedComparisons, curatedFor, surahPairHref } from '@shared/quran/curatedComparisons';
import type { SurahPair } from '@/lib/quran/mutashabih/pairs';
import { normalizeWord } from '@shared/quran/normalize';
import { matchesSurah } from '@shared/quran/surahSearch';
import { DoubleTapSave } from '../branches/Filters';
import { TreeProgress, usePreload } from '../branches/TreeSteps';
import PairSwipe from './PairSwipe';
import { surahOrder, type Visit } from '@shared/quran/compareCards';
import ReviewButtons, { CardReview } from './ReviewButtons';
import type { CardSide, PairCard, ReviewState } from '../../../lib/quran/compare/pairCards';
import { canRecord, CardVideo, PageVideo } from './CompareVideo';
import CompareTree from './CompareTree';
import { useNeighbours } from './useNeighbours';
import { useCardAround } from '../branches/Surroundings';
import type { BranchView } from '@shared/quran/branchView';
import { ayahStarts, isRefrain, READ_SPEEDS, setReadSpeed, useReadAlong, type ReadStep } from './readAlong';
import { runsLabel, sideTitle, writtenLinks } from '@shared/quran/compareCardLook';
import { compareMatrixOnly } from '@shared/quran/compareViews';
import type { VideoNames } from '@shared/video/compareVideo';
import { surahName } from '@shared/quran/surahNames';
import Frame from '@/components/common/Card';
import Chip from '@/components/common/Chip';
import { SearchField } from '@/components/common/Field';
import Empty from '@/components/common/Empty';
import SourceLine, { sourcesOf } from '@/components/common/SourceLine';
import { pairNote, TANASUB_KIND, tanasubLink, tanasubSource } from '@shared/quran/tanasubCards';
import type { Link as OrderLink } from '@shared/quran/surahOrder';
import { QuranWord } from '@/components/quran/text/AyahFlow';

export type SurahName = { ar: string; en?: string };
type Names = Record<number, SurahName>;

const SORT_KEY = 'compare-pairs-sort';
const readSort = () => { try { return localStorage.getItem(SORT_KEY) === 'count'; } catch { return false; } };
const writeSort = (count: boolean) => { try { localStorage.setItem(SORT_KEY, count ? 'count' : 'mushaf'); } catch {} };

function useNames(names: Names, ar: boolean) {
  const plain = (n: number) => (ar ? surahName(n) : names[n]?.en ?? String(n));
  const surah = (n: number) => `سورة ${surahName(n)}`;
  const title = (a: number, b: number) => a === b ? (ar ? `${surah(a)} مع نفسها` : `${plain(a)} with itself`) : ar ? `${surah(a)} و${surah(b)}` : `${plain(a)} and ${plain(b)}`;
  return { plain, title };
}

/** The surah pairs: hand-picked stories first, then every pair the engine links, in mushaf order or by how many ayat they share. */
/** In review, a check marks a surah pair whose verdicts the owner all checked; a question mark, one with a question for the owner. */
function StateMark({ state, ar }: { state?: ReviewState; ar: boolean }) {
  if (state === 'checked') return <Check size={16} role="img" aria-label={ar ? 'راجعتها' : 'Reviewed'} className="shrink-0 text-[var(--home-green)]" />;
  if (state === 'dropped') return <span title={ar ? 'حُذفت' : 'Dropped'} className="shrink-0"><X size={16} role="img" aria-label={ar ? 'حُذفت' : 'Dropped'} className="text-[var(--home-accent)]" /></span>;
  if (state === 'ask') return <CircleHelp size={16} role="img" aria-label={ar ? 'فيها سؤال لك' : 'Has a question for you'} className="shrink-0 text-[var(--home-accent)]" />;
  return null;
}

const useBookmarks = () => useSyncExternalStore(subscribeBookmarks, readBookmarks, serverBookmarks);

function SavedOnly({ checked, onChange, saved }: { checked: boolean; onChange: (checked: boolean) => void; saved: number }) {
  const ar = useLanguage().language === 'ar';
  const id = useId();
  const label = ar ? 'المحفوظة فقط' : 'Saved only';
  const hint = !checked && saved === 0 ? (ar ? 'احفظ بطاقة بزر الحفظ تحتها أولًا' : 'Save a card with the bookmark under it first') : label;
  return <span title={hint} className="inline-flex items-center gap-2 px-1 text-sm"><Toggle id={id} checked={checked} label={label} disabled={!checked && saved === 0} onIcon={<Bookmark className="size-3" aria-hidden />} onChange={onChange} /><label htmlFor={id}>{label}</label></span>;
}

const draftOf = (scope?: CompareScope): ScopeDraft => {
  if (!scope) return { unit: 'juz', values: ['1', '30'] };
  if ('list' in scope) return { unit: scope.unit, values: ['1', '30'], [scope.unit === 'surahs' ? 'surahs' : 'juz']: scope.list.join(',') };
  return { unit: scope.unit, values: [String(scope.from), String(scope.to)] };
};

function scopeOf(draft: ScopeDraft): CompareScope | undefined {
  if (isRangeUnit(draft.unit)) {
    const range = scopeRange(draft.unit, draft.values);
    const unit = draft.unit as 'juz' | 'surah' | 'page';
    return range && (range.from !== 1 || range.to !== SCOPE_MAX[unit]) ? { unit, ...range } : undefined;
  }
  const unit = draft.unit as 'surahs' | 'juzs';
  const list = ((unit === 'surahs' ? draft.surahs : draft.juz) ?? '').split(',').filter(Boolean).map(Number);
  return list.length ? { unit, list } : undefined;
}

/** The phrase trees' filter fields, narrowing the surah pairs in the list. */
function CompareFilter({ a, b, review, todo, scope, names, savedOnly, onSavedOnly, children }: { a: number; b: number; review: boolean; todo: boolean; scope?: CompareScope; names: Names; savedOnly: boolean; onSavedOnly?: (checked: boolean) => void; children: React.ReactNode }) {
  const ar = useLanguage().language === 'ar';
  const router = useRouter();
  const [draft, setDraft] = useState(() => draftOf(scope));
  useEffect(() => setDraft(draftOf(scope)), [scope]);
  const invalid = isRangeUnit(draft.unit) && !scopeRange(draft.unit, draft.values);
  const allSurahs = Object.entries(names).map(([number, name]) => ({ number: Number(number), name: surahName(Number(number)), nameEn: name.en }));
  const clear = () => { onSavedOnly?.(false); setDraft(draftOf()); router.push(pairHref(a, b, review)); };
  const apply = ar ? 'تطبيق' : 'Apply';
  const reset = ar ? 'إعادة ضبط' : 'Reset';
  return <form aria-label={ar ? 'تصفية' : 'Filter'} className="flex flex-col gap-2" onSubmit={event => { event.preventDefault(); if (!invalid) router.push(pairHref(a, b, review, todo, scopeOf(draft))); }}>
    <ScopeFields draft={draft} onChange={setDraft} range={scope?.unit === 'juz' ? scope : null} allSurahs={allSurahs} />
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">{children}</div>
    <div className="flex gap-2">
      <Button type="submit" variant="primary" className="h-11 flex-1 text-base" disabled={invalid}><Check size={16} aria-hidden />{apply}</Button>
      {(scope || todo || savedOnly) && <Button variant="neutral" className="h-11 text-base" onClick={clear}><RotateCcw size={16} aria-hidden />{reset}</Button>}
    </div>
  </form>;
}

/** The compare page's help, the app's (mobile/src/components/HelpSheet.tsx), with its colour legend. */
const COMPARE_HELP = <>
  <p>كل صفحة تجمع سورتين، وكل بطاقة تضع آية من كل سورة جنبًا إلى جنب. اختيرت البطاقات لأن الآيتين في المشهد نفسه أو تشتركان في عبارة نادرة، لا لعدد الكلمات المشتركة. اضغط كلمة ملوّنة لتضيء نظيرتها في الآية الأخرى. النص برواية حفص.</p>
  <MatchLegend ar extra={<li className="flex items-center gap-3 [:root[data-marks=none]_&]:hidden"><QuranWord className="min-w-16 text-center text-[color-mix(in_srgb,var(--mark-root)_45%,var(--home-muted))]">بَيَانٌ</QuranWord><span>من جذر مشترك بلفظ مختلف، وقد يختلف المعنى</span></li>} />
</>;

/** A chevron beside the pair title: previous on the reading side's start, next on its end. Greyed out at either end of the list. */
function StepLink({ step, forward, ar, className = '' }: { step?: { href: string; label: string }; forward: boolean; ar: boolean; className?: string }) {
  const label = `${forward ? (ar ? 'التالي' : 'Next') : (ar ? 'السابق' : 'Previous')}${step ? `: ${step.label}` : ''}`;
  const Icon = forward ? ChevronRight : ChevronLeft;
  const icon = <Icon size={20} aria-hidden className="rtl:rotate-180" />;
  const box = `flex size-9 shrink-0 items-center justify-center rounded-full ${className}`;
  return step
    ? <Link href={step.href} aria-label={label} title={label} className={`${box} text-[var(--home-accent)] hover:bg-[var(--home-paper-deep)] focus-visible:outline-2 focus-visible:outline-[var(--home-accent)]`}>{icon}</Link>
    : <span role="link" aria-disabled="true" aria-label={label} title={label} className={`${box} text-[var(--home-muted)] opacity-40`}>{icon}</span>;
}

function TodoOnly({ a, b, todo, juz }: { a: number; b: number; todo: boolean; juz?: CompareScope }) {
  const ar = useLanguage().language === 'ar';
  const router = useRouter();
  const id = useId();
  const label = ar ? 'غير المراجَعة فقط' : 'Unreviewed only';
  return <span title={label} className="inline-flex items-center gap-2 px-1 text-sm"><Toggle id={id} checked={todo} label={label} onIcon={<CircleHelp className="size-3" aria-hidden />} onChange={checked => router.push(pairHref(a, b, true, checked, juz))} /><label htmlFor={id}>{label}</label></span>;
}

/** «ما أحفظه»: one tap narrows the list to the juz or surahs said in settings, and off again to the whole Quran. */
function MemorizedOnly({ a, b, review, todo, juz }: { a: number; b: number; review: boolean; todo: boolean; juz?: CompareScope }) {
  const ar = useLanguage().language === 'ar';
  const router = useRouter();
  const id = useId();
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized, serverMemorized);
  const mine = memorizedScope(memorized);
  // The whole Quran memorized leaves nothing to narrow.
  if (memorized && 'all' in memorized) return null;
  const label = ar ? 'ما أحفظه' : 'What I memorized';
  const hint = mine ? label : (ar ? 'اختر ما تحفظه من الإعدادات أولًا' : 'Choose what you memorized in settings first');
  return <span title={hint} className="inline-flex items-center gap-2 px-1 text-sm"><Toggle id={id} checked={isMemorizedScope(juz, memorized)} label={label} disabled={!mine} onIcon={<BookOpen className="size-3" aria-hidden />} onChange={checked => router.push(pairHref(a, b, review, todo, checked ? mine : undefined))} /><label htmlFor={id}>{label}</label></span>;
}

/** A neighbouring page's cards, fetched once it is a swipe away. */
function usePairCards(pair: { a: number; b: number } | undefined, review: boolean) {
  const key = pair && `a=${pair.a}&b=${pair.b}${review ? '&review=1' : ''}`;
  const [loaded, setLoaded] = useState<{ key: string; cards: PairCard[] }>();
  useEffect(() => {
    if (!key || typeof fetch === 'undefined') return;
    let live = true;
    fetch(`/api/quran/compare-cards?${key}`).then(response => (response.ok ? response.json() : undefined)).then(cards => { if (live && cards) setLoaded({ key, cards }); }).catch(() => {});
    return () => { live = false; };
  }, [key]);
  return loaded && loaded.key === key ? loaded.cards : undefined;
}

const unreviewed = (states: Record<string, ReviewState>, pair: { a: number; b: number }) => {
  const state = states[`${pair.a}:${pair.b}`];
  return state !== 'checked' && state !== 'dropped';
};

function PairList({ pairs: listed, names, a, b, lead = a, autoFocus = false, onPick, review = false, states = {}, savedOnly = false, onSavedOnly, todo = false, juz }: { pairs: SurahPair[]; names: Names; a: number; b: number; lead?: number; autoFocus?: boolean; onPick?: () => void; review?: boolean; states?: Record<string, ReviewState>; savedOnly?: boolean; onSavedOnly?: (checked: boolean) => void; todo?: boolean; juz?: CompareScope }) {
  const ar = useLanguage().language === 'ar';
  const saved = savedSurahPairs(useBookmarks());
  const pairs = (savedOnly ? listed.filter(pair => saved.has(`${pair.a}:${pair.b}`)) : listed).filter(pair => !todo || unreviewed(states, pair));
  const { plain } = useNames(names, ar);
  const [byCount, setByCount] = useState(false);
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => setByCount(readSort()), []);
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>('[data-all] [aria-current="page"]');
    if (box && row && !query) box.scrollTop = row.offsetTop - box.offsetTop - box.clientHeight / 3;
  }, [a, b, byCount, query]);
  const count = new Map(pairs.map(pair => [`${pair.a}:${pair.b}`, pair.count]));
  const terms = query.trim().split(/\s+/).filter(Boolean);
  const story = (pair: { a: number; b: number }) => curatedFor(pair.a, pair.b);
  const matches = (pair: { a: number; b: number }) => terms.every(term =>
    [pair.a, pair.b].some(n => matchesSurah({ number: n, name: names[n]?.ar ?? '', nameTransliterated: names[n]?.en }, term))
    || normalizeWord(`${story(pair)?.name.ar ?? ''} ${story(pair)?.name.en ?? ''}`.toLowerCase()).includes(normalizeWord(term.toLowerCase())));
  const inList = new Set(listed.map(pair => `${pair.a}:${pair.b}`));
  const stories = savedOnly ? [] : curatedComparisons.filter(pair => matches(pair) && inList.has(`${pair.a}:${pair.b}`) && (!todo || unreviewed(states, pair)));
  const all = (byCount ? [...pairs].sort((p, q) => q.count - p.count || p.a - q.a || p.b - q.b) : pairs).filter(matches);
  const itself = ar ? 'مع نفسها' : 'with itself';
  const sides = (pair: { a: number; b: number }) => (pair.a === pair.b ? `${plain(pair.a)} ${itself}` : `${plain(pair.a)} · ${plain(pair.b)}`);
  // In mushaf order without a search, pairs sit under each of their two surahs, collapsed except the current surah's.
  const grouped = !byCount && !terms.length;
  const [open, setOpen] = useState(() => new Set([lead]));
  useEffect(() => setOpen(current => (current.has(lead) ? current : new Set([...current, lead]))), [lead]);
  const groups = new Map<number, SurahPair[]>();
  if (grouped) for (const pair of pairs) for (const n of new Set([pair.a, pair.b])) groups.set(n, [...(groups.get(n) ?? []), pair]);
  const surahs = [...groups.keys()].sort((x, y) => x - y);
  const other = (pair: SurahPair, n: number) => (pair.a === n ? pair.b : pair.a);
  // Under a surah's heading, a row opens the page with that surah first; it is current only under the surah being browsed.
  const row = (pair: { a: number; b: number }, label: React.ReactNode, from = grouped ? lead : pair.a) => (
    <li key={`${pair.a}:${pair.b}`}>
      <Link href={pairHref(from, from === pair.a ? pair.b : pair.a, review, todo, juz)} scroll onClick={onPick} aria-current={pair.a === a && pair.b === b && (!grouped || from === lead) ? 'page' : undefined}
        className="flex items-center gap-3 rounded-md border-s-2 border-transparent px-3 py-2 hover:bg-[var(--home-paper-deep)] focus-visible:outline-2 focus-visible:outline-[var(--home-accent)] aria-[current=page]:border-[var(--home-accent)] aria-[current=page]:bg-[var(--home-paper-deep)]">
        <span className="min-w-0 flex-1">{label}</span>
        {review && <StateMark state={states[`${pair.a}:${pair.b}`]} ar={ar} />}
        <span className="text-sm tabular-nums text-[var(--home-accent)]">{ar ? num(count.get(`${pair.a}:${pair.b}`) ?? 0) : count.get(`${pair.a}:${pair.b}`) ?? 0}</span>
      </Link>
    </li>
  );
  const heading = 'px-3 pb-1 pt-3 text-sm text-[var(--home-muted)]';
  const search = ar ? 'ابحث عن سورة: الطور، ٥٢…' : 'Search a surah: At-Tur, 52…';
  return (
    <div className="flex min-h-0 flex-col gap-2">
      <SearchField autoFocus={autoFocus} label={ar ? 'ابحث عن سورة' : 'Search a surah'} placeholder={search} value={query} onChangeText={setQuery} />
      <CompareFilter a={lead} b={lead === a ? b : a} review={review} todo={todo} scope={juz} names={names} savedOnly={savedOnly} onSavedOnly={onSavedOnly}>
        {onSavedOnly && <SavedOnly checked={savedOnly} onChange={onSavedOnly} saved={saved.size} />}
        <MemorizedOnly a={lead} b={lead === a ? b : a} review={review} todo={todo} juz={juz} />
        {review && <TodoOnly a={lead} b={lead === a ? b : a} todo={todo} juz={juz} />}
      </CompareFilter>
      <Segmented label={ar ? 'ترتيب القائمة' : 'Sort the list'} className="w-full [&>*]:flex-1" options={[
        { key: 'mushaf', label: ar ? 'ترتيب المصحف' : 'Mushaf order', icon: <BookOpen size={16} aria-hidden />, current: !byCount, onClick: () => { setByCount(false); writeSort(false); } },
        { key: 'count', label: ar ? 'الأكثر تشابهًا' : 'Most similar', icon: <ArrowDownWideNarrow size={16} aria-hidden />, current: byCount, onClick: () => { setByCount(true); writeSort(true); } },
      ]} />
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto">
        {stories.length > 0 && <>
          <h3 className={heading}>{ar ? 'مختارة' : 'Selected stories'}</h3>
          <ul>{stories.map(pair => row(pair, <><span className="block">{ar ? pair.name.voweled : pair.name.en}</span><span className="block text-xs text-[var(--home-muted)]">{sides(pair)}</span></>))}</ul>
        </>}
        <h3 className={heading}>{ar ? 'كل السور المتشابهة' : 'All similar surahs'}</h3>
        {(todo || juz) && !savedOnly && pairs.length === 0 ? <Empty text={todo ? (ar ? 'راجعت كل الصفحات هنا.' : 'Every page here is reviewed.') : ar ? 'لا صفحات بهذه التصفية.' : 'No pages match this filter.'} /> : grouped ? <ul data-all>{surahs.map(n => (
          <li key={n}>
            <details open={open.has(n)} onToggle={event => {
              const shown = (event.currentTarget as HTMLDetailsElement).open;
              setOpen(current => (shown === current.has(n) ? current : new Set(shown ? [...current, n] : [...current].filter(x => x !== n))));
            }}>
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-3 py-2 hover:bg-[var(--home-paper-deep)] focus-visible:outline-2 focus-visible:outline-[var(--home-accent)] [&::-webkit-details-marker]:hidden">
                <ChevronDown size={16} aria-hidden className={`shrink-0 text-[var(--home-muted)] transition-transform ${open.has(n) ? '' : 'ltr:-rotate-90 rtl:rotate-90'}`} />
                <span className={`min-w-0 flex-1 ${n === a || n === b ? 'text-[var(--home-accent)]' : ''}`}>{plain(n)}</span>
                {review && <StateMark state={groups.get(n)!.some(pair => states[`${pair.a}:${pair.b}`] === 'ask') ? 'ask'
                  : groups.get(n)!.every(pair => states[`${pair.a}:${pair.b}`] === 'dropped') ? 'dropped'
                  : groups.get(n)!.every(pair => ['checked', 'dropped'].includes(states[`${pair.a}:${pair.b}`])) ? 'checked' : undefined} ar={ar} />}
                <span className="text-xs tabular-nums text-[var(--home-muted)]">{ar ? num(groups.get(n)!.length) : groups.get(n)!.length}</span>
              </summary>
              <ul className="ms-5 border-s border-[var(--home-rule)]">{groups.get(n)!.map(pair => row(pair, pair.a === pair.b ? itself : plain(other(pair, n)), n))}</ul>
            </details>
          </li>
        ))}</ul>
          : all.length ? <ul data-all>{all.map(pair => row(pair, sides(pair)))}</ul>
          : <Empty text={ar ? 'لا سورة بهذا البحث.' : 'No surah matches this search.'} />}
      </div>
    </div>
  );
}

/**
 * Review mode (verdicts on the cards) stays on while moving between pairs. `a` is the surah being browsed:
 * a page opened from under the larger surah keeps it first (?a=3&b=2), so swiping walks that surah's list.
 */
const pairHref = (a: number, b: number, review: boolean, todo = false, scope?: CompareScope) => `${a < b ? surahPairHref(a, b) : `/quran/compare?a=${a}&b=${b}`}${review ? '&review=1' : ''}${review && todo ? '&todo=1' : ''}${scopeParam(scope)}`;

const ICON = 'flex size-8 items-center justify-center rounded-full text-[var(--home-muted)] hover:text-[var(--home-accent)] focus-visible:outline-2 focus-visible:outline-[var(--home-accent)]';

/** `reading` is the read-along's word when it is on this side; `written`, the links the card's sides write differently (writtenLinks). */
const lightMarks = (lit: string | null, reading?: ReadStep, written?: Set<string>) => (ayah: SpreadAyah): SpreadAyah => ({
  ...ayah,
  marks: Object.fromEntries(Object.entries(ayah.marks ?? {}).map(([index, mark]) => [index, {
    ...mark, lit: !!lit && mark.link === lit, ...(mark.kind === 'exact' && mark.link && written?.has(mark.link) ? { kind: 'written' as const } : {}),
  }])),
  ...(reading && reading.ayah === ayah.number ? { reading: reading.word } : {}),
});

function sidePage(side: CardSide, names: Names, ar: boolean, lit: string | null, extra?: React.ReactNode, partners?: Pick<SpreadPage, 'pick' | 'footer'> & { numbers: number[]; ayat: SpreadAyah[][] }, reading?: ReadStep, written?: Set<string>): SpreadPage {
  const name = ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah);
  const read = ar ? `اقرأ ${name} ${num(side.ayah)} في المصحف` : `Read ${name} ${side.ayah} in the mushaf`;
  const show = (n: number) => (ar ? num(n) : n);
  const last = side.ayat[side.ayat.length - 1]?.number ?? side.ayah;
  return {
    title: partners ? `${name} ${partners.numbers.map(show).join(' · ')}`.trim() : side.ayat.length === 0 ? name : side.rows || runsOf(side.ayat.map(ayah => ayah.number)).length > 1 ? `${name} ${runsOf(side.ayat.map(ayah => ayah.number)).map(([from, to]) => `${show(from)}${to > from ? `–${show(to)}` : ''}`).join(' · ')}` : `${name} ${show(side.ayah)}${last > side.ayah ? `–${show(last)}` : ''}`,
    // The buttons at the right edge, the mushaf first, as on the app (owner, 2026-11-15).
    action: <span className="flex">
      <Link href={`/quran/read/ayah/${side.surah}/${side.ayah}`} aria-label={read} title={read} className={ICON}>
        <BookOpen size={16} aria-hidden />
      </Link>
      {extra}
    </span>,
    gaps: true,
    gapsLabel: ar ? 'الآيات' : 'Ayat',
    ...(side.rows ? { empty: emptyNote(name, ar) } : {}),
    // Story cards run in the first surah's order, so this side's surah tells this part before the last card's.
    ...(side.back ? { subtitle: ar ? 'قبلُ في السورة' : 'Earlier in the surah' } : {}),
    rows: partners?.ayat ?? (side.rows ?? [side.ayat.map(ayah => ayah.number)]).map(row => side.ayat.filter(ayah => row.includes(ayah.number)).map(lightMarks(lit, reading, written))),
    ...(partners ? { pick: partners.pick, footer: partners.footer } : {}),
  };
}

/** Ayah numbers in order as unbroken runs, so a story card's title names each stretch it shows. */
const runsOf = (numbers: number[]) => numbers.reduce<[number, number][]>((runs, n) => {
  const last = runs[runs.length - 1];
  if (last && n === last[1] + 1) last[1] = n;
  else runs.push([n, n]);
  return runs;
}, []);

const emptyNote = (name: string, ar: boolean) => (ar ? `لا تذكر سورة ${name} هذا الجزء` : `${name} does not tell this part`);

/** A card whose sides line up in rows (a curated story part) as one pair of sides per row; any other card as itself. */
function rowsOf(sides: CardSide[]): [CardSide, CardSide][] {
  const rows = sides[0].rows;
  if (!rows) return [sides as [CardSide, CardSide]];
  return rows.map((_, row) => sides.map(side => {
    const ayat = side.ayat.filter(ayah => side.rows![row].includes(ayah.number));
    return { ...side, ayah: ayat[0]?.number ?? side.ayah, ayat, rows: undefined };
  }) as [CardSide, CardSide]);
}

/** One similar ayah pair. Tapping a coloured word lights the word it matches on the other side. */
const anchorOf = (card: PairCard) => compareAnchor(card.sides[0], card.sides[1]);

/**
 * One compare card with its buttons. `page` is set where it shows outside its compare page (the home feed): the page's
 * address, for an open button and for the shared link; there the sides' own buttons (read in the mushaf, the tree) move
 * from their heads to the row under the card (owner, 2026-11-20: no button in a card), the tree's once.
 */
export function Card({ card, names, ar, savedIds, review, view: preferred = 'cards', onPageVideo, page, aside }: { card: PairCard; names: Names; ar: boolean; savedIds: string[]; review?: { a: number; b: number }; view?: BranchView; /** The whole page's video, offered in the share dialog beside the card's own. */ onPageVideo?: () => void; page?: string;
  /** The home feed's «⋯» (common/MoreMenu), alone at the row's far end. */ aside?: React.ReactNode }) {
  const [tapped, setLit] = useState<string | null>(null);
  const read = useReadAlong(card);
  const step = read.step;
  // While reading, the word read lights its partner; a tap lights one otherwise.
  const lit = step ? step.link ?? null : tapped;
  const id = compareBookmarkId(card.id);
  const anchor = anchorOf(card);
  const saved = savedIds.length > 0;
  const verdicts = card.pairs?.flatMap(pair => (pair.verdict ? [{ id: pair.id, verdict: pair.verdict }] : [])) ?? (card.verdict ? [{ id: card.id, verdict: card.verdict }] : []);
  const [a, b] = card.sides;
  const bookmark = { id, text: `${a.ayat[0]?.words.slice(0, 6).join(' ') ?? ''} …`, href: `${surahPairHref(a.surah, b.surah)}#${anchor}` };
  const saveLabel = saved ? (ar ? 'إزالة من المحفوظة' : 'Remove from saved') : (ar ? 'حفظ' : 'Save');
  const saveButton = <Button size="icon" variant="muted" aria-pressed={saved} onClick={() => toggleBookmark(bookmark, savedIds)} aria-label={saveLabel} title={saveLabel} className={saved ? 'text-[var(--home-accent)]' : undefined}>
    {saved ? <BookmarkCheck size={18} aria-hidden /> : <Bookmark size={18} aria-hidden />}
  </Button>;
  const pick = (target: EventTarget) => {
    const id = (target as HTMLElement).closest?.('mark[data-link]')?.getAttribute('data-link');
    if (id) setLit(current => (current === id ? null : id));
  };
  const family = ar ? 'افتح في متشابهات القرآن' : 'Open in the phrase trees';
  const studioLabel = ar ? 'استوديو القراءة' : 'Read-along studio';
  const [picked, setSelected] = useState(0);
  const selected = step?.option ?? picked;
  const written = useMemo(() => writtenLinks(card, selected), [card, selected]);
  const option = card.many?.options[selected];
  const shownSides = card.sides.map((side, i) => !option ? side : i === card.many!.side ? { ...side, ayah: option.ayah.number, ayat: [option.ayah] } : { ...side, ayat: [option.shared] });
  const [view, setView] = useState<BranchView>(preferred);
  // Any part of a story card folds to its ayah range, both sides at once.
  const [folded, setFolded] = useState<number[]>([]);
  const parts = shownSides[0].rows;
  const toggleFold = (row: number) => setFolded(current => (current.includes(row) ? current.filter(other => other !== row) : [...current, row]));
  // The rule's label is the ayat alone, as on every rule; the button's name adds the surah for a screen reader.
  const ayatOf = (row: number, side: CardSide) => runsOf(side.rows![row]).map(([from, to]) => `${ar ? num(from) : from}${to > from ? `–${ar ? num(to) : to}` : ''}`).join(' · ');
  const rangeOf = (row: number, side: CardSide) => `${ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah)} ${ayatOf(row, side)}`;
  // Folded, the chevron keeps its corner and the part's range takes the middle of the rule, as every rule's label does.
  const foldButton = (row: number, side: CardSide) => {
    const told = shownSides.find(other => other.rows![row].length)!;
    const range = side.rows![row].length ? rangeOf(row, side) : `${rangeOf(row, told)}: ${emptyNote(ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah), ar)}`;
    const closed = folded.includes(row);
    const label = closed ? (ar ? `افتح ${range}` : `Open ${range}`) : (ar ? `اطوِ ${range}` : `Fold ${range}`);
    return <Button size="sm" variant="muted" aria-expanded={!closed} aria-label={label} title={label} onClick={event => { event.stopPropagation(); toggleFold(row); }} className="font-[family-name:var(--font-amiri)]">
      {closed ? <ChevronDown size={14} aria-hidden /> : <ChevronUp size={14} aria-hidden />}
    </Button>;
  };
  const foldPage = (page: SpreadPage, i: number): SpreadPage => !parts ? page : {
    ...page,
    // Each side carries the button, a silent side too; a folded row is bare on both sides.
    heads: parts.map((_, row) => foldButton(row, shownSides[i])),
    bare: parts.map((_, row) => folded.includes(row)),
    rows: page.rows.map((ayat, row) => (folded.includes(row) ? [] : ayat)),
    ruleLabels: parts.map((_, row) => (folded.includes(row) && shownSides[i].rows![row].length ? ayatOf(row, shownSides[i]) : undefined)),
  };
  // The read-along studio lights words in the matrix, so it shows the matrix while open; a matrix-only card never shows a tree.
  const matrixOnly = compareMatrixOnly(card);
  const tree = view === 'tree' && !read.studio && !matrixOnly;
  // The card's own surrounding-ayat switch, opening on the settings' default.
  const [aroundOn, setAround] = useCardAround(anchorOf(card));
  const aroundLabel = ar ? 'الآيات المحيطة' : 'Surrounding ayat';
  const neighbours = useNeighbours(shownSides, aroundOn && !card.many && !tree);
  const treeNames = Object.fromEntries(shownSides.map(side => [side.surah, ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah)]));
  const viewLabel = view === 'tree' ? (ar ? 'عرض المصفوفة' : 'Show the matrix') : (ar ? 'عرض الشجرة' : 'Show the tree');
  // A refrain card's tree names every place the refrain repeats, as its matrix does.
  const titleOf = (side: CardSide, i: number) => card.many?.side === i && isRefrain(card.many.options)
    ? `${ar ? surahName(side.surah) : names[side.surah]?.en ?? side.surah} ${card.many.options.map(item => (ar ? num(item.ayah.number) : item.ayah.number)).join(' · ')}`
    : sidePage(side, names, ar, null).title;
  const withNeighbours = (page: SpreadPage, i: number): SpreadPage => neighbours && !page.pick
    // The ayah before and after run on with the side's ayat as one text, not rows of their own.
    ? { ...page, rows: [[...(neighbours.before[i] ? [neighbours.before[i]!] : []), ...page.rows.flat(), ...(neighbours.after[i] ? [neighbours.after[i]!] : [])]] }
    : page;
  const partners = (side: CardSide) => {
    const name = ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah);
    const options = card.many!.options;
    if (isRefrain(options)) return {
      numbers: [],
      ayat: [[lightMarks(lit, step?.side === card.many!.side ? step : undefined, written)(options[0].ayah)]],
      footer: <p className="mt-1 text-center text-sm text-[var(--home-muted)]">{name} {options.map((item, i) => <React.Fragment key={item.id}>{i > 0 && ' · '}<Link href={`/quran/read/ayah/${side.surah}/${item.ayah.number}`} className="underline-offset-2 hover:text-[var(--home-accent)] hover:underline">{ar ? num(item.ayah.number) : item.ayah.number}</Link></React.Fragment>)}</p>,
    };
    return {
      numbers: options.map(item => item.ayah.number),
      ayat: options.map((item, i) => [i === selected ? lightMarks(lit, step?.side === card.many!.side ? step : undefined, written)(item.ayah) : { ...item.ayah, marks: undefined }]),
      pick: { selected, labels: options.map(item => `${name} ${ar ? num(item.ayah.number) : item.ayah.number}`), onPick: (row: number) => { if (step) return; if (row !== selected) { setSelected(row); setLit(null); } } },
    };
  };
  // A surah-order book's card: its heading, its quote as written under the ayat, its book on the source line (owner, 2026-11-20).
  const link = card.book ? tanasubLink(card.book) : undefined;
  const sources = link ? sourcesOf([tanasubSource(link)]) : [];
  const quote = link && <p data-book-quote className={`pt-2 text-lg leading-loose text-justify ${tree ? 'px-3' : 'mt-2 border-t border-[var(--home-rule)]'}`}>«{link.text}»</p>;
  return (
    <li id={anchor} data-share-card className={`scroll-mt-20 ${card.verdict?.keep === false && !card.verdict.ask ? 'opacity-60' : ''}`}>
      {link && <p className="px-1.5 pb-1 text-sm text-[var(--home-amber)]">{TANASUB_KIND}</p>}
      <div data-share-image>
      <DoubleTapSave id={id} text={bookmark.text} href={bookmark.href} aliases={savedIds}>
        {/* A tree stands in the branches tree's own frame, as on the branches page; the matrix is one card. */}
        {tree ? <div className="flex flex-col gap-2 text-[var(--home-ink)]">
          {card.many && !isRefrain(card.many.options) && <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={ar ? 'اختر الآية' : 'Pick the ayah'}>
            {card.many.options.map((item, row) => <Chip key={item.id} lit tapThrough on={row === selected} onClick={() => setSelected(row)} label={ar ? num(item.ayah.number) : item.ayah.number} />)}
          </div>}
          {rowsOf(shownSides).map((sides, row) => <div key={row} className={`${row > 0 || parts ? 'border-t border-dotted border-[var(--home-rule)]' : ''} ${parts ? 'min-h-7 pt-4' : row > 0 ? 'pt-2' : ''}`}>
            {parts && <div dir="rtl" className="grid h-0 grid-cols-2">{shownSides.map((side, i) => <div key={i} className="relative">
              <div className="absolute start-0 top-0 z-10 -translate-y-1/2 bg-[var(--home-paper)]">{foldButton(row, side)}</div>
              {side.rows![row].length > 0 && folded.includes(row) && <span aria-hidden className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 bg-[var(--home-paper)] px-2 font-[family-name:var(--font-amiri)] text-xs text-[var(--home-muted)]">{ayatOf(row, side)}</span>}
            </div>)}</div>}
            {!folded.includes(row) && <CompareTree sides={sides} names={treeNames} titles={[titleOf(sides[0], 0), titleOf(sides[1], 1)]} ar={ar} around={card.many || row > 0 ? undefined : anchorOf(card)}
              empty={sides.map(side => emptyNote(ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah), ar))} />}
          </div>)}
        </div> : <div onClick={event => pick(event.target)}>
          <PageSpread compact stackOnMobile ruled={!!shownSides[0].rows} pages={shownSides.map((side, i) => withNeighbours(sidePage(side, names, ar, lit, i === 0 && card.group ? (
            <Link href={branchesHref(card.group)} aria-label={family} title={family} className={ICON}><TreeIcon size={16} aria-hidden /></Link>
          ) : undefined, card.many?.side === i ? partners(side) : undefined, step?.side === i ? step : undefined, written), i)).map(foldPage).map(shown => (page ? { ...shown, action: undefined } : shown))
            // A book card's quote closes the card, under the second side, as in the app.
            .map((shown, i) => (quote && i === 1 ? { ...shown, footer: <>{shown.footer}{quote}</> } : shown))} />
        </div>}
      </DoubleTapSave>
      {/* A tree has no card frame, so the quote follows it. */}
      {tree && quote}
      </div>
      {read.studio ? <ReadStudio read={read} ar={ar} card={card} names={names} /> : <div className="flex flex-wrap justify-start">
        {review && <CardReview a={review.a} b={review.b} card={card} />}
        {/* Shown outside the compare page (the home feed), the button that opens it there leads the row (owner, 2026-11-20). */}
        {page && <Button size="icon" variant="muted" href={`${page}#${anchor}`} aria-label={ar ? 'افتحها في المقارنة' : 'Open in compare'} title={ar ? 'افتحها في المقارنة' : 'Open in compare'}><ArrowLeftRight size={18} aria-hidden /></Button>}
        {page && shownSides.map((side, i) => {
          const name = `${ar ? surahName(side.surah) : names[side.surah]?.en ?? String(side.surah)} ${ar ? num(side.ayah) : side.ayah}`;
          const label = ar ? `اقرأ ${name} في المصحف` : `Read ${name} in the mushaf`;
          return <Button key={i} size="icon" variant="muted" href={`/quran/read/ayah/${side.surah}/${side.ayah}`} aria-label={label} title={label}><BookOpen size={18} aria-hidden /></Button>;
        })}
        {(tree || page) && card.group && <Link href={branchesHref(card.group)} aria-label={family} title={family} className={ICON}><TreeIcon size={18} aria-hidden /></Link>}
        {!matrixOnly && <Button size="icon" variant="muted" onClick={() => setView(view === 'tree' ? 'cards' : 'tree')} aria-label={viewLabel} title={viewLabel}>
          {view === 'tree' ? <GalleryHorizontal size={18} aria-hidden /> : <TreeIcon size={18} aria-hidden />}
        </Button>}
        <Button size="icon" variant="muted" aria-pressed={aroundOn} onClick={() => setAround(!aroundOn)} aria-label={aroundLabel} title={aroundLabel}
          className="aria-pressed:text-[var(--home-accent)]"><UnfoldHorizontal size={18} aria-hidden /></Button>
        <Button size="icon" variant="muted" onClick={read.open} aria-label={studioLabel} title={studioLabel}><Clapperboard size={18} aria-hidden /></Button>
        {/* Save comes after the card's tools, just before share (owner, 2026-11-20). */}
        {saveButton}
        <ShareImageButton size="icon" iconSize={18} href={`${page ?? ''}#${anchor}`} onVideo={canRecord() ? read.open : undefined} onPageVideo={onPageVideo} />
        {aside}
      </div>}
      {/* In the feed the post's own source line names the book (HomeFeed PairPost). */}
      {!page && <SourceLine named={sources} sources={sources} />}
      {verdicts.map(({ id: pair, verdict }) => <div key={pair} dir="ltr" className="mt-1 text-sm">
        {verdict.ask && <p data-ask className="mb-1 rounded-md border border-[var(--home-accent)] bg-[var(--home-paper-deep)] px-2 py-1 font-semibold text-[var(--home-accent)]">? Needs your feedback: {verdict.ask}</p>}
        <p className={verdict.keep ? 'text-[var(--home-green)]' : 'text-[var(--home-accent)]'}>
          {verdict.keep ? '✓ Kept' : '✗ Left out'} · {pair.replace('|', ' ~ ')} · {verdict.why}
          <span className="text-[var(--home-muted)]"> · {verdict.checked ? 'checked by you' : 'drafted by Claude'}</span>
        </p>
      </div>)}
    </li>
  );
}

/** A side as the video names it: the surah and its ayat. */
const sideNamer = (plain: (surah: number) => string, ar: boolean) => (side: CardSide) => {
  const last = side.ayat[side.ayat.length - 1]?.number ?? side.ayah;
  const show = (n: number) => (ar ? num(n) : n);
  return `${plain(side.surah)} ${show(side.ayah)}${last > side.ayah ? `–${show(last)}` : ''}`;
};

/** How the video names a side and a part a surah does not tell, as this page does. */
const videoNames = (plain: (surah: number) => string, ar: boolean): VideoNames => ({
  side: name => (ar ? sideTitle(name, plain) : `${plain(name.surah)} ${name.listed ? name.numbers.join(' · ') : englishRuns(name.numbers)}`.trim()),
  silent: surah => emptyNote(plain(surah), ar),
});
const englishRuns = (numbers: number[]) => runsLabel(numbers).replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

/** In place of save under a card: close, a bar per ayah read (a tap reads from there), speed, play or pause, and reset. */
function ReadStudio({ read, ar, card, names }: { read: ReturnType<typeof useReadAlong>; ar: boolean; card: PairCard; names: Names }) {
  const [video, setVideo] = useState(false);
  const { plain, title } = useNames(names, ar);
  const videoLabel = ar ? 'مشاركة كفيديو' : 'Share as video';
  const starts = ayahStarts(read.plan);
  const playing = read.status === 'playing';
  const active = playing || read.status === 'paused';
  const reached = read.status === 'done' ? starts.length : active ? starts.filter(start => start <= read.at).length : 0;
  const label = playing ? (ar ? 'إيقاف مؤقت' : 'Pause') : read.status === 'paused' ? (ar ? 'متابعة' : 'Resume') : read.status === 'done' ? (ar ? 'إعادة' : 'Replay') : (ar ? 'اقرأ مع التظليل' : 'Read along');
  const close = ar ? 'إغلاق الاستوديو' : 'Close the studio';
  const resetLabel = ar ? 'إعادة ضبط' : 'Reset';
  const next = READ_SPEEDS[(READ_SPEEDS.indexOf(read.speed) + 1) % READ_SPEEDS.length];
  return <div className="flex flex-col gap-1">
    {starts.length > 1 && <div role="group" aria-label={ar ? 'تقدّم القراءة' : 'Reading progress'} className="flex gap-1">
      {starts.map((start, i) => {
        const from = ar ? `من الآية ${num(i + 1)}` : `From ayah ${i + 1}`;
        return <button key={start} type="button" onClick={() => read.play(start)} aria-label={from} title={from} aria-current={(active && i === reached - 1) || undefined} className="group flex h-6 flex-1 items-center">
          <span className={`block h-1 w-full rounded-full transition-colors ${i < reached ? 'bg-[var(--home-green)]' : 'bg-[var(--home-rule)] group-hover:bg-[var(--home-muted)]'}`} />
        </button>;
      })}
    </div>}
    <div className="flex items-center">
      <Button size="sm" variant="muted" className="min-w-9 tabular-nums" onClick={() => setReadSpeed(next)} aria-label={`${ar ? 'السرعة' : 'Speed'} ${read.speed}×`} title={ar ? 'السرعة' : 'Speed'}><span dir="ltr">{read.speed}×</span></Button>
      <Button size="icon" variant="muted" onClick={() => (playing ? read.pause() : read.play())} aria-label={label} title={label} className={active ? 'text-[var(--home-accent)]' : undefined}>
        {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
      </Button>
      <Button size="icon" variant="muted" onClick={read.reset} aria-label={resetLabel} title={resetLabel}><RotateCcw size={18} aria-hidden /></Button>
      {canRecord() && <Button size="icon" variant="muted" onClick={() => { read.reset(); setVideo(true); }} aria-label={videoLabel} title={videoLabel}><Send size={18} aria-hidden /></Button>}
      <span className="flex-1" />
      <Button size="icon" variant="muted" onClick={read.close} aria-label={close} title={close}><X size={18} aria-hidden /></Button>
    </div>
    {video && <CardVideo card={card} plan={read.plan} speed={read.speed} title={title(card.sides[0].surah, card.sides[1].surah)} names={videoNames(plain, ar)} ar={ar} onClose={() => setVideo(false)} />}
  </div>;
}

/** What a surah-order book says joins two neighbouring surahs when it names no ayah pair: a note atop their page, tied to no ayah. */
function PairNote({ link }: { link: OrderLink }) {
  const sources = sourcesOf([tanasubSource(link)]);
  return <section aria-label="بين السورتين" dir="rtl" className="border-s-2 border-[var(--home-rule)] ps-3">
    <p className="text-sm text-[var(--home-amber)]">بين السورتين</p>
    <p className="text-lg leading-loose text-justify">«{link.text}»</p>
    <div className="-ms-3"><SourceLine named={sources} sources={sources} /></div>
  </section>;
}

export default function PairCompare({ a, b, lead = a, cards, pairs: allPairs, names, review = false, states, editable = false, todo = false, scope: juz, spans = { juz: {}, page: {} }, view }: { a: number; b: number; lead?: number; cards: PairCard[]; pairs: SurahPair[]; names: Names; review?: boolean; states?: Record<string, ReviewState>; editable?: boolean; todo?: boolean; scope?: CompareScope; spans?: SurahSpans; /** The default view from settings: tree or matrix. */ view?: BranchView }) {
  const pairs = juz ? allPairs.filter(pair => pageInScope(pair, spans, juz)) : allPairs;
  const ar = useLanguage().language === 'ar';
  const { plain, title } = useNames(names, ar);
  const sheet = useRef<HTMLDialogElement>(null);
  const [pageVideo, setPageVideo] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const openPageVideo = useCallback(() => setPageVideo(true), []);
  useEffect(() => setCanShare(canRecord()), []);
  const pane = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const bookmarks = useBookmarks();
  const shown = savedOnly ? cards.filter(card => savedAs(card.id, bookmarks).length > 0) : cards;
  // A saved link names the card's first ayat when it was saved; verdicts or merging may have moved that ayah inside another card.
  useEffect(() => {
    const [surahA, ayahA, surahB, ayahB] = window.location.hash.match(/^#c-(\d+)-(\d+)-(\d+)-(\d+)$/)?.slice(1).map(Number) ?? [];
    if (!surahA || document.getElementById(window.location.hash.slice(1))) return;
    const holds = (side: CardSide, surah: number, ayah: number) => side.surah === surah && side.ayat.some(item => item.number === ayah);
    const found = cards.find(card => card.pairs?.some(pair => pair.id === `${surahA}:${ayahA}|${surahB}:${ayahB}`) || (holds(card.sides[0], surahA, ayahA) && holds(card.sides[1], surahB, ayahB)))
      ?? cards.find(card => card.many && (card.many.side === 1 ? holds(card.sides[0], surahA, ayahA) : holds(card.sides[1], surahB, ayahB)));
    if (found) document.getElementById(anchorOf(found))?.scrollIntoView?.();
  }, [cards]);
  const label = ar ? 'اختر سورتين' : 'Choose two surahs';
  const story = curatedFor(a, b);
  const note = pairNote(a, b);
  // Steps follow the side pane: the pairs under the surah being browsed, then the next surah's.
  const other = lead === a ? b : a;
  // This page seen from its other surah is skipped, so 2·7 steps on to 7·11, not to 7·2.
  const order = surahOrder(pairs).filter(visit => visit.lead === lead || !(visit.pair.a === a && visit.pair.b === b));
  const index = order.findIndex(visit => visit.lead === lead && visit.other === other);
  const after = index >= 0 ? order[index + 1] : undefined;
  const rest = [...order.slice(index + 1), ...order.slice(0, Math.max(index, 0))];
  const nextTodo = states && rest.find(visit => unreviewed(states, visit.pair));
  const next = todo ? nextTodo : after;
  const before = index > 0 ? order[index - 1] : undefined;
  // Like next, previous wraps around the list to the last unreviewed pair.
  const previousTodo = states && [...rest].reverse().find(visit => unreviewed(states, visit.pair));
  const previous = todo ? previousTodo : before;
  const stepTo = (visit: Visit | undefined) => visit && { href: pairHref(visit.lead, visit.other, review, todo, juz), label: title(visit.lead, visit.other) };
  const nextCards = usePairCards(next?.pair, review);
  const previousCards = usePairCards(previous?.pair, review);
  // While swiping, the neighbouring page itself comes in beside this one: its first cards, as it opens.
  const preview = (list: PairCard[] | undefined) => list && <ol className="flex flex-col gap-4">
    {list.slice(0, 6).map(card => <Card key={card.id} card={card} names={names} ar={ar} savedIds={savedAs(card.id, bookmarks)} view={view} />)}
  </ol>;
  const nextStep = next && { ...stepTo(next)!, preview: preview(nextCards) };
  const previousStep = previous && { ...stepTo(previous)!, preview: preview(previousCards) };
  // Load a batch of neighbours ahead (more forward than back), so swiping through pairs doesn't wait on the server.
  const near = index >= 0 && !todo ? [index + 1, index + 2, index + 3, index - 1, index - 2].flatMap(i => (order[i] ? [stepTo(order[i])!.href] : [])) : [];
  usePreload(nextStep?.href, previousStep?.href, ...near);
  const router = useNavigatingRouter();
  // Arrow keys step like a swipe, as on the branches trees: the next pair sits on the left in Arabic, on the right in English.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || document.querySelector('dialog[open]')) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
      const to = (event.key === 'ArrowLeft') === ar ? nextStep : previousStep;
      if (!to) return;
      event.preventDefault();
      router.push(to.href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nextStep?.href, previousStep?.href, ar]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = () => {
    if (window.matchMedia?.('(min-width: 1024px)').matches) pane.current?.querySelector('input')?.focus();
    else setOpen(true);
  };
  const close = () => sheet.current?.close();
  useEffect(() => {
    const wide = window.matchMedia?.('(min-width: 1024px)');
    const change = () => { if (wide?.matches) sheet.current?.close(); };
    wide?.addEventListener?.('change', change);
    return () => wide?.removeEventListener?.('change', change);
  }, []);
  return (
    <div dir={ar ? 'rtl' : 'ltr'} className="mx-auto w-full max-w-7xl p-4 text-[var(--home-ink)]">
      <NavActions>
        <span className="flex min-w-0 max-w-[calc(100%-6rem)] items-center justify-center max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">
          {/* Phones change pair by swiping, as in the app; the arrows are for PC. */}
          <StepLink step={previousStep} forward={false} ar={ar} className="max-lg:hidden" />
          <Button variant="neutral" onClick={choose} aria-expanded={open} aria-label={`${label}: ${title(lead, other)}`} className="min-w-0 max-w-full">
            <ArrowLeftRight size={16} aria-hidden className="shrink-0" />
            <span className="truncate">{title(lead, other)}</span>
            <span className="shrink-0 text-sm tabular-nums text-[var(--home-accent)]">{ar ? num(cards.length) : cards.length}</span>
            <ChevronDown size={14} aria-hidden className="shrink-0" />
          </Button>
          <StepLink step={nextStep} forward ar={ar} className="max-lg:hidden" />
        </span>
      </NavActions>
      <SettingsHelp label={ar ? 'كيف نقارن؟' : 'How compare works'}>{COMPARE_HELP}</SettingsHelp>
      <h1 className="sr-only">{story ? `${title(lead, other)} - ${ar ? story.name.voweled : story.name.en}` : title(lead, other)}</h1>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-3">
        {/* Where this page sits in the list swiping walks, as on the branches trees. */}
        {index >= 0 && order.length > 1 && <TreeProgress unit="page" steps={{ position: index + 1, total: order.length }} />}
        {pageVideo && <PageVideo cards={shown} title={title(lead, other)} {...(story ? { subtitle: ar ? story.name.ar : story.name.en } : {})} label={sideNamer(plain, ar)} names={videoNames(plain, ar)} ar={ar} onClose={() => setPageVideo(false)} />}
        <PairSwipe key={`${lead}-${other}`} previous={previousStep} next={nextStep} ar={ar}>
          {editable && <ReviewButtons a={a} b={b} cards={cards} nextHref={nextTodo && pairHref(nextTodo.lead, nextTodo.other, true, todo, juz)} />}
          {!savedOnly && note && <PairNote link={note} />}
          {shown.length === 0 ? <Empty text={savedOnly ? (ar ? 'لا بطاقات محفوظة بين السورتين.' : 'No saved cards between these surahs.') : ar ? 'لا آيات متشابهة بين السورتين. اختر سورتين من القائمة.' : 'No similar ayat between these surahs. Choose two surahs from the list.'} />
            : <ol className="flex flex-col gap-4">{shown.map(card => <Card key={card.id} card={card} names={names} ar={ar} savedIds={savedAs(card.id, bookmarks)} review={editable ? { a, b } : undefined} view={view} onPageVideo={canShare ? openPageVideo : undefined} />)}</ol>}
        </PairSwipe>
        {/* At the end of the cards, step on without scrolling back up. */}
        {(previousStep || nextStep) && <nav aria-label={ar ? 'السابق والتالي' : 'Previous and next pair'} className="flex items-center justify-between max-lg:hidden">
          <StepLink step={previousStep} forward={false} ar={ar} />
          <StepLink step={nextStep} forward ar={ar} />
        </nav>}
        </div>
        <Frame as="aside" ref={pane} aria-label={label} className="sticky top-4 hidden max-h-[calc(100dvh-2rem)] flex-col p-3 lg:flex">
          <PairList pairs={pairs} names={names} a={a} b={b} lead={lead} review={review} states={states} savedOnly={savedOnly} onSavedOnly={setSavedOnly} todo={todo} juz={juz} />
        </Frame>
      </div>
      <Sheet ref={sheet} open={open} label={label} onClose={() => setOpen(false)} dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'} className="p-3 lg:hidden">
        <div className="flex max-h-[calc(85dvh-1.5rem)] flex-col gap-2">
          <div className="flex items-center justify-between">
            <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-[var(--home-rule)]" />
            <Button size="round" variant="muted" onClick={close} aria-label={ar ? 'إغلاق' : 'Close'}><X aria-hidden /></Button>
          </div>
          {open && <PairList pairs={pairs} names={names} a={a} b={b} lead={lead} onPick={close} review={review} states={states} savedOnly={savedOnly} onSavedOnly={setSavedOnly} todo={todo} juz={juz} />}
        </div>
      </Sheet>
    </div>
  );
}
