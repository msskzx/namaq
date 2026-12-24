import { Image } from 'react-native';
import ChapterScene from '@/components/stories/ChapterScene';

const PICTURES: Record<string, number> = {
  all: require('../../../assets/tarajim/all.webp'),
  'the-ten-promised-paradise': require('../../../assets/tarajim/the-ten-promised-paradise.webp'),
  'mother-of-believers': require('../../../assets/tarajim/mother-of-believers.webp'),
  'daughter-of-prophet': require('../../../assets/tarajim/daughter-of-prophet.webp'),
  'al-sabiqoon': require('../../../assets/tarajim/al-sabiqoon.webp'),
};
const PLEDGE = 'بيعة العقبة';

export default function PeoplePicture({ of }: { of: string }) {
  if (of === 'naqib') return <ChapterScene chapter={PLEDGE} />;
  return PICTURES[of] ? <Image source={PICTURES[of]} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} /> : <ChapterScene />;
}
