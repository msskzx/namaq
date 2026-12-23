import type { DimensionValue } from 'react-native';
import { chapterLine, type StoryChapter } from '@shared/stories/pages';
import PictureCard from '@/ui/PictureCard';
import type { Palette } from '@/lib/theme';
import { chapterWay } from '@/lib/ways';
import { storyChapterOf } from '@/lib/stories';
import ChapterScene from './ChapterScene';

export default function ChapterCard({ chapter: { name }, palette, width }: { chapter: StoryChapter; palette: Palette; width: DimensionValue }) {
  const chapter = storyChapterOf(name)!;
  return <PictureCard way={chapterWay(chapter)} picture={<ChapterScene chapter={name} />} label={name} line={chapterLine(chapter)} palette={palette} width={width} />;
}
