import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { Pressable, View } from 'react-native';
import type { ShelfBook } from '@/lib/bookSearch';
import { bookAction } from '@/components/BookShelf';
import { BookOpen, ArrowLeftRight, ChevronDown, ChevronLeft, HandHeart, List, NotebookPen, ScrollText, TextSearch, type LucideProps } from 'lucide-react-native';
import { bookOf } from '@shared/books';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import TreeIcon from '@/components/TreeIcon';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import AyahPlace, { PlaceHead } from '@/components/quran/text/AyahPlace';
import LitAyat from '@/components/quran/text/LitAyat';
import { HitSet, isSet } from '@/components/SearchSets';
import { FEATURE_ICON } from '@/components/featureIcons';
import { surahName } from '@/lib/compare';
import { GROUP_MAX, searchApp, type AppGroup as SearchGroup, type AppHit as SearchHit, type AppKind as SearchKind } from '@/lib/searchAll';
import { ReportCard } from '@/components/ReportCard';
import { litAyah } from '@/lib/ayahSearch';
import type { WordSpan } from '@shared/quran/selection';
import { openDhikr } from '@/lib/adhkar';
import { bookState, useBooks } from '@/lib/books';
import { dhikrById, dhikrSaying } from '@shared/adhkar';
import { tuhfaHalves, tuhfaVerse } from '@shared/tajwid/tuhfaText';
import { openIntent as go, openPlace, openMushaf, openProphetStory, goTo, openScene } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { useSearch } from '@/lib/hooks/useSearch';

export const GROUP_SHOWN = 3;
const AYAH_LINES = 3;

export const GROUPS: Record<SearchKind, { title: string; Icon: (props: LucideProps) => React.ReactNode }> = {
  surah: { title: 'السور', Icon: List },
  ayah: { title: 'الآيات', Icon: FEATURE_ICON.mushaf },
  word: { title: 'غريب القرآن', Icon: TextSearch },
  tree: { title: 'المتشابهات', Icon: TreeIcon },
  compare: { title: 'المقارنة', Icon: ArrowLeftRight },
  prophet: { title: 'قصص الأنبياء', Icon: FEATURE_ICON.prophets },
  sira: { title: 'قصص السيرة', Icon: ScrollText },
  person: { title: 'التراجم', Icon: FEATURE_ICON.person },
  book: { title: 'الكتب', Icon: BookOpen },
  place: { title: 'المواضع', Icon: FEATURE_ICON.place },
  battle: { title: 'الغزوات والمعارك', Icon: FEATURE_ICON.battles },
  hadith: { title: 'الحديث', Icon: FEATURE_ICON.hadith },
  tuhfa: { title: 'تحفة الأطفال', Icon: ScrollText },
  adhkar: { title: 'الأذكار', Icon: HandHeart },
  note: { title: 'تأملاتي', Icon: NotebookPen },
  balagha: { title: 'مصطلحات البلاغة', Icon: FEATURE_ICON.balagha },
  mustalah: { title: 'مصطلحات الحديث', Icon: FEATURE_ICON.mustalah },
  qiraat: { title: 'القراءات', Icon: FEATURE_ICON.qiraat },
  opening: { title: 'فواتح السور', Icon: FEATURE_ICON.openings },
  oath: { title: 'الأقسام', Icon: FEATURE_ICON.oaths },
  scene: { title: 'مشاهد', Icon: FEATURE_ICON.scenes },
  lexicon: { title: 'المعجم', Icon: FEATURE_ICON.lexicon },
};

const ayahLabel = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return `${surahName(surah)} ${num(ayah)}`; };

type RowHit = Exclude<SearchHit, { kind: Parameters<typeof HitSet>[0]['kind'] }>;

const isRow = (hit: SearchHit): hit is RowHit => !isSet(hit.kind);

function Hits({ kind, hits, ...given }: { kind: SearchKind; hits: SearchHit[]; onPick?: () => void; palette: Palette }) {
  return isSet(kind) ? <HitSet kind={kind} hits={hits} {...given} /> : hits.filter(isRow).map(hit => <HitRow key={hitKey(hit)} hit={hit} {...given} />);
}

const firstSpan = ([span]: [number, number][]) => (span ? { from: span[0], to: span[1] } : undefined);

function AyahHit({ ayah, typed, onOpen, palette }: { ayah: string; typed: string; onOpen: (word?: WordSpan) => void; palette: Palette }) {
  const { words, lit } = useMemo(() => litAyah(ayah, typed), [ayah, typed]);
  return (
    <Card palette={palette} pad={0} clip onPress={() => onOpen(firstSpan(lit))} accessibilityRole="link" accessibilityHint="يفتح المصحف" style={{ marginBottom: 8 }}>
      <AyahPlace keys={[ayah]} read="cue" pad={12} palette={palette} />
      <View style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
        <LitAyat ayat={[{ key: ayah, words, lit, number: Number(ayah.split(':')[1]) }]} menu={ayah} lines={AYAH_LINES} palette={palette} />
      </View>
    </Card>
  );
}

function bookResult(book: ShelfBook) {
  if (book.id === 'maqayis' && bookState('mukhtar') !== 'on') {
    const title = bookOf('mukhtar').title;
    return { title: book.title, line: 'أظهر ' + title + ' لتقرأ مقاييس اللغة معه', open: () => goTo({ pathname: '/books', params: { find: title, edit: '1' } }) };
  }
  const state = book.id === 'tuhfa' ? 'on' : bookState(book.id);
  const hidden = state === 'off' && book.id !== 'tuhfa' && book.builtIn;
  const status = { on: 'جاهز للقراءة', downloading: 'جارٍ التنزيل', failed: 'تعذّر التنزيل', off: hidden ? 'مخفيّ في المكتبة' : 'يحتاج إلى تنزيل' };
  const open = book.id === 'tuhfa' ? () => goTo('/tuhfa') : bookAction(book, state)
    ?? (() => goTo({ pathname: '/books', params: { find: book.title, ...(hidden && { edit: '1' }) } }));
  return { title: book.title, line: book.by + ' · ' + status[state], open };
}

function HitRow({ hit, palette, onPick }: { hit: RowHit; palette: Palette; onPick?: () => void }) {
  const act = (run: () => void) => () => { onPick?.(); run(); };
  const row = { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 6, paddingVertical: 6, borderBottomWidth: 1, borderColor: `${palette.rule}60` } as const;
  const pressed = (on: boolean) => (on ? { backgroundColor: palette.paperDeep } : null);
  switch (hit.kind) {
    case 'ayah':
      return <AyahHit ayah={hit.key} typed={hit.typed} onOpen={word => { onPick?.(); openMushaf(hit.key, word); }} palette={palette} />;
    case 'place':
    case 'book': {
      const { title, line, open } = hit.kind === 'book' ? bookResult(hit.book) : {
        title: hit.name,
        line: [hit.alias, !hit.mapped && 'ليس على الخريطة'].filter(Boolean).join(' · '),
        open: () => openPlace(hit.name),
      };
      return (
        <TapRow role="link" label={[title, line].filter(Boolean).join('، ')} style={row} onPress={act(open)}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{title}</Text>
            {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
          </View>
          <ChevronLeft size={18} color={palette.muted} />
        </TapRow>
      );
    }
    case 'tree':
      return (
        <Pressable onPress={act(() => go({ tab: 'branches', query: hit.text, open: hit.id }))} accessibilityRole="link" style={({ pressed: on }) => [row, pressed(on)]}>
          <QuranWord look={{ color: palette.ink }} place={{ flex: 1, textAlign: 'right' }}>{hit.text}</QuranWord>
        </Pressable>
      );
    case 'compare':
      return (
        <Pressable onPress={act(() => go({ tab: 'compare', lead: hit.a, other: hit.b }))} accessibilityRole="link" style={({ pressed: on }) => [row, pressed(on)]}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 16, textAlign: 'right' }}>{hit.title}</Text>
        </Pressable>
      );
    case 'hadith':
      if ('typed' in hit) return <ReportCard hit={hit} query={hit.typed} onPick={onPick} palette={palette} />;
      return (
        <Card palette={palette} pad={0} clip accessibilityRole="link" style={{ marginBottom: 8 }} onPress={act(() => goTo({ pathname: '/hadith-forty', params: { n: String(hit.n) } }))}>
          <PlaceHead label={hit.place} palette={palette} />
          {hit.title ? <View style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
            <Preserved passage={hit.title} quran={palette.quote} lines={3} style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' }} />
          </View> : null}
        </Card>
      );
    case 'tuhfa': {
      const verse = tuhfaVerse(hit.verse);
      if (!verse) return null;
      const [first, second] = tuhfaHalves(verse);
      return (
        <Pressable onPress={act(() => goTo({ pathname: '/tuhfa', params: { verse: String(hit.verse) } }))} accessibilityRole="link" style={({ pressed: on }) => [row, pressed(on)]}>
          <Text style={{ width: 22, color: palette.muted, fontSize: 13, textAlign: 'right' }}>{num(hit.verse)}</Text>
          <View style={{ flex: 1 }}>
            <Preserved passage={first} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }} />
            <Preserved passage={second} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'left' }} />
          </View>
        </Pressable>
      );
    }
    case 'adhkar': {
      const dhikr = dhikrById(hit.id);
      return dhikr ? (
        <Card palette={palette} pad={[8, 12]} onPress={act(() => openDhikr(hit.occasion, hit.id))} accessibilityRole="link" style={{ marginBottom: 8 }}>
          <Preserved passage={dhikrSaying(dhikr)} quran={palette.quote} lines={3} style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }} />
        </Card>
      ) : null;
    }
    case 'balagha': case 'mustalah': case 'opening': case 'oath': case 'scene': case 'prophet': {
      const [title, line, open] = hit.kind === 'balagha' ? [hit.title, '', () => goTo({ pathname: '/term', params: { name: hit.name } })]
        : hit.kind === 'mustalah' ? [hit.name, '', () => goTo({ pathname: '/hadith-terms', params: { term: hit.name } })]
          : hit.kind === 'opening' ? [hit.title, hit.label, () => goTo({ pathname: '/opening-kind', params: { at: hit.id } })]
            : hit.kind === 'oath' ? [hit.place, hit.by, () => goTo({ pathname: '/oath-part', params: { at: hit.id } })]
              : hit.kind === 'prophet' ? [hit.name, '', () => (hit.slug ? openProphetStory(hit.slug) : goTo('/stories'))]
                : [hit.name, '', () => openScene(hit.id)];
      return (
        <TapRow role="link" style={row} onPress={act(open)}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{title}</Text>
          {line ? <Text numberOfLines={1} style={{ flexShrink: 1, maxWidth: '50%', color: palette.muted, fontSize: 13, textAlign: 'left' }}>{line}</Text> : null}
        </TapRow>
      );
    }
    case 'qiraat':
      return (
        <TapRow role="link" label={`${hit.words.map(word => word.text).join(' ')}، ${ayahLabel(hit.key)}`} style={row} onPress={act(() => goTo({ pathname: '/qiraat', params: { ayah: hit.key } }))}>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {hit.words.map((word, i) => <QuranWord key={i} look={{ color: word.hafs ? palette.ink : palette.quote }}>{word.text}</QuranWord>)}
          </View>
          <Text style={{ color: palette.muted, fontSize: 13 }}>{ayahLabel(hit.key)}</Text>
        </TapRow>
      );
    case 'note':
      return (
        <Pressable onPress={act(() => openMushaf(hit.key))} accessibilityRole="link" style={({ pressed: on }) => [row, pressed(on)]}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text numberOfLines={2} style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>{hit.text}</Text>
            <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{ayahLabel(hit.key)}</Text>
          </View>
        </Pressable>
      );
  }
}

const hitKey = (hit: RowHit) => {
  switch (hit.kind) {
    case 'ayah': case 'note': return `${hit.kind}${hit.key}`;
    case 'book': return 'book:' + hit.book.id;
    case 'place': return 'place:' + hit.name;
    case 'tree': return `t${hit.id}`;
    case 'compare': return `c${hit.a}:${hit.b}`;
    case 'prophet': return `p${hit.slug}`;
    case 'tuhfa': return `v${hit.verse}`;
    case 'adhkar': return `d${hit.id}`;
    case 'hadith': return 'kitab' in hit ? `bab-${hit.book}-${hit.kitab}-${hit.bab}` : `report-${hit.book}-${hit.n}`;
    case 'balagha': return `g${hit.name}`;
    case 'mustalah': return `m${hit.name}`;
    case 'qiraat': return `r${hit.key}`;
    case 'opening': return `o${hit.id}`;
    case 'oath': return `a${hit.id}`;
    case 'scene': return `x${hit.id}`;
  }
};

export function useAppSearch(query: string, keep?: (kind: SearchKind) => boolean) {
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  useBooks();
  const lexicon = bookState('mukhtar') === 'on';
  const search = useCallback((typed: string) => searchApp(typed, kind => (kind !== 'lexicon' || lexicon) && (!keep || keep(kind)), notes), [notes, lexicon, keep]);
  const { query: typed, found, waiting } = useSearch(query, search);
  return { found: { query: typed, groups: found ?? [] }, waiting };
}

export function SearchResults({ groups, open, onOpen, onPick, palette }: {
  groups: SearchGroup[]; open: SearchKind | null; onOpen: (kind: SearchKind | null) => void; onPick?: () => void; palette: Palette;
}) {
  return (
    <>
      {(open ? groups.filter(group => group.kind === open) : groups).map(group => {
        const { title, Icon } = GROUPS[group.kind];
        const more = group.hits.length > GROUP_SHOWN;
        const shown = group.hits.slice(0, open ? GROUP_MAX : GROUP_SHOWN);
        return (
          <View key={group.kind}>
            <Pressable disabled={!more && !open} onPress={() => onOpen(open ? null : group.kind)} accessibilityRole="button"
              accessibilityLabel={open ? `${title}: أغلق` : more ? `${title}: عرض الكل` : title}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon size={20} color={palette.ink} />
                <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700' }}>{title}</Text>
              </View>
              {open ? <ChevronDown size={22} color={palette.ink} /> : more ? <ChevronLeft size={22} color={palette.ink} /> : null}
            </Pressable>
            <Hits kind={group.kind} hits={shown} onPick={onPick} palette={palette} />
            {open && group.hits.length > GROUP_MAX && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'center', marginTop: 6 }}>{`أول ${num(GROUP_MAX)} نتيجة، زد كلمة لتضييق البحث.`}</Text>}
          </View>
        );
      })}
    </>
  );
}
