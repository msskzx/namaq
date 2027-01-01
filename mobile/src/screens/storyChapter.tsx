import { FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { chapterLine, storyLine } from '@shared/stories/pages';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import PageTitle from '@/ui/PageTitle';
import PrevNext from '@/ui/PrevNext';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { storyChapterList, storyChapterOf } from '@/lib/stories';
import { back, chapterWay, openBattle, openStory, replaceInTab } from '@/lib/ways';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useGuiding } from '@/lib/guides';
import { battleOf } from '@/lib/battles';
import { BattleReports } from '@/components/BattleView';
import { GuideDot, GuideLight } from '@/components/HubGuide';
import ChapterScene from '@/components/stories/ChapterScene';

const DOT_ROOM = 44;

export default function StoryChapterScreen() {
  const { palette, onScroll } = usePicturePage('stories');
  const bottom = useTabBarSpace();
  const top = useTopBarSpace();
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const guided = useGuiding('story');
  const chapter = storyChapterOf(name);
  const battle = CHAPTER_BATTLE[name];
  const told = battle ? battleOf(battle) : undefined;
  const step = (to: number, label: string) => {
    const other = storyChapterList()[to];
    return other ? { name: label, label: other.name, onPress: () => replaceInTab(chapterWay(other)) } : undefined;
  };
  const place = storyChapterList().findIndex(each => each.name === name);
  return (
    <PicturePage palette={palette} atHead={false}>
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
          ListFooterComponent={<View style={{ paddingHorizontal: 16, gap: 40 }}>{told ? <BattleReports battle={told} palette={palette} /> : null}<PrevNext before={step(place - 1, 'الباب السابق')} after={step(place + 1, 'الباب التالي')} /></View>}
          renderItem={({ item, index }) => {
            const line = storyLine(item, chapter);
            return (
              <View>
              <TapRow onPress={() => openStory(item.slug)} role="link" style={{ alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 8 }}>
                <Ring size={36} palette={palette}><Text style={{ color: palette.muted, fontSize: 15 }}>{num(index + 1)}</Text></Ring>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{item.name}</Text>
                  {line ? <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
                </View>
                {guided && index === 0 && <View style={{ width: DOT_ROOM, height: DOT_ROOM }}><GuideDot step="story" at="middle" lights="none" /></View>}
              </TapRow>
              {index === 0 && <GuideLight step="story" />}
              </View>
            );
          }} />
      )}
    </PicturePage>
  );
}
