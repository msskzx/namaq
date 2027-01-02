import { useCallback, useState, useSyncExternalStore } from 'react';
import { useFocusEffect } from 'expo-router';
import { continuePage, readFasilas, readingPage, serverFasilas, subscribeFasilas } from '@shared/readingMarks';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { firstAyahOfPage, pageData, PAGES } from '@/lib/mushaf';
import { isNumberIn, isRecord, readJson } from '@/lib/storage';
import { openIntent } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import PictureLink from '@/ui/PictureLink';
import { FEATURE_ICON } from '@/components/featureIcons';

const isPage = isNumberIn(1, PAGES);
export const lastPage = () => {
  const place = readJson('reader-place', isRecord);
  return isPage(place?.page) ? Math.round(readingPage({ page: place.page, ...(isPage(place.reading) ? { reading: place.reading } : {}) })) : 1;
};

export function useReadingPlace() {
  const [last, setLast] = useState(lastPage);
  useFocusEffect(useCallback(() => { setLast(lastPage()); }, []));
  return continuePage(useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas), last);
}

export default function MushafCard({ palette }: { palette: Palette }) {
  const { page, fasila } = useReadingPlace();
  const key = (fasila && readFasilas().quran?.key) || firstAyahOfPage(page);
  const [surah, ayah] = key.split(':').map(Number);
  const where = `الجزء ${num(pageData(page).juz)}، ص\u00a0${num(page)}`;
  const started = fasila || page > 1;
  const read = () => openIntent({ tab: 'read', page });
  const reading = started ? 'تابع القراءة' : 'ابدأ القراءة';
  return (
    <PictureLink door Icon={FEATURE_ICON.mushaf} art="mushaf" title={surahName(surah)} sub={`المصحف، الآية ${num(ayah)}، ص\u00a0${num(page)}`}
      label="المصحف" hint={`${reading}: سورة ${surahName(surah)}، الآية ${num(ayah)}، ${where}`} onPress={read} palette={palette} />
  );
}
