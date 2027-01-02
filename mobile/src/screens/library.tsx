import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { FlatList, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { House, NotebookPen } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import BarStrip from '@/ui/BarStrip';
import PageHead from '@/ui/PageHead';
import Parted from '@/ui/Parted';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Tabs from '@/ui/Tabs';
import { useSwitchIn } from '@/ui/switchIn';
import Chip from '@/ui/Chip';
import RowScroll from '@/ui/RowScroll';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { appScroll } from '@/lib/chrome';
import { useCarried } from '@/lib/hooks/useCarried';
import { openMushaf, goTo } from '@/lib/ways';
import { markAyah, mostForgotten, readAyahMarks, subscribeAyahMarks } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { searchPattern } from '@shared/bookReader';
import { journalRows, juzRow, newestRows, type JournalEntry, type JournalKind, type JournalRow } from '@shared/journal';
import { groupsPresent, SAVED_GROUP_NAME, savedGroup, type SavedGroup } from '@shared/savedGroups';
import { JUZ_STARTS } from '@shared/quran/juz';
import { surahName } from '@shared/quran/surahNames';
import { dayDigits } from '@shared/prayer';
import { ayahText } from '@/lib/mushaf';
import { NOTE_LABEL, ShelfCard, ShelfHead, useHomeCards } from '@/components/HomeCards';
import { FEATURE_ICON } from '@/components/featureIcons';
import { ForgottenPost, SavedFeedCard, SavedPairPost, SavedTreePost } from '@/components/HomeFeed';
import type { SavedCard } from '@/lib/home';
import { type Palette } from '@/lib/theme';
import Empty from '@/ui/Empty';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { SECTION_LINE } from '@/lib/sectionLines';

type Tab = 'all' | 'saved' | 'forgotten' | 'notes';
const TABS: { key: Tab; label: string }[] = [{ key: 'all', label: 'الكل' }, { key: 'saved', label: 'المحفوظات' }, { key: 'forgotten', label: 'ما نسيته' }, { key: 'notes', label: 'تأملاتي' }];
const TAB_KIND: Record<Exclude<Tab, 'all'>, JournalKind> = { saved: 'saved', forgotten: 'forgotten', notes: 'note' };
const SEARCH = 'ابحث في مدونتي';

const SINCE_DATES = Date.UTC(2020, 0, 1);
const day = (at: number) => (at >= SINCE_DATES ? new Date(at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) : '');
const headLine = (entry: JournalEntry, group: SavedGroup) => {
  const when = day(entry.at);
  if (entry.kind === 'note') return when ? `تأملي، كتبته يوم ${when}` : 'تأملي';
  const { one, feminine } = SAVED_GROUP_NAME[group];
  const kept = feminine ? 'محفوظة' : 'محفوظ';
  return `${one}، ${when ? `${kept} ${when}` : kept}`;
};

type Forgotten = { key: string; at: number };

function keepOrder(kept: readonly Forgotten[], due: ReturnType<typeof readAyahMarks>): Forgotten[] {
  const first = new Map<string, Forgotten>();
  for (const key of mostForgotten(due)) {
    const ayah = markAyah(key);
    first.set(ayah, { key: first.get(ayah)?.key ?? key, at: Math.max(first.get(ayah)?.at ?? 0, due[key].at) });
  }
  const next = kept.map(item => ({ key: item.key, at: first.get(markAyah(item.key))?.at ?? item.at }));
  for (const [ayah, mark] of first) if (!next.some(item => markAyah(item.key) === ayah)) next.push(mark);
  return next;
}

function useForgottenAyat() {
  const due = useSyncExternalStore(subscribeAyahMarks, readAyahMarks);
  return useCarried([due], (previous?: Forgotten[]) => keepOrder(previous ?? [], due));
}

function JuzStrip({ rows, title, onJuz, palette }: { rows: readonly JournalRow[]; title?: string; onJuz: (juz: number) => void; palette: Palette }) {
  const [picked, setPicked] = useState<number | null>(null);
  const counts = JUZ_STARTS.map(() => 0);
  for (const row of rows) if (row.row === 'entry' && row.juz) counts[row.juz - 1]++;
  if (counts.every(count => count === 0)) return null;
  return (
    <BarStrip title={title} counts={counts} picked={picked} onPick={setPicked} onLift={i => { setPicked(null); onJuz(i + 1); }} height={56} holdScroll={false}
      name={i => `الجزء ${dayDigits(i + 1)}`} ends={['الجزء ١', 'الجزء ٣٠']} note={`كل خطّ جزء، طوله على قدر ${title ? 'ما نسيت' : 'آياتك'} فيه. المسه تنتقل إليه.`} label="الأجزاء، المس واسحب ثم ارفع إصبعك" palette={palette} />
  );
}

const SurahHead = ({ surah, palette }: { surah: number; palette: Palette }) => (
  <View accessibilityRole="header" style={{ alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: palette.rule }}>
    <Text style={{ color: palette.ink, fontSize: 18 }}>سورة {surahName(surah)}</Text>
  </View>
);

export default function LibraryScreen() {
  const { palette, onScroll, atHead } = usePicturePage('saved');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(TABS.some(item => item.key === params.tab) ? params.tab as Tab : 'all');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<SavedGroup | null>(null);
  const { cards, noteCards, savedItems, noteItems, openOf, openAyah, menus } = useHomeCards(palette);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const forgotten = useForgottenAyat();
  const list = useRef<FlatList<JournalRow>>(null);
  const switchIn = useSwitchIn(tab, TABS.map(each => each.key));

  const { rows, byId, groups, group } = useMemo(() => {
    const byId = new Map<string, { card?: SavedCard; text: string; group: SavedGroup }>();
    const entries: JournalEntry[] = [];
    for (const card of cards) {
      const reference = card.references[0];
      const saved = bookmarks.find(item => item.id === card.id);
      entries.push({ id: `saved:${card.id}`, kind: 'saved', at: saved?.savedAt ?? 0, ayah: reference ? `${reference.surah}:${reference.ayat[0]}` : undefined });
      byId.set(`saved:${card.id}`, { card, text: card.text, group: savedGroup(card.id, card.kind) });
    }
    for (const card of noteCards) {
      entries.push({ id: `note:${card.id}`, kind: 'note', at: notes[card.id]?.at ?? 0, ayah: card.id });
      byId.set(`note:${card.id}`, { card, text: card.text, group: 'ayat' });
    }
    for (const mark of forgotten) {
      entries.push({ id: `forgotten:${mark.key}`, kind: 'forgotten', at: mark.at, ayah: markAyah(mark.key) });
      byId.set(`forgotten:${mark.key}`, { text: '', group: 'ayat' });
    }
    const pattern = searchPattern(query);
    const found = (entry: JournalEntry) => {
      if (!pattern) return true;
      const said = [byId.get(entry.id)?.text, entry.ayah && ayahText(entry.ayah), entry.ayah && surahName(Number(entry.ayah.split(':')[0]))].filter(Boolean).join(' ');
      return new RegExp(pattern.source).test(said);
    };
    const inTab = entries.filter(entry => (tab === 'all' || entry.kind === TAB_KIND[tab]) && found(entry));
    const groupOf = (entry: JournalEntry) => byId.get(entry.id)!.group;
    const groups = groupsPresent(inTab.map(groupOf));
    const group = groups.length > 1 ? (picked && groups.includes(picked) ? picked : null) : groups[0] ?? null;
    const shown = group ? inTab.filter(entry => groupOf(entry) === group) : inTab;
    return { rows: group === 'ayat' ? journalRows(shown) : newestRows(shown), byId, groups, group };
  }, [cards, noteCards, forgotten, bookmarks, notes, tab, query, picked]);

  const retry = useLater();
  useOnChange([rows], retry.cancel);
  const toJuz = (juz: number) => {
    const index = juzRow(rows, juz);
    if (index >= 0) appScroll(() => list.current?.scrollToIndex({ index, viewPosition: 0, viewOffset: topSpace }), true);
  };

  const entryCard = (entry: JournalEntry) => {
    const id = entry.id.slice(entry.id.indexOf(':') + 1);
    const card = byId.get(entry.id)?.card;
    if (entry.kind === 'forgotten') return <ForgottenPost ayah={id} due underSurah palette={palette} head={{ onPress: () => openMushaf(markAyah(id)), label: 'افتح الآية في المصحف' }} />;
    if (!card) return null;
    if (entry.kind === 'note') return <ShelfCard note card={card} palette={palette} Icon={NotebookPen} label={NOTE_LABEL} items={noteItems(card)} open={openAyah(card)} />;
    if (card.kind === 'card') return <SavedFeedCard id={card.id} palette={palette} />;
    const shelf = <ShelfCard card={card} palette={palette} items={savedItems(card)} open={openOf(card)} />;
    if (card.kind === 'tree') return <SavedTreePost id={card.id} head={<ShelfHead card={card} palette={palette} />} fallback={shelf} palette={palette} />;
    if (card.kind === 'compare' && card.open?.tab === 'compare' && card.open.lead !== undefined) {
      const { lead, other = lead } = card.open;
      return <SavedPairPost id={card.id} lead={lead} other={other} head={<ShelfHead card={card} palette={palette} />} fallback={shelf} palette={palette} />;
    }
    return shelf;
  };

  const empty = query ? 'لا شيء في مدونتك بهذا.' : tab === 'forgotten' ? 'لا آيات منسية. اضغط مطولًا على آية نسيتها في المصحف، ثم «نسيت»، لتجدها هنا.' : tab === 'notes' ? 'لا تأملات بعد. اضغط مطولًا على آية في المصحف لتكتب تأملك.'
    : 'لا شيء في مدونتك بعد. احفظ آية أو شجرة أو بطاقة مقارنة، أو أي بطاقة في الرئيسية بزر «احفظ» تحتها، لتجدها هنا.';
  const fills = query ? undefined : tab === 'forgotten' || tab === 'notes' ? { label: 'افتح المصحف', Icon: FEATURE_ICON.mushaf, onPress: () => goTo('/read') } : { label: 'تصفّح الرئيسية', Icon: House, onPress: () => goTo('/') };

  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} search={{ value: query, onChangeText: setQuery, placeholder: SEARCH, label: SEARCH }} />
      <FlatList ref={list} data={rows} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        keyExtractor={row => `${tab}|${row.row === 'entry' ? row.entry.id : row.row === 'surah' ? `surah:${row.surah}` : 'others'}`}
        contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom + 16, gap: 12 }}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          appScroll(() => list.current?.scrollToOffset({ offset: index * averageItemLength }), true);
          retry.after(300, () => appScroll(() => list.current?.scrollToIndex({ index, viewPosition: 0, viewOffset: topSpace }), true));
        }}
        ListHeaderComponent={<View style={{ gap: 14, marginBottom: 4 }}>
          <PageHead art="saved" title="مدونتي" line={tab === 'forgotten' ? SECTION_LINE.forgotten : SECTION_LINE.saved} palette={palette} />
          <Tabs options={TABS} value={tab} onChange={setTab} label="ما يُعرض" palette={palette} fill />
          {groups.length > 1 && (
            <RowScroll>
              <Chip label="الكل" role="radio" on={!group} onPress={() => setPicked(null)} palette={palette} />
              {groups.map(each => <Chip key={each} label={SAVED_GROUP_NAME[each].many} role="radio" on={group === each} onPress={() => setPicked(each)} palette={palette} />)}
            </RowScroll>
          )}
          {group === 'ayat' && <JuzStrip rows={rows} title={tab === 'forgotten' ? 'أين نسيت في المصحف' : undefined} onJuz={toJuz} palette={palette} />}
        </View>}
        renderItem={({ item: row, index }) => <Animated.View entering={switchIn}>{row.row === 'surah'
          ? <SurahHead surah={row.surah} palette={palette} />
          : row.row === 'others'
          ? <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, marginTop: 8 }}>خارج المصحف</Text>
          : <Parted gap={6} line={index > 0 && rows[index - 1].row === 'entry'}>
            {row.entry.kind !== 'forgotten' && <Text style={{ color: palette.muted, fontSize: 13 }}>{headLine(row.entry, byId.get(row.entry.id)!.group)}</Text>}
            {entryCard(row.entry)}
          </Parted>}</Animated.View>}
        ListEmptyComponent={<Animated.View key={tab} entering={switchIn}><Empty palette={palette} text={empty} next={fills} /></Animated.View>} />
      {menus}
    </PicturePage>
  );
}
