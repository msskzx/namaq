import { Image, View } from 'react-native';

const TALL = 16 / 9;
const LOW = 0.75;

export default function PictureBand({ picture: { file, focus }, shape, width = '100%', radius = 0, low = false }: { picture: { file: number; focus: number }; shape: number; width?: number | '100%'; radius?: number; low?: boolean }) {
  const height = Math.max(1, shape * TALL);
  const top = Math.min(0, Math.max(1 - height, (low ? LOW : 0.5) - focus * height));
  return (
    <View style={{ width, aspectRatio: shape, overflow: 'hidden', borderRadius: radius }}>
      <Image source={file} resizeMode="cover" fadeDuration={0} accessible={false} style={{ position: 'absolute', left: 0, right: 0, width: '100%', height: `${height * 100}%`, top: `${top * 100}%` }} />
    </View>
  );
}
