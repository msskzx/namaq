import { View } from 'react-native';
import { personSeal } from '@shared/titleSeals';
import TitleSeal from '@/ui/TitleSeal';
import PictureBanner from '@/ui/PictureBanner';
import { SEAL_ON_RAIN } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { personWay } from '@/lib/ways';
import { PROPHET, findPerson, pageTitle } from '@/lib/tarajim';

const RAIN = require('../../../assets/tarajim/prophet.webp');
const SEAL_SHARE = 0.62;

export default function ProphetCard({ palette }: { palette: Palette }) {
  const person = findPerson(PROPHET)!;
  const { seal, line } = personSeal(person);
  return (
    <PictureBanner way={personWay(PROPHET)} picture={RAIN} label={`${pageTitle(person)}، ${line}`}>{height => (
      <View style={{ borderRadius: height, backgroundColor: SEAL_ON_RAIN.ground }}><TitleSeal written={seal.written} size={Math.round(height * SEAL_SHARE)} palette={{ ...palette, amber: SEAL_ON_RAIN.ink }} /></View>
    )}</PictureBanner>
  );
}
