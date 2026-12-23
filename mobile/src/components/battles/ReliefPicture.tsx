import { Image } from 'react-native';
import type { Palette } from '@/lib/theme';
import { RELIEF } from './BattleMap';

export default function ReliefPicture({ palette }: { palette: Palette }) {
  return <Image source={RELIEF[palette.scheme]} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />;
}
