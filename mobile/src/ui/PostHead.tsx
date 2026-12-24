import { useContext } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE, HeadPictures, type HeadArt } from '@/ui/headArt';
import { ON_PICTURE, PAGE_GUTTER, type Palette } from '@/lib/theme';

export const HEAD_CIRCLE = 36;
const ART_SHAPE = 0.24;
const WORDS_SHARE = 0.45;
const BESIDE_FROM = 360;
export const UNDER_PICTURE = 6;

export default function PostHead({ Icon, art, picture, title, sub, palette, open }: { Icon: (props: LucideProps) => React.ReactNode; art?: HeadArt; picture?: React.ReactNode; title: string; sub?: string; palette: Palette;
  open?: { onPress: () => void; label: string } }) {
  const pictures = useContext(HeadPictures);
  const width = usePageWidth();
  const beside = width / useWindowDimensions().fontScale >= BESIDE_FROM;
  const banner = Math.round(width * ART_SHAPE);
  const words = (color: string, subColor: string) => (
    <>
      <Text accessibilityRole="header" style={{ color, fontSize: 24, lineHeight: 34, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
      {sub ? <Text numberOfLines={2} style={{ color: subColor, fontSize: 14, lineHeight: 21, textAlign: 'right' }}>{sub}</Text> : null}
    </>
  );
  const head = pictures && art ? (
    <View style={{ marginHorizontal: -PAGE_GUTTER, marginBottom: UNDER_PICTURE }}>
      <View style={{ minHeight: banner, justifyContent: 'center', overflow: 'hidden', backgroundColor: ON_PICTURE.ground }}>
        <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width, height: width * HEAD_ART_SHAPE }} />
        {beside ? <View style={{ width: width * WORDS_SHARE - PAGE_GUTTER, alignSelf: 'flex-start', marginHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>{words(ON_PICTURE.ink, ON_PICTURE.ink)}</View> : null}
      </View>
      {beside ? null : <View style={{ paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>{words(palette.ink, palette.muted)}</View>}
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6 }}>
      <View style={{ width: HEAD_CIRCLE, height: HEAD_CIRCLE, borderRadius: HEAD_CIRCLE / 2, overflow: 'hidden', borderWidth: 1, borderColor: palette.rule, backgroundColor: palette.paper, alignItems: 'center', justifyContent: 'center' }}>
        {picture ?? <Icon size={18} color={palette.ink} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
        {sub ? <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{sub}</Text> : null}
      </View>
    </View>
  );
  return open ? <Tap onPress={open.onPress} accessibilityRole="button" accessibilityLabel={open.label} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>{head}</Tap> : head;
}
