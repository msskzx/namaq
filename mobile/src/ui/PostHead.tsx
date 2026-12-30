import { useContext, useId } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { LucideProps } from 'lucide-react-native';
import { PICTURE_JOIN } from '@shared/pictureJoin';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import OverPicture from '@/ui/OverPicture';
import { InsideCard, OpenCards } from '@/ui/cardContext';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE, HeadPictures, type HeadArt } from '@/ui/headArt';
import { ON_PICTURE, PAGE_GUTTER, type Palette } from '@/lib/theme';

export const HEAD_CIRCLE = 36;
const ART_SHAPE = 0.24;
const ART_WIDEST = 640;
export const DOOR = { shape: 0.314, words: 0.52, name: 0.073, largest: 32 };
const GROUND_SHARE = 0.22;
const WORDS_SHARE = 0.45;
const WIDE_WORDS_SHARE = 0.6;
const SUB_GAP = 6;
export const DOOR_LINE = { fontSize: 14, lineHeight: 28 };
const BESIDE_FROM = 360;
export const useBeside = () => usePageWidth() / useWindowDimensions().fontScale >= BESIDE_FROM;
export const UNDER_PICTURE = 6;

export const JOIN = PICTURE_JOIN.height;
const JOIN_STEPS = PICTURE_JOIN.stops;

export function PictureBlend({ tone }: { tone: string }) {
  const id = `join${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return (
    <Svg pointerEvents="none" width="100%" height={JOIN} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">{JOIN_STEPS.map((opacity, at) => <Stop key={at} offset={at / (JOIN_STEPS.length - 1)} stopColor={tone} stopOpacity={opacity} />)}</LinearGradient></Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

function HeadPicture({ art, width, room }: { art: HeadArt; width: number; room: number }) {
  const height = width * HEAD_ART_SHAPE;
  const ground = Math.round(width * GROUND_SHARE);
  const picture = (left: number, turned = false) => (
    <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left, width, height, transform: turned ? [{ scaleX: -1 }] : undefined }} />
  );
  return (
    <>
      {picture(0)}
      {Array.from({ length: Math.ceil((room - width) / ground) }, (_, at) => (
        <View key={at} style={{ position: 'absolute', bottom: 0, left: width + at * ground - 1, width: ground + 1, height, overflow: 'hidden' }}>
          {at % 2 ? picture(ground - width, false) : picture(0, true)}
        </View>
      ))}
    </>
  );
}

const GROUND_END = 18;

export function PostGround({ palette, gap, children }: { palette: Palette; gap?: number; children: React.ReactNode }) {
  const pictures = useContext(HeadPictures);
  return <View style={[{ gap }, pictures && { marginHorizontal: -PAGE_GUTTER, paddingHorizontal: PAGE_GUTTER, paddingBottom: GROUND_END, backgroundColor: palette.card }]}>{children}</View>;
}

export default function PostHead({ Icon, art, picture, title, sub, palette, open, openSub, door = false, wide = false, over = false, join = art !== 'scenes' }: { Icon: (props: LucideProps) => React.ReactNode; art?: HeadArt; picture?: React.ReactNode; title: string; sub?: string; palette: Palette;
  join?: boolean;
  door?: boolean;
  wide?: boolean;
  over?: boolean;
  open?: { onPress: () => void; label: string };
  openSub?: () => void }) {
  const pictures = useContext(HeadPictures);
  const onCard = useContext(InsideCard);
  const onGround = useContext(OpenCards) && !onCard;
  const width = usePageWidth();
  const beside = useBeside();
  const drawn = Math.min(width, ART_WIDEST);
  const banner = Math.round(drawn * (door ? DOOR.shape : ART_SHAPE));
  const name = door ? Math.min(DOOR.largest, Math.round(width * DOOR.name)) : 24;
  const split = open && openSub ? open : undefined;
  const press = (does: { onPress: () => void; label: string } | undefined, text: React.ReactElement) => (does
    ? <Tap onPress={does.onPress} accessibilityRole="button" accessibilityLabel={does.label} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>{text}</Tap> : text);
  const pressSub = (text: React.ReactElement) => press(openSub && { onPress: openSub, label: sub ?? title }, text);
  const words = (color: string, subColor: string, large = false) => (
    <>
      {press(split, <Text accessibilityRole="header" style={{ color, fontSize: name, lineHeight: Math.round(name * 1.42), fontWeight: '700', textAlign: 'right' }}>{title}</Text>)}
      {sub ? pressSub(<Text numberOfLines={2} style={{ color: subColor, fontSize: 14, lineHeight: 21, marginTop: SUB_GAP, textAlign: 'right', ...(door ? { ...DOOR_LINE, marginTop: 0 } : large ? { fontSize: 20, lineHeight: 30, marginTop: 0 } : {}) }}>{sub}</Text>) : null}
    </>
  );
  if (pictures && over) return <OverPicture open={open}>{color => words(color, color, true)}</OverPicture>;
  const head = pictures && art ? (
    <View style={{ marginHorizontal: -PAGE_GUTTER, marginBottom: door ? 0 : UNDER_PICTURE }}>
      <View style={{ minHeight: banner, justifyContent: 'center', overflow: 'hidden', backgroundColor: ON_PICTURE.ground }}>
        <HeadPicture art={art} width={drawn} room={width} />
        {join ? <PictureBlend tone={palette.card} /> : null}
        {beside ? <View style={{ width: width * (door ? DOOR.words : wide ? WIDE_WORDS_SHARE : WORDS_SHARE) - PAGE_GUTTER, alignSelf: 'flex-start', marginHorizontal: PAGE_GUTTER, paddingTop: 8, paddingBottom: join ? JOIN : 8 }}>{words(ON_PICTURE.ink, ON_PICTURE.ink)}</View> : null}
      </View>
      {beside ? null : <View style={{ paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>{words(palette.ink, palette.muted)}</View>}
    </View>
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: onGround ? 0 : 12, paddingTop: 10, paddingBottom: 6 }}>
      <View style={{ width: HEAD_CIRCLE, height: HEAD_CIRCLE, borderRadius: HEAD_CIRCLE / 2, overflow: 'hidden', borderWidth: 1, borderColor: palette.rule, backgroundColor: palette.paper, alignItems: 'center', justifyContent: 'center' }}>
        {picture ?? <Icon size={18} color={palette.ink} />}
      </View>
      <View style={{ flex: 1 }}>
        {press(split, <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{title}</Text>)}
        {sub ? pressSub(<Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{sub}</Text>) : null}
      </View>
    </View>
  );
  if (split) return <Tap accessible={false} onPress={split.onPress}>{head}</Tap>;
  return open ? press(open, head) : head;
}
