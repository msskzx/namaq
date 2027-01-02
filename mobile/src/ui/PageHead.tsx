import { useState } from 'react';
import { Image, View } from 'react-native';
import { dark, ON_PICTURE, PAGE_GUTTER, type Palette } from '@/lib/theme';
import { SEAL_ON_RAIN } from '@/lib/palette';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { JOIN, PictureBlend, useBeside } from '@/ui/PostHead';
import { Text } from '@/ui/Text';
import TitleSeal from '@/ui/TitleSeal';
import { useTopBarSpace } from '@/ui/TopBar';

const DRAWING = 0.25;
const WIDEST = 720;
export const WORDS_SHARE = 0.47;
const WORDS_FOOT = JOIN + 12;
const SEAL = 78;
const SEALED_SHARE = 0.6;
const SEAL_FOOT = JOIN + 6;

export default function PageHead({ art, title, line, sub, seal, palette }: { art: HeadArt; title: string; line?: string; sub?: string; seal?: readonly string[]; palette: Palette }) {
  const width = usePageWidth();
  const top = useTopBarSpace();
  const beside = useBeside();
  const [tall, setTall] = useState(0);
  const drawn = Math.max(width * HEAD_ART_SHAPE, tall);
  const words = (ink: string, quiet: string) => (
    <>
      <Text accessibilityRole="header" style={{ color: ink, fontSize: 27, lineHeight: 38, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
      {[line, sub].map(said => said ? <Text key={said} style={{ color: quiet, fontSize: 15, lineHeight: 22, textAlign: 'right' }}>{said}</Text> : null)}
    </>
  );
  return (
    <View style={{ marginHorizontal: -PAGE_GUTTER }}>
      <View onLayout={event => setTall(event.nativeEvent.layout.height)}
        style={{ minHeight: Math.round(top + Math.min(width, WIDEST) * DRAWING), paddingTop: top, justifyContent: 'flex-end', overflow: 'hidden', backgroundColor: ON_PICTURE.ground }}>
        <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width: drawn / HEAD_ART_SHAPE, height: drawn }} />
        <PictureBlend tone={palette.paper} />
        {beside || seal ? (
          <View style={{ width: width * (seal ? SEALED_SHARE : WORDS_SHARE) - PAGE_GUTTER, alignSelf: 'flex-start', marginHorizontal: PAGE_GUTTER, paddingBottom: seal ? SEAL_FOOT : WORDS_FOOT, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {seal ? <View style={art === 'prophet' ? { borderRadius: SEAL, backgroundColor: SEAL_ON_RAIN.ground } : undefined}><TitleSeal written={seal} size={SEAL} palette={art === 'prophet' ? { ...dark, amber: SEAL_ON_RAIN.ink } : dark} /></View> : null}
            {beside ? <View style={{ flex: 1 }}>{words(ON_PICTURE.ink, ON_PICTURE.ink)}</View> : null}
          </View>
        ) : null}
      </View>
      {beside ? null : <View style={{ paddingHorizontal: PAGE_GUTTER, paddingTop: 8 }}>{words(palette.ink, palette.muted)}</View>}
    </View>
  );
}
