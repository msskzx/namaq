import { Image } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { isPictured, PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { CHAPTER_ART } from '@/lib/palette';
import { CHAPTER_PICTURE_FILES } from './chapterPictureFiles';

export const SCENE_SHAPE = PICTURE_SHAPE;

export default function ChapterScene({ chapter }: { chapter: string }) {
  if (isPictured(chapter)) return <Image source={CHAPTER_PICTURE_FILES[chapter]} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 112" preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect width={200} height={112} fill={CHAPTER_ART.sky} />
      <Circle cx={100} cy={72} r={30} fill={CHAPTER_ART.sun} opacity={0.22} />
      <Circle cx={100} cy={72} r={20} fill={CHAPTER_ART.sun} />
      <Path d="M0 84Q30 62 60 80Q100 92 140 78Q170 62 200 82V112H0Z" fill={CHAPTER_ART.far} />
      <Path d="M0 92Q50 76 105 92T200 86V112H0Z" fill={CHAPTER_ART.mid} />
      <Path d="M0 105Q60 114 115 101T200 104V112H0Z" fill={CHAPTER_ART.near} />
    </Svg>
  );
}
