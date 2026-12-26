import { Image } from 'react-native';

const DRAWN_MAP = require('../../../assets/tarajim/battles.webp') as number;

export default function BattlesPicture() {
  return <Image source={DRAWN_MAP} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />;
}
