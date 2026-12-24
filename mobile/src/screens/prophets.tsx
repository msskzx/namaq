import { useDeferredValue, useState } from 'react';
import { FlatList, View } from 'react-native';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import ChapterScene from '@/components/stories/ChapterScene';
import PictureBand from '@/components/prophets/PictureBand';
import { coverPicture } from '@/components/prophets/pictures';
import Empty from '@/ui/Empty';
import PictureCard from '@/ui/PictureCard';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePageWidth } from '@/ui/column';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { LAST_PROPHET, prophetLabel, prophetsNamed, shownProphets } from '@/lib/prophets';
import { pageWay, prophetWay } from '@/lib/ways';

const SEARCH = 'ابحث في قصص الأنبياء';
const REVELATION = 'مبعثه ﷺ';
const GAP = 12;

export default function ProphetsScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const width = (usePageWidth() - 32 - GAP) / 2;
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const found = typed ? prophetsNamed(typed) : shownProphets;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: SEARCH, label: SEARCH }} />
      <FlatList data={found} numColumns={2} keyExtractor={prophet => prophet.slug} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: 16, paddingTop: top + 16, paddingBottom: bottom, gap: GAP }} columnWrapperStyle={{ gap: GAP }}
        ListEmptyComponent={<Empty text="لا قصة فيها هذه الكلمات" palette={palette} />}
        renderItem={({ item: prophet }) => (prophet.slug === LAST_PROPHET
          ? <PictureCard way={pageWay('/stories')} picture={<ChapterScene chapter={REVELATION} />} label={prophetLabel(prophet)} line="قصص السيرة" palette={palette} width={width} />
          : <PictureCard way={prophetWay(prophet.slug)} picture={<PictureBand picture={coverPicture(prophet.slug)} shape={PICTURE_SHAPE} />} label={prophetLabel(prophet)} palette={palette} width={width} />)} />
    </View>
  );
}
