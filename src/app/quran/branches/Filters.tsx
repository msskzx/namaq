'use client';

import React, { useId, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, Bookmark, BookmarkCheck, Send } from 'lucide-react';
import { readBookmarks, serverBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { isCompareBookmark } from '@shared/compareBookmarks';
import Button from '@/components/common/Button';
import useDismissable from '@/components/common/useDismissable';
import type { CompareLink } from '../../../lib/quran/compare/pairCards';
import { useLanguage } from '@/components/language/LanguageContext';
import { branchesHref, type BranchesView } from '@shared/quran/branches';
import { num } from '@shared/quran/arabicNumber';
import Toggle from '@/components/common/Toggle';
import { useNavigatingRouter } from '@/components/common/NavigationLoader';
import type { JuzRange } from '@shared/quran/juz';
import type { RangeDraft } from '@/components/quran/RangeFilter';
import type { ScopeOption } from '@/components/quran/ScopePicker';
import { FilterSheet, isRangeUnit, ScopeFields, scopeRange, type FilterUnit } from '@/components/quran/ScopeFilter';
import GroupFilterControls from './GroupFilters';
import { hasGroupFilters, type GroupFilters } from '@shared/quran/mutashabih/browse';
import { GrowControls, GrowProgress, useGrowth } from './Grow';
import GrowVideo, { canRecord, openVideo } from './GrowVideo';
import { ShareImageButton } from '@/components/share/ShareImage';
import Chip from '@/components/common/Chip';
import Empty from '@/components/common/Empty';

type FilterDraft = { unit: FilterUnit; values: RangeDraft; filters: GroupFilters; saved: boolean };

export function FilterButton({ range, view, allSurahs = [] }: { range: JuzRange | null; view: BranchesView; allSurahs?: ScopeOption[] }) {
  const router = useNavigatingRouter();
  const initial = (): FilterDraft => {
    const filters = view.filters ?? {};
    const unit: FilterUnit = filters.surahFrom || filters.surahTo ? 'surah' : filters.pageFrom || filters.pageTo ? 'page' : filters.surahs ? 'surahs' : filters.juz ? 'juzs' : view.surah ? 'surah' : 'juz';
    const values: RangeDraft = unit === 'surah' ? [filters.surahFrom ?? String(view.surah ?? 1), filters.surahTo ?? String(view.surah ?? 114)]
      : unit === 'page' ? [filters.pageFrom ?? '1', filters.pageTo ?? '604'] : [String(range?.from ?? 1), String(range?.to ?? 30)];
    return { unit, values, filters, saved: !!view.saved?.length };
  };
  const [draft, setDraft] = useState<FilterDraft>(initial);
  const ranged = isRangeUnit(draft.unit);
  const next = scopeRange(draft.unit, draft.values);
  const apply = () => {
    if (ranged && !next) return false;
    const filters = { ...draft.filters };
    for (const key of ['surahs', 'juz', 'surahFrom', 'surahTo', 'pageFrom', 'pageTo'] as const) delete filters[key];
    if (draft.unit === 'surahs') filters.surahs = draft.filters.surahs ?? '';
    else if (draft.unit === 'juzs') filters.juz = draft.filters.juz ?? '';
    else if (draft.unit !== 'juz' && next) {
      filters[draft.unit === 'surah' ? 'surahFrom' : 'pageFrom'] = String(next.from);
      filters[draft.unit === 'surah' ? 'surahTo' : 'pageTo'] = String(next.to);
    }
    const juz = draft.unit === 'juz' && next && (next.from !== 1 || next.to !== 30) ? next : undefined;
    router.replace(branchesHref('', juz, { ...view, surah: undefined, occurrences: undefined, page: undefined, card: undefined, filters,
      saved: draft.saved ? view.saved?.length ? view.saved : readBookmarks().filter(item => !isCompareBookmark(item)).map(item => item.id) : undefined }), { scroll: false });
  };
  return <FilterSheet active={!!(range || view.saved?.length || hasGroupFilters(view.filters ?? {}) || view.filters?.sort)} onOpen={() => setDraft(initial())} onSubmit={apply}
    onReset={() => setDraft({ unit: 'juz', values: ['1', '30'], filters: {}, saved: false })} submitDisabled={ranged && !next}
    top={<SavedOnly checked={draft.saved} onChange={saved => setDraft({ ...draft, saved })} />}>
    <ScopeFields range={range} allSurahs={allSurahs} draft={{ unit: draft.unit, values: draft.values, surahs: draft.filters.surahs, juz: draft.filters.juz }}
      onChange={({ unit, values, surahs, juz }) => setDraft({ ...draft, unit, values, filters: { ...draft.filters, ...(surahs !== undefined ? { surahs } : {}), ...(juz !== undefined ? { juz } : {}) } })} />
    <GroupFilterControls filters={draft.filters} onChange={filters => setDraft({ ...draft, filters })} />
  </FilterSheet>;
}

const useBookmarks = () => useSyncExternalStore(subscribeBookmarks, readBookmarks, serverBookmarks);

export function SavedOnly({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  const ar = useLanguage().language === 'ar';
  const saved = useBookmarks().filter(item => !isCompareBookmark(item));
  const id = useId();
  const label = ar ? 'المحفوظة فقط' : 'Saved only';
  const hint = !checked && saved.length === 0 ? (ar ? 'احفظ شجرة بزر الحفظ تحتها أولًا' : 'Save a tree with the bookmark under it first') : label;
  return <span title={hint} className="inline-flex items-center gap-2 text-sm"><Toggle id={id} size="lg" checked={checked} label={label} disabled={!checked && saved.length === 0} onIcon={<Bookmark className="size-4" aria-hidden />} onChange={onChange} /><label htmlFor={id}>{label}</label></span>;
}

function bookmarkOf(id: string, text: string, href?: string) {
  const url = new URL(href ?? window.location.href, window.location.origin);
  ['q', 's', 'n', 'b'].forEach(key => url.searchParams.delete(key));
  url.searchParams.set('o', id);
  return { id, text, href: `${url.pathname}${url.search}` };
}

const TAP_GAP = 300;
const TAP_SLOP = 24;

/** As on a post: a double tap on the tree or matrix saves it (never unsaves), with a bookmark popping up in the middle. */
export function DoubleTapSave({ id, text, href, aliases = [], children }: { id: string; text: string; href?: string; aliases?: string[]; children: React.ReactNode }) {
  const [pop, setPop] = useState(0);
  const down = useRef<{ x: number; y: number } | null>(null);
  const last = useRef<{ x: number; y: number; at: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent) => { down.current = event.isPrimary ? { x: event.clientX, y: event.clientY } : null; };
  const onPointerUp = (event: React.PointerEvent) => {
    const start = down.current;
    down.current = null;
    if (!id) return;
    // Taps only: not a drag or a swipe, and not on a button, link or field.
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > TAP_SLOP) return;
    if ((event.target as Element).closest('button:not([data-tap-through]), a, input, summary, [role="button"]')) { last.current = null; return; }
    const tap = { x: event.clientX, y: event.clientY, at: Date.now() };
    const previous = last.current;
    if (previous && tap.at - previous.at < TAP_GAP && Math.hypot(tap.x - previous.x, tap.y - previous.y) < TAP_SLOP * 2) {
      last.current = null;
      if (!readBookmarks().some(item => item.id === id || aliases.includes(item.id))) toggleBookmark(href ? { id, text, href } : bookmarkOf(id, text));
      setPop(count => count + 1);
      return;
    }
    last.current = tap;
  };
  return <div data-double-tap className="relative" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
    {children}
    {pop > 0 && <span key={pop} aria-hidden data-saved-pop className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center text-[var(--home-accent)] motion-safe:animate-[saved-pop_700ms_ease-out_forwards] opacity-0">
      <BookmarkCheck className="size-20 drop-shadow" strokeWidth={1.5} />
    </span>}
  </div>;
}

/** A tree across three or more surahs: the surah pairs compare holds a card of, to pick the page to open. */
function ComparePicker({ links, label, ar }: { links: CompareLink[]; label: string; ar: boolean }) {
  const ref = useDismissable<HTMLDetailsElement>();
  return <details ref={ref} className="relative">
    <summary aria-label={label} title={label} className="flex size-11 cursor-pointer list-none items-center justify-center rounded-md text-[var(--home-muted)] hover:text-[var(--home-ink)] [&::-webkit-details-marker]:hidden">
      <ArrowLeftRight aria-hidden />
    </summary>
    <div className="absolute bottom-full start-0 z-30 mb-1 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-md border border-[var(--home-rule)] bg-[var(--home-paper)] p-2 shadow-lg">
      <p className="px-2 text-sm font-semibold">{ar ? 'افتح في المقارنة' : 'Open in compare'}</p>
      {links.map(link => <Link key={link.href} href={link.href} className="rounded px-2 py-2 text-sm hover:bg-[var(--home-paper-deep)]">{ar ? link.label : link.labelEn}</Link>)}
    </div>
  </details>;
}

/** Under the tree or matrix, as on a post: save, the card's own switches (`toggles`), share, then compare. */
export function CardActions({ id, text, href, aliases = [], details, compareLinks = [], toggles, lead, aside }: { id: string; text: string; href?: string; aliases?: string[]; details?: React.ReactNode; compareLinks?: CompareLink[]; toggles?: React.ReactNode;
  /** In the home feed: the button that opens the tree on the branches page, first, and save after the tools, before share (owner, 2026-11-20). */
  lead?: React.ReactNode;
  /** In the home feed: its «⋯» (common/MoreMenu), alone at the row's far end. */
  aside?: React.ReactNode }) {
  const ar = useLanguage().language === 'ar';
  const saved = useBookmarks().some(item => item.id === id || aliases.includes(item.id));
  const label = saved ? (ar ? 'إزالة من المحفوظة' : 'Remove from saved') : (ar ? 'حفظ' : 'Save');
  const save = () => toggleBookmark(bookmarkOf(id, text, href), aliases);
  const saveButton = <Button size="lg" variant="muted" aria-pressed={saved} onClick={save} aria-label={label} title={label} className={saved ? 'text-[var(--home-accent)]' : undefined}>
    {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
  </Button>;
  // In the growth studio its controls take the row; save and share come back when it closes.
  const studio = useGrowth().studio;
  const videoLabel = ar ? 'مشاركة كفيديو' : 'Share as video';
  const compareLabel = ar ? 'في المقارنة' : 'Also in compare';
  // `grow`: in the home feed's row it takes the whole width, so `aside` reaches the far end.
  return <div className="flex grow flex-col gap-1">
    <GrowProgress />
    <div className="flex flex-wrap items-center gap-1">
    {!studio && lead}
    {!studio && !lead && saveButton}
    {/* The studio's button sits after save, as in the app; open, its controls take the row. */}
    <GrowControls share={studio && canRecord() && <Button data-share-tree size="lg" variant="muted" onClick={openVideo} aria-label={videoLabel} title={videoLabel}><Send aria-hidden /></Button>} />
    {!studio && <>
      {toggles}
      {lead && saveButton}
      <ShareButton video href={href} />
    </>}
    {!studio && compareLinks.length === 1 && <Button size="lg" variant="muted" href={compareLinks[0].href} aria-label={compareLabel} title={compareLabel}><ArrowLeftRight aria-hidden /></Button>}
    {!studio && compareLinks.length > 1 && <ComparePicker links={compareLinks} label={compareLabel} ar={ar} />}
    {!studio && aside}
    </div>
    {details}
    <GrowVideo />
  </div>;
}

/** Shares the tree or matrix as an image, as in the phone app; the dialog also offers the tree's video and the page's address. */
export function ShareButton({ video = false, href }: { video?: boolean; href?: string }) {
  // The read-along has no video; the tree and the connections do.
  const growth = useGrowth();
  const growing = growth.total > 0 && growth.kind !== 'read';
  return <ShareImageButton data-share-tree={video || undefined} href={href} onVideo={video && growing && canRecord() ? openVideo : undefined} />;
}

/** Above the tree while a surah narrows the trees: its chip, which removes the filter. */
/** The picked surah, or one ayah of it (the trees the reader's ayah menu opens), with a cross that clears it. */
export function SurahChip({ surah, ayah, clear }: { surah: string; ayah?: number; clear: string }) {
  const ar = useLanguage().language === 'ar';
  const remove = ayah ? (ar ? 'إزالة الآية' : 'Remove ayah') : (ar ? 'إزالة السورة' : 'Remove surah');
  return <Chip small className="self-start" label={ayah ? (ar ? `${surah} ${num(ayah)}` : `${surah} ${ayah}`) : ar ? `سورة ${surah}` : `Surah ${surah}`} clearHref={clear} clearLabel={remove} />;
}

export function NoTrees({ query, grouped = false }: { query: string; grouped?: boolean }) {
  const ar = useLanguage().language === 'ar';
  return <Empty text={grouped ? (ar ? 'لا مواضع متشابهة تطابق التصفية.' : 'No parallel passages match these filters.') : query
    ? (ar ? `لا شجرة تطابق «${query}».` : `No tree matches «${query}».`)
    : (ar ? 'لا شجرة في هذا النطاق.' : 'No tree in this range.')} />;
}
