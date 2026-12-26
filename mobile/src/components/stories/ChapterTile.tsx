import { chapterLine, type StoryChapter } from '@shared/stories/pages';
import PictureTile from '@/ui/PictureTile';
import { CHAPTER_ART, CHAPTER_VEIL } from '@/lib/palette';
import { chapterWay } from '@/lib/ways';
import { storyChapterOf } from '@/lib/stories';
import ChapterScene from './ChapterScene';

export default function ChapterTile({ chapter: { name } }: { chapter: StoryChapter }) {
  const chapter = storyChapterOf(name)!;
  return <PictureTile wide way={chapterWay(chapter)} tone={CHAPTER_VEIL[name] ?? CHAPTER_ART.far} picture={<ChapterScene chapter={name} />} name={name} line={chapterLine(chapter)} />;
}
