import { useMemo, useState, useSyncExternalStore } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { Text } from '@/ui/Text';
import { ayatCount, num } from '@shared/quran/arabicNumber';
import { juzGroups, matchesSurah, parseReference, type IndexSurah } from '@shared/quran/juzIndex';
import { searchAyat, searchable, type AyahSearch } from '@shared/quran/ayahSearch';
import { corpusIndex as ayahIndex } from '@shared/quran/corpusIndex';
import { GESTURES, MODE_ACTIONS, readGestures, serverGestures, setGesture, subscribeGestures, type Gesture, type GestureAction, type ReaderMode } from '@shared/readerGestures';
import Sheet from '@/ui/Sheet';
import { pageOfAyah, surahs } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import { quranText } from '@/lib/quranText';
import { surahName } from '@shared/quran/surahNames';
import Tabs from '@/ui/Tabs';
import Chip from '@/ui/Chip';
import { SearchField } from '@/ui/Field';
import Empty from '@/ui/Empty';
import { hereRow } from '@/ui/hereRow';
import { useDebounced } from '@/lib/hooks/useDebounced';
import { readFasilas, serverFasilas, subscribeFasilas } from '@shared/readingMarks';
import IconButton from '@/ui/IconButton';
import FasilaIcon from './FasilaIcon';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';

export type Jump = { page: number; key: string; mark: boolean; through?: string };

const name = (surah: { number: number }) => surahName(surah.number);
const ayahPlace = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return `${surahName(surah)} ${num(ayah)}`; };
const join = (words: string[]) => words.map(word => `${quranText(word)} `).join('');
const JUZ_ROW = 48;
const SURAH_ROW = 44;


type Row =
  | { kind: 'juz'; juz: number; page: number; key: string }
  | { kind: 'surah'; number: number; name: string; from: number; page: number }
  | { kind: 'count'; count: number }
  | { kind: 'ayah'; key: string; page: number; words: string[]; from: number; to: number };

export function IndexSheet({ open, onClose, onJump, palette, page, recite, query: asked }: {
  open: boolean;
  query?: string | null;
  page: number;
  onClose: () => void;
  onJump: (jump: Jump) => void;
  palette: Palette;
  recite?: boolean;
}) {
  const [query, setQuery] = useState('');
  useAdjustOn([open, asked], () => { if (open && asked) setQuery(asked); });
  const groups = useMemo(() => juzGroups(surahs), []);
  const reference = parseReference(query, surahs);
  const words = !reference && searchable(query) ? query.trim() : '';
  const settled = useDebounced(words, 150);
  const found = useMemo<AyahSearch | null>(() => (settled && settled === words ? searchAyat(ayahIndex(), words, Infinity) : null), [settled, words]);

  const rows = useMemo<Row[]>(() => {
    const keep = (surah: IndexSurah) => (reference ? surah.number === reference.surah.number : !query.trim() || matchesSurah(surah, query));
    const list: Row[] = groups.flatMap(group => {
      const entries = group.entries.filter(entry => keep(entry.surah));
      if (!entries.length) return [];
      return [
        { kind: 'juz', juz: group.juz, page: group.page, key: `${group.surah}:${group.ayah}` } as Row,
        ...entries.map(entry => ({ kind: 'surah', number: entry.surah.number, name: name(entry.surah), from: entry.from, page: entry.page }) as Row),
      ];
    });
    if (!found?.hits.length) return list;
    return [...list, { kind: 'count', count: found.total }, ...found.hits.map((hit): Row => ({ kind: 'ayah', key: hit.key, page: pageOfAyah(hit.key) ?? hit.page, words: hit.words, from: hit.from, to: hit.to }))];
  }, [groups, query, reference, found]);

  const plain = !rows.some(row => row.kind === 'ayah');
  const here = useMemo(() => {
    let at = -1;
    rows.forEach((row, index) => { if (row.kind === 'surah' && row.page <= page) at = index; });
    return at;
  }, [rows, page]);
  const offsets = useMemo(() => rows.reduce<number[]>((tops, row) => {
    tops.push(tops[tops.length - 1] + (row.kind === 'juz' ? JUZ_ROW : SURAH_ROW));
    return tops;
  }, [0]), [rows]);
  const start = plain && !query.trim() && here > 0 ? Math.max(0, here - 2) : 0;

  const fasila = useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas).quran;
  const away = !recite && fasila && fasila.page !== page ? fasila : null;
  const go = (jump: Jump) => { onJump(jump); onClose(); };
  const button = { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: palette.rule, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 } as const;
  return (
    <Sheet open={open} onClose={onClose} palette={palette} tall>
      <View style={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>
        {recite && <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 22 }}>اختر سورة أو جزءًا أو آية. تُخفى الآيات في مواضعها من الصفحة، وتُظهر كل لمسة الآية التالية.</Text>}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <SearchField style={{ flex: 1 }} value={query} onChangeText={setQuery} placeholder="سورة، أو آية برقمها (٢:٢٥٥) أو بكلماتها" label="ابحث عن سورة أو آية" palette={palette}
            onSubmitEditing={() => reference && go({ page: pageOfAyah(`${reference.surah.number}:${reference.ayah}`) ?? 1, key: `${reference.surah.number}:${reference.ayah}`, mark: true })} />
          {away && <IconButton name="فاصلتك" Icon={FasilaIcon} label={`عد إلى فاصلتك، ${ayahPlace(away.key)}`} tone="ink" onPress={() => go({ page: away.page, key: away.key, mark: false })}
            render={shown => <FasilaIcon size={shown.size} color={palette.accent} filled />} />}
        </View>
        {reference && (
          <Pressable style={[button, { alignSelf: 'flex-start' }]} accessibilityRole="button"
            onPress={() => go({ page: pageOfAyah(`${reference.surah.number}:${reference.ayah}`) ?? 1, key: `${reference.surah.number}:${reference.ayah}`, mark: true })}>
            <Text style={{ color: palette.ink, fontSize: 16 }}>افتح {name(reference.surah)} {num(reference.ayah)}</Text>
          </Pressable>
        )}
        {query.trim() && rows.length === 0 && (!words || found) && <Empty text="لا توجد سورة ولا آية بهذا النص." palette={palette} />}
      </View>
      <FlatList data={rows} keyExtractor={row => (row.kind === 'count' ? row.kind : row.kind === 'juz' ? `j${row.juz}` : row.kind === 'surah' ? `s${row.number}-${row.from}` : `a${row.key}`)}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" initialNumToRender={30} style={{ flex: 1 }}
        initialScrollIndex={start || undefined}
        getItemLayout={plain ? (_, index) => ({ length: rows[index]?.kind === 'juz' ? JUZ_ROW : SURAH_ROW, offset: offsets[index] ?? 0, index }) : undefined}
        renderItem={({ item: row, index }) => {
          if (row.kind === 'juz') return (
            <Pressable onPress={() => go({ page: row.page, key: row.key, mark: false })} accessibilityRole="link"
              style={{ height: JUZ_ROW, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderColor: palette.rule, paddingHorizontal: 16, paddingBottom: 4 }}>
              <Text style={{ color: palette.ink, fontSize: 19 }}>الجزء {num(row.juz)}</Text>
            </Pressable>
          );
          if (row.kind === 'surah') {
            const mark = hereRow(palette, index === here && !query.trim(), { padding: 16, label: `${surahName(row.number)}${row.from > 1 ? ` من الآية ${num(row.from)}` : ''}، ص ${num(row.page)}` });
            return (
            <Pressable onPress={() => go({ page: row.page, key: `${row.number}:${row.from}`, mark: false })} accessibilityRole="link" accessibilityLabel={mark.accessibilityLabel}
              style={[{ height: SURAH_ROW, flexDirection: 'row', alignItems: 'center', gap: 8 }, mark.style]}>
              <Text style={{ width: 30, color: palette.ink, fontSize: 13 }}>{num(row.number)}</Text>
              <Text style={{ color: palette.ink, fontSize: 17 }}>{surahName(row.number)}</Text>
              {row.from > 1 && <Text style={{ color: palette.muted, fontSize: 13 }}>من الآية {num(row.from)}</Text>}
              <View style={{ flex: 1 }} />
              <Text style={{ color: palette.muted, fontSize: 13 }}>ص {num(row.page)}</Text>
            </Pressable>
            );
          }
          if (row.kind === 'count') return <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>{ayatCount(row.count)}</Text>;
          const [surah, ayah] = row.key.split(':').map(Number);
          return (
            <Pressable onPress={() => go({ page: row.page, key: row.key, mark: true })} accessibilityRole="link"
              style={{ paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderColor: palette.rule, gap: 2 }}>
              <Text style={{ color: palette.ink, fontSize: 13 }}>{name(surahs[surah - 1])} {num(ayah)}</Text>
              <AyahFlow color={palette.ink} menu={false}>
                <AyahWords>{join(row.words.slice(0, row.from))}</AyahWords>
                <AyahWords lit>{join(row.words.slice(row.from, row.to + 1))}</AyahWords>
                <AyahWords>{join(row.words.slice(row.to + 1))}</AyahWords>
              </AyahFlow>
            </Pressable>
          );
        }} />
    </Sheet>
  );
}

const GESTURE_NAMES: Record<Gesture, string> = { tap: 'لمسة', double: 'لمستان', long: 'ضغطة مطوّلة' };
const ACTION_NAMES: Record<GestureAction, string> = {
  tools: 'إظهار الأدوات أو إخفاؤها',
  'next-ayah': 'إظهار الآية التالية',
  'next-word': 'إظهار الكلمة التالية',
  back: 'الرجوع خطوة',
  actions: 'أزرار الآية (نسيت، احفظ)',
  forgot: 'نسيت',
  save: 'حفظ الآية',
  none: 'لا شيء',
};

export function GestureSettings({ palette, mode: shownMode }: { palette: Palette; mode: ReaderMode }) {
  const gestures = useSyncExternalStore(subscribeGestures, readGestures, serverGestures);
  const [mode, setMode] = useState<ReaderMode>(shownMode);
  useAdjustOn([shownMode], () => setMode(shownMode));
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ color: palette.muted, fontSize: 14 }}>اللمسات في المصحف</Text>
      <Tabs options={[{ key: 'read', label: 'قراءة' }, { key: 'recite', label: 'تسميع' }] as const} value={mode} onChange={setMode} palette={palette} />
      {GESTURES.map(gesture => (
        <View key={gesture} style={{ gap: 6 }}>
          <Text style={{ color: palette.ink, fontSize: 15 }}>{GESTURE_NAMES[gesture]}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 8 }}>
            {MODE_ACTIONS[mode].map(action => {
              const on = gestures[mode][gesture] === action;
              return (
                <Chip key={action} role="radio" label={ACTION_NAMES[action]} on={on} onPress={() => setGesture(mode, gesture, action)} palette={palette} />
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
