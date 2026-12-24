import { useCallback, useState, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { List } from 'lucide-react-native';
import { continuePage, readFasilas, serverFasilas, subscribeFasilas } from '@shared/readingMarks';
import { num } from '@shared/quran/arabicNumber';
import { juzName } from '@shared/quran/mushafMarks';
import { surahName } from '@shared/quran/surahNames';
import { firstAyahOfPage, pageData, PAGES } from '@/lib/mushaf';
import { isNumberIn, isRecord, readJson } from '@/lib/storage';
import { openIntent } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import Button from '@/ui/Button';
import PictureLink from '@/ui/PictureLink';
import { FEATURE_ICON } from '@/components/featureIcons';
import { IndexSheet, type Jump } from '@/components/ReaderSheets';

export const lastPage = () => { const place = readJson('reader-place', isRecord); return isNumberIn(1, PAGES)(place?.page) ? Math.round(place.page) : 1; };

export function useReadingPlace() {
  const [last, setLast] = useState(lastPage);
  useFocusEffect(useCallback(() => { setLast(lastPage()); }, []));
  return continuePage(useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas), last);
}

export default function MushafCard({ palette }: { palette: Palette }) {
  const { page, fasila } = useReadingPlace();
  const key = (fasila && readFasilas().quran?.key) || firstAyahOfPage(page);
  const [surah, ayah] = key.split(':').map(Number);
  const where = `الجزء ${juzName(pageData(page).juz)} · ص\u00a0${num(page)}`;
  const started = fasila || page > 1;
  const read = () => openIntent({ tab: 'read', page });
  const [indexOpen, setIndexOpen] = useState(false);
  const jump = (to: Jump) => { setIndexOpen(false); openIntent({ tab: 'read', page: to.page, ...(to.mark ? { at: to.key } : {}) }); };
  const reading = started ? 'تابع القراءة' : 'ابدأ القراءة';
  return (
    <View style={{ gap: 4 }}>
      <PictureLink Icon={FEATURE_ICON.mushaf} art="mushaf" title={surahName(surah)} sub={`الآية ${num(ayah)} · ${where}`}
        label="المصحف" hint={`${reading}: سورة ${surahName(surah)}، الآية ${num(ayah)}، ${where}`} onPress={read} palette={palette} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Button label={reading} onPress={read} /></View>
        <View style={{ flex: 1 }}><Button label="الفهرس" Icon={List} accessibilityLabel="فهرس المصحف" onPress={() => setIndexOpen(true)} /></View>
      </View>
      <IndexSheet open={indexOpen} onClose={() => setIndexOpen(false)} onJump={jump} palette={palette} page={page} />
    </View>
  );
}
