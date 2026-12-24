import type { ReactNode } from 'react';
import type { DimensionValue } from 'react-native';
import { chapterLine, type StoryChapter } from '@shared/stories/pages';
import PictureCard from '@/ui/PictureCard';
import type { Palette } from '@/lib/theme';
import { chapterWay } from '@/lib/ways';
import { storyChapterOf } from '@/lib/stories';
import ChapterScene from './ChapterScene';

export default function ChapterCard({ chapter: { name }, onPick, palette, width, fill, children }: { chapter: StoryChapter; onPick?: () => void; palette: Palette; width: DimensionValue; fill?: boolean; children?: ReactNode }) {
  const chapter = storyChapterOf(name)!;
  return <PictureCard way={chapterWay(chapter)} picture={<ChapterScene chapter={name} />} label={name} line={chapterLine(chapter)} onPick={onPick} palette={palette} width={width} fill={fill}>{children}</PictureCard>;
}
