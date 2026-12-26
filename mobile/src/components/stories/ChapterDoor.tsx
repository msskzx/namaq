import { chapterLine, type StoryChapter } from '@shared/stories/pages';
import { isPictured } from '@shared/stories/chapterPictures';
import PictureDoor from '@/ui/PictureDoor';
import { CHAPTER_ART, CHAPTER_VEIL } from '@/lib/palette';
import { chapterWay } from '@/lib/ways';
import { storyChapterOf } from '@/lib/stories';
import ChapterScene from './ChapterScene';
import { CHAPTER_PICTURE_FILES } from './chapterPictureFiles';

export default function ChapterDoor({ chapter: { name } }: { chapter: StoryChapter }) {
  const chapter = storyChapterOf(name)!;
  return <PictureDoor way={chapterWay(chapter)} tone={CHAPTER_VEIL[name] ?? CHAPTER_ART.far} picture={isPictured(name) ? CHAPTER_PICTURE_FILES[name] : () => <ChapterScene />} name={name} line={chapterLine(chapter)} />;
}
