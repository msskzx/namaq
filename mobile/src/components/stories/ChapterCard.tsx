import { View, type DimensionValue } from 'react-native';
import { chapterLine, type StoryChapter } from '@shared/stories/pages';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import ZoomOpen from '@/ui/ZoomOpen';
import type { Palette } from '@/lib/theme';
import { storyChapterWay, storyWay } from '@/lib/ways';
import { storyChapterOf } from '@/lib/stories';
import ChapterScene, { SCENE_SHAPE } from './ChapterScene';

export default function ChapterCard({ chapter: { name }, palette, width }: { chapter: StoryChapter; palette: Palette; width: DimensionValue }) {
  const chapter = storyChapterOf(name)!;
  const way = chapter.stories.length === 1 ? storyWay(chapter.stories[0].slug) : storyChapterWay(name);
  return (
    <View style={{ width }}>
      <ZoomOpen way={way} fill>{open => (
        <Card palette={palette} pad={0} clip onPress={open} accessibilityRole="link" style={{ flexGrow: 1 }}>
          <View style={{ width: '100%', aspectRatio: SCENE_SHAPE }}><ChapterScene /></View>
          <View style={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: 10 }}>
            <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{name}</Text>
            <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{chapterLine(chapter)}</Text>
          </View>
        </Card>
      )}</ZoomOpen>
    </View>
  );
}
