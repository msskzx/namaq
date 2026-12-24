import { useContext } from 'react';
import { Image, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HeadPictures, type HeadArt } from '@/ui/headArt';
import { ON_PICTURE, PAGE_GUTTER, type Palette } from '@/lib/theme';

export const HEAD_CIRCLE = 36;
const ART_SHAPE = 0.24;
const WORDS_SHARE = 0.66;
export const UNDER_PICTURE = 6;

export default function PostHead({ Icon, art, picture, title, sub, palette, open }: { Icon: (props: LucideProps) => React.ReactNode; art?: HeadArt; picture?: React.ReactNode; title: string; sub?: string; palette: Palette;
  open?: { onPress: () => void; label: string } }) {
  const pictures = useContext(HeadPictures);
  const width = usePageWidth();
  const head = pictures && art ? (
    <View style={{ marginHorizontal: -PAGE_GUTTER, marginBottom: UNDER_PICTURE, minHeight: Math.round(width * ART_SHAPE), justifyContent: 'center', overflow: 'hidden', backgroundColor: ON_PICTURE.ground }}>
      <Image source={HEAD_ART[art]} resizeMode="cover" fadeDuration={0} accessible={false} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, width: '100%', height: '100%' }} />
      <View style={{ width: width * WORDS_SHARE, alignSelf: 'flex-start', paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>
        <Text accessibilityRole="header" style={{ color: ON_PICTURE.ink, fontSize: 24, lineHeight: 34, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
        {sub ? <Text numberOfLines={2} style={{ color: ON_PICTURE.ink, fontSize: 14, lineHeight: 21, textAlign: 'right' }}>{sub}</Text> : null}
      </View>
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
