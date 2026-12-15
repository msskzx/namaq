import { useCallback, useState, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { List } from 'lucide-react-native';
import { continuePage, readFasilas, serverFasilas, subscribeFasilas } from '@shared/readingMarks';
import { num } from '@shared/quran/arabicNumber';
import { juzName } from '@shared/quran/mushafMarks';
import { surahName } from '@shared/quran/surahNames';
import { sectionAt, surahTopicsOf, surahTopicsSource } from '@shared/quran/surahTopics';
import { firstAyahOfPage, pageData, PAGES } from '@/lib/mushaf';
import { isNumberIn, isRecord, readJson } from '@/lib/storage';
import { openIntent } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import SourceLine from '@/ui/SourceLine';
import { FEATURE_ICON } from '@/components/featureIcons';
import { IndexSheet, type Jump } from '@/components/ReaderSheets';

export const lastPage = () => { const place = readJson('reader-place', isRecord); return isNumberIn(1, PAGES)(place?.page) ? Math.round(place.page) : 1; };

export function useReadingPlace() {
  const [last, setLast] = useState(lastPage);
  useFocusEffect(useCallback(() => { setLast(lastPage()); }, []));
  return continuePage(useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas), last);
}

const topicAt = (surah: number, ayah: number) => {
  const topics = surahTopicsOf(surah);
  const at = topics ? sectionAt(surah, ayah) : -1;
  return topics && at >= 0 ? { title: topics.sections[at].title, source: surahTopicsSource(topics) } : null;
};

export default function MushafCard({ palette }: { palette: Palette }) {
  const { page, fasila } = useReadingPlace();
  const key = (fasila && readFasilas().quran?.key) || firstAyahOfPage(page);
  const [surah, ayah] = key.split(':').map(Number);
  const topic = topicAt(surah, ayah);
  const where = `الجزء ${juzName(pageData(page).juz)} · ص ${num(page)}`;
  const started = fasila || page > 1;
  const read = () => openIntent({ tab: 'read', page });
  const [indexOpen, setIndexOpen] = useState(false);
  const jump = (to: Jump) => { setIndexOpen(false); openIntent({ tab: 'read', page: to.page, ...(to.mark ? { at: to.key } : {}) }); };
  const Icon = FEATURE_ICON.mushaf;
  return (
    <View style={{ gap: 4 }}>
      <View>
        <Card palette={palette} pad={[14, 18]} gap={4} onPress={read} accessibilityRole="link" accessibilityLabel="المصحف"
        accessibilityHint={`${started ? 'تابع القراءة' : 'ابدأ القراءة'}: سورة ${surahName(surah)}، الآية ${num(ayah)}، ${where}`}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon size={20} color={palette.ink} strokeWidth={1.75} />
          <Text style={{ color: palette.muted, fontSize: 16 }}>المصحف</Text>
          <View style={{ flex: 1 }} />
          <Text style={{ color: palette.muted, fontSize: 15 }}>{where}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Text style={{ flexShrink: 1, color: palette.ink, fontSize: 42, lineHeight: 72 }}>{surahName(surah)}</Text>
          <Text style={{ color: palette.ink, fontSize: 20 }}>الآية {num(ayah)}</Text>
        </View>
        {topic && (
          <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 26, textAlign: 'right' }}>
            <Text style={{ color: palette.muted, fontSize: 14 }}>الموضوع  </Text>{topic.title}
          </Text>
        )}
        <View style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ color: palette.ink, fontSize: 17 }}>{started ? 'تابع القراءة' : 'ابدأ القراءة'}</Text>
        </View>
      </Card>
      <View style={{ position: 'absolute', left: 14, bottom: 14 }}>
        <Button pill label="الفهرس" Icon={List} accessibilityLabel="فهرس المصحف" onPress={() => setIndexOpen(true)} />
      </View>
    </View>
      {topic && <SourceLine sources={topic.source} palette={palette} />}
      <IndexSheet open={indexOpen} onClose={() => setIndexOpen(false)} onJump={jump} palette={palette} page={page} />
    </View>
  );
}
