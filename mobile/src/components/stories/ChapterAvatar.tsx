import { Image, View } from 'react-native';
import { CHAPTER_CROP, cropBox, type PicturedChapter } from '@shared/stories/chapterPictures';
import { CHAPTER_PICTURE_FILES } from './chapterPictureFiles';

export default function ChapterAvatar({ chapter, size }: { chapter: PicturedChapter; size: number }) {
  return (
    <View style={{ width: size, height: size, direction: 'ltr' }}>
      <Image source={CHAPTER_PICTURE_FILES[chapter]} resizeMode="stretch" fadeDuration={0} accessible={false} style={{ position: 'absolute', ...cropBox(CHAPTER_CROP[chapter], size) }} />
    </View>
  );
}
