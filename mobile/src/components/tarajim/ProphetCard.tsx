import { View } from 'react-native';
import { personSeal } from '@shared/titleSeals';
import TitleSeal from '@/ui/TitleSeal';
import PictureBanner from '@/ui/PictureBanner';
import { SEAL_ON_RAIN } from '@/lib/palette';
import { ON_PICTURE, type Palette } from '@/lib/theme';
import { FadeEdge } from '@/ui/FadeCut';
import { Text } from '@/ui/Text';
import { spoken } from '@/ui/PictureLink';
import { personWay } from '@/lib/ways';
import { PROPHET, findPerson, pageTitle } from '@/lib/tarajim';

const RAIN = require('../../../assets/tarajim/prophet.webp');
const LINE = 'حياته وصفته ونسبه وأهله';
const SEAL_SHARE = 0.62;
const UNDER_LINE = 0.34;

export default function ProphetCard({ palette }: { palette: Palette }) {
  const person = findPerson(PROPHET)!;
  const { seal } = personSeal(person);
  return (
    <PictureBanner way={personWay(PROPHET)} picture={RAIN} label={spoken(pageTitle(person), LINE)}>{height => (
      <>
        <FadeEdge height={height * UNDER_LINE} tone={ON_PICTURE.ground} palette={palette} />
        <View style={{ borderRadius: height, backgroundColor: SEAL_ON_RAIN.ground }}><TitleSeal written={seal.written} size={Math.round(height * SEAL_SHARE)} palette={{ ...palette, amber: SEAL_ON_RAIN.ink }} /></View>
        <Text style={{ position: 'absolute', bottom: 6, left: 0, right: 0, color: ON_PICTURE.ink, fontSize: 14, lineHeight: 28, textAlign: 'center' }}>{LINE}</Text>
      </>
    )}</PictureBanner>
  );
}
