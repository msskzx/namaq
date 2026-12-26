import { Image } from 'react-native';
import { isPictured } from '@shared/stories/chapterPictures';
import { chapterLine, type StoryChapter } from '@shared/stories/pages';
import PictureTile from '@/ui/PictureTile';
import { CHAPTER_ART, CHAPTER_VEIL } from '@/lib/palette';
import { chapterWay } from '@/lib/ways';
import { storyChapterOf } from '@/lib/stories';
import ChapterScene from './ChapterScene';
import { CHAPTER_TALL_FILES } from './chapterTallFiles';

export default function ChapterTile({ chapter: { name } }: { chapter: StoryChapter }) {
  const chapter = storyChapterOf(name)!;
  const tall = isPictured(name) ? CHAPTER_TALL_FILES[name] : undefined;
  const picture = tall ? <Image source={tall.file} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} /> : <ChapterScene />;
  return <PictureTile way={chapterWay(chapter)} tone={CHAPTER_VEIL[name] ?? CHAPTER_ART.far} sky={tall?.sky} picture={picture} name={name} line={chapterLine(chapter)} />;
}
