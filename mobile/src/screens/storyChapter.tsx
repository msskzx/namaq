import { FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { chapterLine, storyLine } from '@shared/stories/pages';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import PageTitle from '@/ui/PageTitle';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { storyChapterOf } from '@/lib/stories';
import { back, openBattle, openStory } from '@/lib/ways';
import { FEATURE_ICON } from '@/components/featureIcons';
import ChapterScene from '@/components/stories/ChapterScene';

export default function StoryChapterScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const top = useTopBarSpace();
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const chapter = storyChapterOf(name);
  const battle = CHAPTER_BATTLE[name];
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {chapter && (
        <FlatList data={chapter.stories} keyExtractor={story => story.slug} onScroll={onScroll} scrollEventThrottle={16}
          contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}
          ListHeaderComponent={<>
            <View style={{ width: '100%', aspectRatio: PICTURE_SHAPE }}><ChapterScene chapter={name} /></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
              <View style={{ flex: 1 }}>
                <PageTitle text={name} />
                <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{chapterLine(chapter)}</Text>
              </View>
              {battle ? <Button label="صفحة الغزوة" Icon={FEATURE_ICON.battles} onPress={() => openBattle(battle)} /> : null}
            </View>
          </>}
          renderItem={({ item, index }) => {
            const line = storyLine(item, chapter);
            return (
              <TapRow onPress={() => openStory(item.slug)} role="link" style={{ alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 8 }}>
                <Ring size={36} palette={palette}><Text style={{ color: palette.muted, fontSize: 15 }}>{num(index + 1)}</Text></Ring>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{item.name}</Text>
                  {line ? <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
                </View>
              </TapRow>
            );
          }} />
      )}
    </View>
  );
}
