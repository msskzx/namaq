import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { BRANCH_VIEW_COOKIE, BRANCH_CONNECTORS_COOKIE, defaultBranchView, parseBranchView } from '@shared/quran/branchView';
import { redirect } from 'next/navigation';
import { surahList } from '@/lib/quran/surahList';
import { surahLabel } from '@/lib/quran/surahLabel';
import { ayahEnds, ownEnds, twoEnds, branchesHref, textHolds, textIs, type BranchAyah, type BranchesView, type Opening } from '@shared/quran/branches';
import { searchQuery } from '@shared/quran/searchText';
import { inJuzRange, parseJuzRange, type JuzRange } from '@shared/quran/juz';
import { parseOccurrences, resolveTree, scopeTree, subtreeLinks as subtreeLinksFor } from '@/lib/quran/branchTreeLinks';
import { buildPhraseGroups, buildTreeGroups, focusPhraseGroup, phrasePresentation, phraseSubtreeTargets, type TreeGroup } from '@shared/quran/phraseTrees';
import { subtreeIndex, type Subtree } from '@shared/quran/subtrees';
import treeData from '@shared/quran/quranText/corpus';
import BranchTree from './BranchTree';
import TreeSteps, { TreeMode, TreeProgress } from './TreeSteps';
import BranchHeading, { MatchingRules } from './BranchHeading';
import { GroupConnections } from './GroupConnections';
import { GroupDetails } from './GroupDetails';
import { browseGroups, filteredAyat, groupFilters, hasGroupFilters } from '@shared/quran/mutashabih/browse';
import type { Group } from '@shared/quran/mutashabih/types';
import { groupPresentation } from '@shared/quran/mutashabih/presentation';
import { mutashabihGroups } from '@shared/quran/mutashabih/data';
import { phraseTreeId, groupHasId } from '@shared/quran/mutashabih/identity';
import Link from 'next/link';
import { PAGE_DEFAULT_KIND, PAGE_KINDS, searchSharedPhrases } from '@shared/quran/branchSearch';
import Segmented from '@/components/common/Segmented';
import { branchInventory, distinctBranchPieces, reviewFilters, reviewPool } from '@shared/quran/branchInventory';
import AyahCards, { CardsLegend } from './AyahCards';
import OpeningSearch, { UnavailableNote } from './OpeningSearch';
import { NavActions } from '@/components/common/NavBar';
import NavSearch from '@/components/common/NavSearch';
import { AroundButton, RotateButton } from './Surroundings';
import PathAyat from './PathAyat';
import SurahChips from './SurahChips';
import { CardActions, DoubleTapSave, FilterButton, NoTrees, SurahChip } from './Filters';
import { compareLinksFor, compareLinksOfAyah } from '../../../lib/quran/compare/pairCards';
import { PathScope } from './Paths';
import TreeReview from './TreeReview';
import { branchReviewState, branchVerdictFor, droppedBranch, matrixOnly, ownAyatOnly, twoAyat, withoutLeftOut } from '@shared/quran/branchVerdicts';
import PreloadQuranText from '@/components/quran/PreloadQuranText';
import styles from '@/components/common/PaperPage.module.css';

const groups = mutashabihGroups();

const SEARCHES = 50;

export const metadata: Metadata = { title: 'متشابهات القرآن' };

const source = treeData as { ayat: BranchAyah[]; trees: TreeGroup[]; subtrees: Subtree[] };
const groupsById = new Map(groups.flatMap(group => [group.id, ...(group.aliases ?? [])].map(id => [id, group] as const)));
const allAyat = new Map(source.ayat.map(ayah => [ayah.key, ayah]));
const positions = new Map(source.ayat.map((ayah, i) => [ayah.key, i]));
const groupsByAyah = new Map<string, Group>();
for (const group of groups) for (const place of group.places) {
  const existing = groupsByAyah.get(place.key);
  if (!existing || group.citations.length > existing.citations.length) groupsByAyah.set(place.key, group);
}
const views = new Map<string, ReturnType<typeof build>>();

function build(range: JuzRange | null) {
  const ayat = range ? source.ayat.filter(ayah => inJuzRange(ayah.key, range)) : source.ayat;
  const trees = range ? buildTreeGroups(ayat) : source.trees;
  const subtrees = range ? undefined : subtreeIndex(source.trees, source.subtrees);
  return { ayat, byKey: new Map(ayat.map(ayah => [ayah.key, ayah])), trees, subtrees, phrases: undefined as ReturnType<typeof buildPhraseGroups> | undefined, pieces: undefined as SharedPiece[] | undefined, searchable: undefined as SharedPiece[] | undefined, searches: new Map<string, SharedPiece[]>(), surahCounts: undefined as Record<number, number> | undefined };
}

type SharedPiece = Opening & { legacyId: string; keys: string[]; phrase: TreeGroup; opening: Opening };

const surahOf = (key: string) => Number(key.split(':')[0]);

function countSurahs(pieces: SharedPiece[]) {
  const counts: Record<number, number> = {};
  pieces.forEach(piece => new Set(piece.keys.map(surahOf)).forEach(number => { counts[number] = (counts[number] ?? 0) + 1; }));
  return counts;
}

const treeId = phraseTreeId;

function toPieces(trees: TreeGroup[]): SharedPiece[] {
  return trees.map(tree => {
    const keys = [...new Set(tree.occurrences.map(occurrence => occurrence.key))];
    return { id: treeId(tree), legacyId: tree.id, text: tree.text, count: keys.length, opening: { id: treeId(tree), text: tree.text, textEn: tree.textEn, aliases: tree.aliases, count: keys.length }, keys, phrase: tree };
  });
}

const piecesFor = (built: ReturnType<typeof build>) => built.pieces ??= toPieces(built.trees);
const searchableFor = (built: ReturnType<typeof build>) => built.searchable ??= [...piecesFor(built), ...toPieces(built.subtrees?.groups ?? []), ...toPieces(built.phrases ??= buildPhraseGroups(built.ayat))];

function view(range: JuzRange | null) {
  const key = range ? `${range.from}-${range.to}` : '';
  if (!views.has(key)) views.set(key, build(range));
  return views.get(key)!;
}

const RELATED_MAX = 12;
const first = (value: string | string[] | undefined) => typeof value === 'string' ? value : null;

export default async function QuranBranchesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  // Review (?review=1) lists the whole pool the owner judges (reviewPool).
  // On the owner's own machine it adds the keep / drop / discuss buttons.
  const review = params.review === '1';
  const asked = groupFilters(params);
  const filters = review ? reviewFilters(asked) : asked;
  const range = parseJuzRange(first(params.juzFrom), first(params.juzTo));
  const juz = range ?? undefined;
  const requestedId = first(params.o) ?? '';
  const query = (first(params.q) ?? '').trim();
  const built = view(null);
  const requestedOccurrences = parseOccurrences(first(params.at));
  const subtree = built.subtrees?.byId.get(requestedId);
  const subtreeHolds = subtree && requestedOccurrences.every(entry => subtree.occurrences.some(occurrence => entry.startsWith(`${occurrence.key}:`)));
  const visibleAyat = filteredAyat(allAyat, filters, range);
  const withinScope = (key: string) => visibleAyat.has(key);
  // The list opens on the books' cards (owner 2026-11-18); review still walks both kinds.
  const kind = filters.categories ?? (review ? 'mutashabeh,pondering' : PAGE_DEFAULT_KIND);
  const effectiveFilters = { ...filters, categories: kind };
  const matchingGroups = browseGroups(groups, effectiveFilters, allAyat, range);
  const requestedGroup = matchingGroups.find(group => groupHasId(group, requestedId)) ?? groupsById.get(requestedId);
  const canonical = requestedId.startsWith('tree:') ? searchableFor(built).find(piece => piece.id === requestedId)?.phrase : undefined;
  const canonicalPhrase = canonical && { ...canonical, occurrences: withoutLeftOut(requestedId, canonical.occurrences) };
  const resolved: TreeGroup | undefined = canonicalPhrase ?? requestedGroup?.tree ?? (subtreeHolds ? subtree : undefined) ?? resolveTree<TreeGroup>(requestedId, built.trees, () => built.phrases ??= buildPhraseGroups(built.ayat));
  // A tree with ayat taken out (withoutLeftOut) keeps the id of the whole tree its verdict is filed under.
  const id = requestedGroup?.id ?? (canonicalPhrase ? requestedId : resolved ? treeId(resolved) : requestedId);
  const picked = Number(first(params.s));
  const surah = Number.isInteger(picked) && picked >= 1 && picked <= 114 ? picked : undefined;
  // The reader's ayah menu opens the trees holding one ayah (?k=2:255).
  const ayahParam = first(params.k);
  const ayah = ayahParam && /^\d{1,3}:\d{1,3}$/.test(ayahParam) ? ayahParam : undefined;
  const savedIds = (first(params.b) ?? '').split('|').filter(Boolean);
  const settings = await cookies();
  const defaultConnections = settings.get(BRANCH_CONNECTORS_COOKIE)?.value === 'on';
  const explicitMode = parseBranchView(first(params.m));
  // No view in the address opens the matrix, so a shared link shows the matrix; only the reader's own tree setting opens the tree.
  const mode = explicitMode ?? (defaultBranchView(settings.get(BRANCH_VIEW_COOKIE)?.value) === 'cards' ? 'cards' : undefined);
  const state: BranchesView = { occurrences: requestedOccurrences.length ? requestedOccurrences : undefined, query: query || undefined, surah, ayah, mode, filters: asked, saved: savedIds.length ? savedIds : undefined, review: review || undefined };
  if (resolved?.family && query && !textIs(resolved.text, query)) redirect(branchesHref(id, juz, { ...state, query: resolved.text }));
  // The list view is gone: search results and surahs are swiped through as trees.
  if (id !== requestedId && !(requestedGroup && groupHasId(requestedGroup, requestedId)) && resolved?.id !== requestedId || params.m === 'list' || params.p || params.c || params.scope || params.kind || params.v || params.g || params.w || params.r || params.apply === 'juz') redirect(branchesHref(id, juz, state));
  const scopePieces = (pieces: SharedPiece[]) => pieces.flatMap(piece => {
    const occurrences = withoutLeftOut(piece.id, piece.phrase.occurrences.filter(occurrence => withinScope(occurrence.key)));
    const keys = [...new Set(occurrences.map(occurrence => occurrence.key))];
    return keys.length < 2 ? [] : [{ ...piece, keys, count: keys.length, opening: { ...piece.opening, count: keys.length }, phrase: { ...piece.phrase, occurrences } }];
  });
  const distinct = distinctBranchPieces;
  const inventory = review ? reviewPool(asked, range) : branchInventory(effectiveFilters, range);
  const pieces = requestedId && !requestedGroup && !hasGroupFilters(filters) ? scopePieces(piecesFor(built)).filter(piece => review || !droppedBranch(piece)) : inventory;
  const needle = query ? JSON.stringify([/[a-z]/i.test(query) ? query.toLowerCase() : searchQuery(query), effectiveFilters, range, review]) : '';
  if (needle && !built.searches.has(needle)) {
    if (built.searches.size >= SEARCHES) built.searches.delete(built.searches.keys().next().value!);
    built.searches.set(needle, distinct(searchSharedPhrases(inventory, query)));
  }
  const searched = needle ? resolved?.family && !hasGroupFilters(filters) && textIs(resolved.text, query) ? scopePieces(toPieces([resolved])) : built.searches.get(needle)! : pieces;
  // The saved-only switch: the trees bookmarked in this browser, newest first, sent in the address.
  const savedInventory = requestedGroup && !hasGroupFilters(filters) && !range && savedIds.some(saved => groupHasId(requestedGroup, saved))
    ? distinct([...inventory, ...toPieces([requestedGroup.tree]).map(piece => ({ ...piece, group: requestedGroup }))]) : inventory;
  const savedSet = savedIds.length ? new Map(savedInventory.flatMap(piece => [piece.id, piece.legacyId, ...(piece.legacyIds ?? []), ...(piece.group?.aliases ?? [])].map(alias => [alias, piece] as const))) : undefined;
  const found = savedSet ? (needle ? searched.filter(piece => savedIds.some(saved => savedSet.get(saved)?.id === piece.id)) : distinct(savedIds.flatMap(saved => savedSet.get(saved) ?? []))) : searched;
  const bySurah = surah ? found.filter(piece => piece.keys.some(key => surahOf(key) === surah)) : found;
  const cut = ayah ? bySurah.filter(piece => piece.keys.includes(ayah)) : bySurah;
  const opening = query ? cut.find(piece => textIs(piece.text, query)) ?? cut[0] : cut[0];
  const constrained = hasGroupFilters(filters) || !!requestedGroup && !!range;
  const focusedRequest = !review && !!resolved && !requestedGroup && filters.categories !== 'none' && filters.cited !== '1' && !filters.differences && new Set(resolved.occurrences.filter(occurrence => withinScope(occurrence.key)).map(occurrence => occurrence.key)).size >= 2;
  if ((!id || constrained && !cut.some(piece => piece.id === id) && !focusedRequest) && opening) {
    redirect(branchesHref(opening.id, juz, { ...state, occurrences: undefined }));
  }
  const selected = constrained && !opening && !focusedRequest ? undefined : resolved;
  const scopedRaw = scopeTree(selected, requestedOccurrences);
  const scopedMembers = scopedRaw && { ...scopedRaw, occurrences: scopedRaw.occurrences.filter(occurrence => withinScope(occurrence.key)) };
  const scoped = scopedMembers && scopedMembers.occurrences.length >= 2 && (requestedOccurrences.length > 0 || scopedMembers.occurrences.length !== selected?.occurrences.length) ? focusPhraseGroup(scopedMembers, built.byKey) : scopedMembers;
  const treeGroup = scoped && new Set(scoped.occurrences.map(occurrence => occurrence.key)).size >= 2 ? scoped : undefined;
  const unavailable = !!id && !treeGroup;
  const drawn = requestedGroup && treeGroup
    ? [...new Set(requestedGroup.places.filter(place => treeGroup.occurrences.some(occurrence => occurrence.key === place.key)).flatMap(place => place.through ? [place.key, place.through] : [place.key]))].map(key => allAyat.get(key)!)
    : treeGroup ? [...new Set(treeGroup.occurrences.map(occurrence => occurrence.key))].map(key => built.byKey.get(key)!) : [];
  const presentation = treeGroup
    ? requestedGroup ? groupPresentation({ ...requestedGroup, tree: treeGroup }, allAyat, range, filters) : phrasePresentation(treeGroup, built.ayat, true, !range, withinScope)
    : undefined;
  const tree = presentation?.tree ?? null;
  const legacySubtreeLinks = tree && treeGroup ? subtreeLinksFor(treeGroup, tree, juz, phraseSubtreeTargets(tree, built.phrases ??= buildPhraseGroups(built.ayat), built.ayat), false, built.subtrees?.idsFor(treeGroup), state.mode, state) : undefined;
  const subtreeLinks = legacySubtreeLinks && Object.fromEntries(Object.entries(legacySubtreeLinks).map(([keys, href]) => {
    const url = new URL(href, 'https://namaq.local');
    const target = url.searchParams.get('o');
    const piece = searchableFor(built).find(piece => piece.legacyId === target);
    if (piece) url.searchParams.set('o', piece.id);
    return [keys, `${url.pathname}${url.search}`];
  }));
  const holding = tree && query ? drawn.filter(ayah => textHolds(ayah.words.join(' '), query)).map(ayah => ayah.key) : [];
  const marked = holding.length < drawn.length ? holding : [];
  const treeView = { ...state, query: undefined, surah: undefined, ayah: undefined, saved: undefined };
  // A card the owner keeps as its matrix only opens as its ayah cards, with no switch to a tree.
  const onlyMatrix = !!id && (matrixOnly({ id }) || cut.some(piece => piece.id === id && matrixOnly(piece)));
  const cards = !!tree && (state.mode === 'cards' || onlyMatrix);
  const ends = tree && (id && ownAyatOnly({ id }) ? ownEnds(tree) : id && twoAyat({ id }) ? twoEnds(tree, key => positions.has(key)) : ayahEnds(tree));
  const passageKeys = tree && presentation ? presentation.ayat.map(ayah => {
    const start = positions.get(ayah.key)!;
    const end = positions.get(ends![ayah.key])!;
    return source.ayat.slice(start, end + 1).map(item => item.key);
  }) : undefined;
  const parentId = built.subtrees?.byId.get(resolved?.id ?? id)?.parent;
  const parent = parentId && piecesFor(built).find(piece => piece.legacyId === parentId)?.id;
  const position = tree ? cut.findIndex(piece => piece.id === id || piece.id === parent) : -1;
  // Each card opens on the settings' default view: a card's own switch does not carry to the next (owner, 2026-11-14).
  const stepTo = (index: number, card?: 'last') => cut[index] && branchesHref(cut[index].id, juz, { ...state, occurrences: undefined, mode: undefined, card });
  const steps = position < 0 ? undefined : { previous: stepTo(position - 1, 'last'), next: stepTo(position + 1), position: position + 1, total: cut.length };
  const neighbourAt = (index: number) => {
    // A neighbour kept as its matrix only opens as cards, so it is not drawn as a tree to swipe to.
    const phrase = steps && !cards && cut[index] && !matrixOnly(cut[index]) && cut[index].phrase;
    if (!phrase) return undefined;
    const group = matchingGroups.find(group => group.id === phrase.id);
    return group ? groupPresentation(group, allAyat, range, filters) : phrasePresentation(phrase, built.ayat, true, !range, withinScope);
  };
  const neighbours = { previous: steps?.previous ? neighbourAt(position - 1) : undefined, next: steps?.next ? neighbourAt(position + 1) : undefined };
  const allSurahs = await surahList();
  const names = Object.fromEntries(allSurahs.map(row => [row.number, surahLabel(row)]));
  const surahCounts = countSurahs(inventory);
  const surahs = allSurahs.filter(row => surahCounts[row.number]).map(row => ({ number: row.number, name: surahLabel(row), count: surahCounts[row.number] }));
  const switchTo = id && !onlyMatrix && branchesHref(id, juz, { ...state, mode: cards ? 'tree' : 'cards' });
  const bookmarkAliases = requestedGroup?.aliases ?? (resolved ? [resolved.id] : []);
  const viewportHeight = 'clamp(18rem, calc(100svh - var(--tree-chrome)), 36rem)';
  // The neighbour's card is drawn exactly as it will be once opened (same height and surrounding-ayat setting), so the swipe lands without a jump.
  const neighbourCard = (neighbour: typeof neighbours.next) => neighbour && <BranchTree ayat={neighbour.ayat} tree={neighbour.tree} prefixes={neighbour.prefixes} offsets={neighbour.offsets} names={names} juz={range} view={treeView} viewportHeight={viewportHeight} direction="auto" zoomInRail="preview" surround={{ on: false, sync: true }} />;

  const shownKeys = new Set(treeGroup?.occurrences.map(occurrence => occurrence.key));
  const related = review && shownKeys.size ? inventory.flatMap(piece => {
    if (piece.id === id || piece.keys.length === shownKeys.size) return [];
    const shared = piece.keys.filter(key => shownKeys.has(key)).length;
    return shared === shownKeys.size ? [{ piece, inside: true }] : shared === piece.keys.length ? [{ piece, inside: false }] : [];
  }).sort((a, b) => a.piece.keys.length - b.piece.keys.length).slice(0, RELATED_MAX) : [];
  // The listed card carries the ids of the cards merged into it (same ayat), so its verdict is read from it first.
  const listed = inventory.find(piece => piece.id === id);
  const verdict = listed ? branchVerdictFor(listed) : id ? branchVerdictFor({ id, legacyId: resolved?.id, group: requestedGroup }) : undefined;
  return (
    <div id="quran-branches" dir="rtl" data-share-card className={`${styles.page} w-full max-w-6xl mx-auto px-4 py-8 max-sm:py-3 [--tree-chrome:20rem] max-sm:[--tree-chrome:15rem] flex flex-col gap-3 overflow-x-clip`}>
      <PreloadQuranText />
      <BranchHeading />
      {/* Search and filter are one control in the site's top bar: the filter button sits inside the search box
          (on phones, inside the search bar the search icon opens). Each card's own switches sit in its row of buttons, under it. */}
      <NavActions>
        <NavSearch active={!!query || !!(range || state.saved?.length || hasGroupFilters(state.filters ?? {}) || state.filters?.sort)}>
          <div className="flex items-center gap-1">
            <div className="min-w-0 flex-1">
              <OpeningSearch key={query} query={query} surahs={surahs} top={[]} current={id} juz={range} view={{ ...treeView, mode: state.mode, query: state.query, surah, saved: state.saved }} />
            </div>
            <FilterButton range={range} view={state} allSurahs={allSurahs.map(surah => ({ ...surah, nameEn: surah.nameTransliterated ?? undefined }))} />
          </div>
        </NavSearch>
      </NavActions>
      <MatchingRules>{tree && <CardsLegend />}</MatchingRules>
      {/* The two kinds as tabs over the list: the books' cards first, then ours. */}
      {!review && <Segmented label="نوع البطاقات" className="self-start" options={PAGE_KINDS.map(option => ({ key: option.id, label: option.ar, current: kind === option.id, href: branchesHref('', juz, { mode: state.mode, filters: { ...asked, categories: option.id } }) }))} />}
      {surah && names[surah] && <SurahChip surah={names[surah]} clear={branchesHref(id, juz, { ...state, surah: undefined })} />}
      {ayah && names[surahOf(ayah)] && <SurahChip surah={names[surahOf(ayah)]} ayah={Number(ayah.split(':')[1])} clear={branchesHref(id, juz, { ...state, ayah: undefined })} />}
      {(!id || constrained && !opening && !focusedRequest) && <NoTrees query={query} grouped={constrained} />}
      {unavailable && !(constrained && !opening && !focusedRequest) && <UnavailableNote />}
      {steps && <TreeProgress steps={steps} />}
      <GroupConnections key={`${id}:${defaultConnections}`} group={requestedGroup} shownKeys={drawn.map(ayah => ayah.key)} defaultOn={defaultConnections}>
      {/* The paths lit on the tree reach the card under its buttons, which reads their ayat in full. */}
      <PathScope key={`${id}:${marked.join(' ')}`} lit={marked}>
      <div data-share-image>
      <DoubleTapSave id={id ?? ''} text={treeGroup?.text ?? ''} aliases={bookmarkAliases}>
        {cards ? <AyahCards key={`${id}:${requestedOccurrences.join(',')}:${range?.from}-${range?.to}`} card={id} ayahKeys={presentation!.ayat.map(ayah => ayah.key)} passageKeys={passageKeys} names={names} steps={steps} />
          : tree && <BranchTree key={`${id}:${requestedOccurrences.join(',')}:${range?.from}-${range?.to}`} tree={tree} ayat={presentation?.ayat} prefixes={presentation?.prefixes} offsets={presentation?.offsets} subtreeLinks={subtreeLinks} names={names} juz={range} view={treeView} viewportHeight={viewportHeight} header={steps && <TreeSteps key="steps" steps={steps} />} surround={{ on: false, sync: true, card: id }} steppable={{ next: !!steps?.next, previous: !!steps?.previous, nextCard: neighbourCard(neighbours.next), previousCard: neighbourCard(neighbours.previous) }} direction="auto" rotatable growable zoomInRail hideArrows={!!requestedGroup} label="شجرة العبارات المشتركة" />}
      </DoubleTapSave>
      </div>
      {review && process.env.NODE_ENV === 'development' && treeGroup && <TreeReview id={id} state={branchReviewState(verdict)} />}
      {review && verdict && !verdict.checked && <p data-draft dir="ltr" className={`text-sm ${verdict.keep ? 'text-[var(--home-green)]' : 'text-[var(--home-accent)]'}`}>{verdict.keep ? '✓ Kept' : '✗ Left out'} · {verdict.why}<span className="text-[var(--home-muted)]"> · drafted by Claude</span></p>}
      {review && related.length > 0 && <ul data-related dir="ltr" className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-[var(--home-muted)]">
        {related.map(({ piece, inside }) => <li key={piece.id}>{inside ? 'Inside' : 'Holds'} <Link href={branchesHref(piece.id, juz, { review: true, mode: state.mode, filters: asked })} className="underline" dir="rtl">{piece.text}</Link> ({piece.keys.length})</li>)}
      </ul>}
      {treeGroup && <CardActions id={id} text={treeGroup.text} aliases={bookmarkAliases} toggles={<>
        {switchTo && <TreeMode to={cards ? 'tree' : 'cards'} href={switchTo} />}
        <AroundButton card={id} />
        {!cards && tree && <RotateButton card={id} />}
      </>} compareLinks={compareLinksFor(drawn.map(ayah => ayah.key))} details={requestedGroup && <GroupDetails key={id} group={requestedGroup} shownKeys={drawn.map(ayah => ayah.key)} />} />}
      {treeGroup && presentation && <SurahChips ayahKeys={presentation.ayat.map(ayah => ayah.key)} names={names} interactive={!cards} />}
      {!cards && tree && presentation && passageKeys && <PathAyat rows={presentation.ayat.map(ayah => ayah.key)} passages={passageKeys} card={id} names={names} grows compare={Object.fromEntries(presentation.ayat.map(ayah => [ayah.key, compareLinksOfAyah(ayah.key)]))} />}
      </PathScope>
      </GroupConnections>
    </div>
  );
}
