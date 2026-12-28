import { FlatList, View } from 'react-native';
import Sheet from '@/ui/Sheet';
import Card from '@/ui/Card';
import LoadingDots from '@/ui/LoadingDots';
import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { placesCount } from '@shared/quran/mutashabih/surahIndex';
import type { Palette } from '@/lib/theme';

const COLUMNS = 3;
const CELL = 64;

export default function SurahPickSheet({ open, counts, picked, onPick, onClose, palette }: {
  open: boolean; counts: number[] | null; picked?: number; onPick: (surah: number) => void; onClose: () => void; palette: Palette;
}) {
  const surahs = (counts ?? []).map((count, at) => ({ surah: at + 1, count }));
  const row = picked ? Math.floor((picked - 1) / COLUMNS) : 0;
  return (
    <Sheet open={open} onClose={onClose} palette={palette} tall title="اختر السورة">
      {counts ? <FlatList data={surahs} numColumns={COLUMNS} keyExtractor={each => String(each.surah)} initialNumToRender={15}
        getItemLayout={(_, at) => ({ length: CELL + 6, offset: (CELL + 6) * at, index: at })}
        initialScrollIndex={Math.max(0, row - 2)} onScrollToIndexFailed={() => {}}
        contentContainerStyle={{ paddingHorizontal: 13, paddingBottom: 24 }}
        renderItem={({ item }) => {
          const on = item.surah === picked;
          const empty = !item.count;
          return (
            <View style={{ width: `${100 / COLUMNS}%`, padding: 3 }}>
              <Card palette={palette} pad={[4, 6]} picked={on} faded={empty} onPress={empty ? undefined : () => onPick(item.surah)}
                accessibilityRole="button" accessibilityState={{ selected: on, disabled: empty }}
                accessibilityLabel={`${num(item.surah)} سورة ${surahName(item.surah)}، ${empty ? 'لا مواضع' : placesCount(item.count)}`}
                style={{ height: CELL, alignItems: 'center', justifyContent: 'center' }}>
                <Text numberOfLines={1} style={{ color: palette.ink, fontWeight: on ? '700' : 'normal', fontSize: 16 }}>
                  <Text style={{ color: palette.muted, fontSize: 12 }}>{`${num(item.surah)} `}</Text>{surahName(item.surah)}
                </Text>
                <Text style={{ color: palette.muted, fontSize: 12 }}>{empty ? 'لا مواضع' : placesCount(item.count)}</Text>
              </Card>
            </View>
          );
        }} /> : <LoadingDots />}
    </Sheet>
  );
}
