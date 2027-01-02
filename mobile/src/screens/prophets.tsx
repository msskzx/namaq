import { useDeferredValue, useState } from 'react';
import { FlatList, View } from 'react-native';
import { CHAPTER_PICTURE_FILES } from '@/components/stories/chapterPictureFiles';
import PictureBand from '@/components/prophets/PictureBand';
import { coverPicture } from '@/components/prophets/pictures';
import Empty from '@/ui/Empty';
import PictureDoor, { DOOR_GAP } from '@/ui/PictureDoor';
import PictureTile, { inRows, TILE_SHAPE, TileRow, useTileColumns } from '@/ui/PictureTile';
import { GuideDot } from '@/components/HubGuide';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';
import { CHAPTER_VEIL } from '@/lib/palette';
import { storyCover } from '@/lib/coverWords';
import { LAST_PROPHET, prophetsNamed, shownProphets, storyLabel } from '@/lib/prophets';
import { pageWay, prophetWay } from '@/lib/ways';

const SEARCH = 'ابحث في قصص الأنبياء';
const REVELATION = 'مبعثه ﷺ';

export default function ProphetsScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const found = typed ? prophetsNamed(typed) : shownProphets;
  const columns = useTileColumns();
  const last = found.find(({ slug }) => slug === LAST_PROPHET);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: SEARCH, label: SEARCH }} />
      <FlatList data={inRows(found.filter(prophet => prophet !== last), columns)} keyExtractor={([{ slug }]) => slug} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: PAGE_GUTTER, paddingTop: top, paddingBottom: bottom, gap: DOOR_GAP }}
        ListEmptyComponent={last ? undefined : <Empty text="لا قصة فيها هذه الكلمات" palette={palette} />}
        ListFooterComponent={last ? <PictureDoor way={pageWay('/stories')} tone={CHAPTER_VEIL[REVELATION]} picture={CHAPTER_PICTURE_FILES[REVELATION]} name={storyLabel(last)} line="قصص السيرة" /> : undefined}
        renderItem={({ item, index }) => (
          <TileRow>{item.map((prophet, i) => {
            const { over, name, main } = storyCover(prophet);
            const picture = coverPicture(prophet.slug);
            return <View key={prophet.slug}><PictureTile way={prophetWay(prophet.slug)} tone={picture.tone} picture={<PictureBand picture={picture} shape={TILE_SHAPE} low />} over={over} name={name} line={main} label={storyLabel(prophet)} />{index === 0 && i === 0 && <GuideDot step="prophet" at="middle" lights="down" />}</View>;
          })}</TileRow>
        )} />
    </View>
  );
}
