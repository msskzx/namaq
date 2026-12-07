import { useMemo, useState, useSyncExternalStore } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeftRight, ChevronDown, ChevronLeft, HandHeart, History, List, NotebookPen, ScrollText, TextSearch, type LucideProps } from 'lucide-react-native';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { mukhtarHead } from '@shared/lexicon/mukhtar';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import TreeIcon from '@/components/TreeIcon';
import WordSheet from '@/components/WordSheet';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import LitAyat from '@/components/quran/text/LitAyat';
import { FEATURE_ICON } from '@/components/featureIcons';
import { surahName } from '@/lib/compare';
import { GROUP_MAX, searchApp, warmSearch, type AppGroup as SearchGroup, type AppHit as SearchHit, type AppKind as SearchKind } from '@/lib/searchAll';
import { openDhikr } from '@/lib/adhkar';
import { bookState, useBooks } from '@/lib/books';
import { dhikrById, dhikrSaying } from '@shared/adhkar';
import { tuhfaHalves, tuhfaVerse } from '@shared/tajwid/tuhfaText';
import { openIntent as go, openMushaf, openProphetStory, goTo } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { useAfter } from '@/lib/hooks/useAfter';
import { useDebounced } from '@/lib/hooks/useDebounced';

export const GROUP_SHOWN = 3;

export const GROUPS: Record<SearchKind, { title: string; Icon: (props: LucideProps) => React.ReactNode }> = {
  surah: { title: 'السور', Icon: List },
  ayah: { title: 'الآيات', Icon: FEATURE_ICON.mushaf },
  word: { title: 'الألفاظ', Icon: TextSearch },
  tree: { title: 'المتشابهات', Icon: TreeIcon },
  compare: { title: 'المقارنة', Icon: ArrowLeftRight },
  event: { title: 'قصص الأنبياء', Icon: History },
  sira: { title: 'قصص السيرة', Icon: ScrollText },
  person: { title: 'التراجم', Icon: FEATURE_ICON.person },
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

function HitRow({ hit, palette, onWord, onPick }: { hit: SearchHit; palette: Palette; onWord: (id: number) => void; onPick?: () => void }) {
  const act = (run: () => void) => () => { onPick?.(); run(); };
  const row = { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 6, paddingVertical: 6, borderBottomWidth: 1, borderColor: `${palette.rule}60` } as const;
  const pressed = (on: boolean) => (on ? { backgroundColor: palette.paperDeep } : null);
  switch (hit.kind) {
    case 'surah':
      return (
        <Pressable onPress={act(() => openMushaf(`${hit.number}:1`))} accessibilityRole="link" style={({ pressed: on }) => [row, pressed(on)]}>
          <Text style={{ width: 30, color: palette.muted, fontSize: 13, textAlign: 'center' }}>{num(hit.number)}</Text>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{hit.name}</Text>
        </Pressable>
      );
    case 'ayah':
      return (
        <Card palette={palette} pad={[8, 12]} onPress={act(() => openMushaf(hit.key))} accessibilityRole="link" accessibilityLabel={ayahLabel(hit.key)} style={{ marginBottom: 8 }}>
          <LitAyat ayat={[{ key: hit.key, words: hit.words, lit: [[hit.from, hit.to]], number: Number(hit.key.split(':')[1]) }]} menu={hit.key} palette={palette} />
          <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{ayahLabel(hit.key)}</Text>
        </Card>
      );
    case 'word':
      return (
        <Pressable onPress={act(() => onWord(hit.id))} accessibilityRole="button" accessibilityLabel={`${hit.name}، ${num(hit.count)} مرة`} style={({ pressed: on }) => [row, pressed(on)]}>
          <QuranWord look={{ color: palette.ink }} place={{ flex: 1, textAlign: 'right' }}>{hit.name}</QuranWord>
          <Text style={{ color: palette.accent, fontSize: 16 }}>{num(hit.count)}</Text>
        </Pressable>
      );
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
    case 'event': case 'sira':
      return (
        <Pressable accessibilityRole="link" style={({ pressed: on }) => [row, pressed(on)]} onPress={act(() => (hit.kind === 'event'
          ? openProphetStory(hit.slug, hit.event)
          : goTo(hit.slug ? { pathname: '/story', params: { slug: hit.slug } } : { pathname: '/stories', params: { chapter: hit.chapter! } })))}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 16, textAlign: 'right' }}>{hit.title}</Text>
          <Text style={{ color: palette.muted, fontSize: 13 }}>{hit.kind === 'event' ? hit.prophet : hit.chapter ? 'باب' : ''}</Text>
        </Pressable>
      );
    case 'person': case 'battle':
      return (
        <TapRow role="link" label={hit.name} style={row} onPress={act(() => goTo({ pathname: hit.kind === 'person' ? '/person' : '/battle', params: { slug: hit.slug } }))}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{hit.name}</Text>
          {hit.line ? <Text numberOfLines={1} style={{ flexShrink: 1, maxWidth: '50%', color: palette.muted, fontSize: 13, textAlign: 'left' }}>{hit.line}</Text> : null}
        </TapRow>
      );
    case 'hadith':
      return (
        <TapRow role="link" style={row} onPress={act(() => goTo(hit.book === 'forty'
          ? { pathname: '/hadith-forty', params: { n: String(hit.n) } }
          : hit.n ? { pathname: '/hadith-sahih', params: { book: hit.book, n: String(hit.n) } } : { pathname: '/hadith-kitab', params: { book: hit.book, kitab: String(hit.kitab) } }))}>
          <View style={{ flex: 1, gap: 2 }}>
            {hit.title ? <Preserved passage={hit.title} quran={palette.quote} lines={2} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }} /> : null}
            <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{hit.place}</Text>
          </View>
        </TapRow>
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
    case 'balagha': case 'mustalah': case 'opening': case 'oath': case 'scene': {
      const [title, line, open] = hit.kind === 'balagha' ? [hit.title, '', () => goTo({ pathname: '/term', params: { name: hit.name } })]
        : hit.kind === 'mustalah' ? [hit.name, '', () => goTo({ pathname: '/hadith-terms', params: { term: hit.name } })]
          : hit.kind === 'opening' ? [hit.title, hit.label, () => goTo({ pathname: '/openings', params: { at: hit.id } })]
            : hit.kind === 'oath' ? [hit.place, hit.by, () => goTo({ pathname: '/oaths', params: { at: hit.id } })]
              : [hit.name, '', () => router.push({ pathname: '/scene', params: { id: hit.id } })];
      return (
        <TapRow role="link" label={title} style={row} onPress={act(open)}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{title}</Text>
          {line ? <Text numberOfLines={1} style={{ flexShrink: 1, maxWidth: '50%', color: palette.muted, fontSize: 13, textAlign: 'left' }}>{line}</Text> : null}
        </TapRow>
      );
    }
    case 'qiraat':
      return (
        <TapRow role="link" label={`${hit.words.map(word => word.text).join(' ')}، ${ayahLabel(hit.key)}`} style={row} onPress={act(() => goTo({ pathname: '/qiraat', params: { ayah: hit.key } }))}>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {hit.words.map((word, i) => <QuranWord key={i} look={{ color: word.hafs ? palette.ink : palette.accent }}>{word.text}</QuranWord>)}
          </View>
          <Text style={{ color: palette.muted, fontSize: 13 }}>{ayahLabel(hit.key)}</Text>
        </TapRow>
      );
    case 'lexicon':
      return (
        <TapRow role="link" style={row} onPress={act(() => goTo({ pathname: '/lexicon-entry', params: { at: String(hit.at) } }))}>
          <View style={{ flex: 1 }}>
            <Preserved passage={mukhtarHead(hit.at)} quran={palette.quote} style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right', writingDirection: 'rtl' }} />
          </View>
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

const hitKey = (hit: SearchHit) => {
  switch (hit.kind) {
    case 'surah': return `s${hit.number}`;
    case 'ayah': case 'note': return `${hit.kind}${hit.key}`;
    case 'word': return `w${hit.id}`;
    case 'tree': return `t${hit.id}`;
    case 'compare': return `c${hit.a}:${hit.b}`;
    case 'event': return `e${hit.slug}${hit.event}`;
    case 'sira': return `q${hit.slug ?? hit.chapter}`;
    case 'tuhfa': return `v${hit.verse}`;
    case 'adhkar': return `d${hit.id}`;
    case 'person': return `p${hit.slug}`;
    case 'battle': return `b${hit.slug}`;
    case 'hadith': return `h${hit.book}${hit.n}:${hit.kitab ?? ''}:${hit.bab ?? ''}`;
    case 'balagha': return `g${hit.name}`;
    case 'mustalah': return `m${hit.name}`;
    case 'qiraat': return `r${hit.key}`;
    case 'opening': return `o${hit.id}`;
    case 'oath': return `a${hit.id}`;
    case 'scene': return `x${hit.id}`;
    case 'lexicon': return `l${hit.at}`;
  }
};

export function useAppSearch(query: string, keep?: (kind: SearchKind) => boolean) {
  useAfter(400, warmSearch);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  useBooks();
  const lexicon = bookState('mukhtar') === 'on';
  const typed = query.trim();
  const settled = useDebounced(typed, 150);
  const found = useMemo<{ query: string; groups: SearchGroup[]; notes: typeof notes }>(() => {
    if (!settled) return { query: '', groups: [], notes };
    return { query: settled, groups: searchApp(settled, kind => (kind !== 'lexicon' || lexicon) && (!keep || keep(kind))), notes };
  }, [settled, keep, notes, lexicon]);
  if (!typed) return { found: { query: '', groups: [], notes }, waiting: false };
  return { found, waiting: typed !== found.query };
}

export function SearchResults({ groups, open, onOpen, onPick, palette }: {
  groups: SearchGroup[]; open: SearchKind | null; onOpen: (kind: SearchKind | null) => void; onPick?: () => void; palette: Palette;
}) {
  const [word, setWord] = useState<number[] | null>(null);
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
                <Icon size={20} color={palette.accent} />
                <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700' }}>{title}</Text>
              </View>
              {open ? <ChevronDown size={22} color={palette.accent} /> : more ? <ChevronLeft size={22} color={palette.accent} /> : null}
            </Pressable>
            {shown.map(hit => <HitRow key={hitKey(hit)} hit={hit} palette={palette} onWord={id => setWord([id])} onPick={onPick} />)}
            {open && group.hits.length > GROUP_MAX && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'center', marginTop: 6 }}>{`أول ${num(GROUP_MAX)} نتيجة، زد كلمة لتضييق البحث.`}</Text>}
          </View>
        );
      })}
      <WordSheet lemmas={word} onClose={() => setWord(null)} palette={palette} />
    </>
  );
}
