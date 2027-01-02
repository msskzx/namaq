import { Fragment, type ReactNode } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Check, LayoutGrid } from 'lucide-react-native';
import { PAGE_GUTTER, usePalette, type Palette } from '@/lib/theme';
import { ON_PICTURE } from '@/lib/palette';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { NameEnd } from '@/ui/NameEnd';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { DOOR_LINE } from '@/ui/PostHead';
import PictureLink, { spoken } from '@/ui/PictureLink';
import type { SectionLink } from '@/ui/SectionCards';
import { Tap } from '@/ui/Tap';
import { Text, UI_SCALE } from '@/ui/Text';
import ZoomOpen from '@/ui/ZoomOpen';

function ChosenFrame() {
  const palette = usePalette();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: 3, borderColor: palette.accent }]}>
      <View style={{ position: 'absolute', left: 6, bottom: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.accentFill }}><Check size={16} color={palette.onAccent} /></View>
    </View>
  );
}

const alone = (door: ReactNode) => door;

export default function SectionDoors({ links, palette }: { links: readonly (SectionLink & Within)[]; palette: Palette }) {
  const door = ({ label, line, art, within = alone }: SectionLink & Within, open: () => void) => <Fragment key={label}>{within(<PictureLink door Icon={LayoutGrid} art={art} title={label} sub={line} onPress={open} palette={palette} />)}</Fragment>;
  return (
    <View style={{ gap: DOOR_GAP }}>
      {links.map(link => (link.way ? <ZoomOpen key={link.label} way={link.way} bleed>{open => door(link, open)}</ZoomOpen> : door(link, link.open)))}
    </View>
  );
}

export const HALF_SHAPE = 0.42;
const HALF = { shape: HALF_SHAPE, words: 0.6, name: 21, line: 0.065, leastLine: 13, inset: PAGE_GUTTER - 4 };
const DOOR_PICTURE = 1600 / 504;
const CLEAR_OF_NAME = 0.07;
const PICTURE_WORDS = 0.46;
const LONGEST_NAME_EM = 4;
const DOT_CLEAR = 34;

type Within = { within?: (door: ReactNode) => ReactNode };
type Door = SectionLink & { open: () => void } & Within;

export function DoorWall({ doors, palette }: { doors: readonly Door[]; palette: Palette }) {
  const odd = doors.length % 2;
  return (
    <View style={{ gap: DOOR_GAP }}>
      <SectionDoors links={doors.slice(0, odd)} palette={palette} />
      <HalfDoors across={2} links={doors.slice(odd)} />
    </View>
  );
}

type HalfDoor = { label: string; line?: string; art?: HeadArt; picture?: number; open?: () => void; chosen?: boolean } & Within;

export function HalfDoors({ links, across }: { links: readonly HalfDoor[]; across: number }) {
  const width = (usePageWidth() - DOOR_GAP * (across - 1)) / across;
  const { fontScale } = useWindowDimensions();
  const room = width * HALF.words - HALF.inset;
  const name = Math.min(HALF.name, Math.floor(room / LONGEST_NAME_EM / fontScale) / UI_SCALE);
  const size = Math.max(HALF.leastLine, Math.min(DOOR_LINE.fontSize, width * HALF.line));
  return (
    <View style={{ marginHorizontal: -PAGE_GUTTER, flexDirection: 'row', flexWrap: 'wrap', gap: DOOR_GAP }}>
      {links.map(({ label, line, art, picture, open, chosen, within = alone }) => <Fragment key={spoken(label, line)}>{within(
        <Tap onPress={open} disabled={!open} accessibilityRole={chosen !== undefined ? 'button' : open ? 'link' : 'text'} accessibilityState={chosen === undefined ? undefined : { selected: chosen }} accessibilityLabel={spoken(label, line)}
          style={({ pressed }) => ({ width, minHeight: Math.round(width * HALF.shape), justifyContent: 'center', overflow: 'hidden', backgroundColor: ON_PICTURE.ground, opacity: pressed ? 0.7 : 1 })}>
          {picture
            ? <Image source={picture} fadeDuration={0} accessible={false} style={{ position: 'absolute', top: 0, bottom: 0, left: -width * CLEAR_OF_NAME, height: '100%', width: width * HALF.shape * DOOR_PICTURE }} resizeMode="cover" />
            : art && <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width, height: '100%', minHeight: width * HEAD_ART_SHAPE }} resizeMode="cover" />}
          <View style={{ width: width * (picture ? PICTURE_WORDS : HALF.words), alignSelf: 'flex-start', paddingRight: HALF.inset }}>
            <NameEnd past={DOT_CLEAR}><Text style={{ color: ON_PICTURE.ink, fontSize: name, lineHeight: 32, fontWeight: '700', textAlign: 'right' }}>{label.replace(' ﷺ', '\u00a0ﷺ')}</Text></NameEnd>
            {line ? <Text style={{ color: ON_PICTURE.ink, ...DOOR_LINE, fontSize: size, marginTop: 2, textAlign: 'right' }}>{line}</Text> : null}
          </View>
          {chosen && <ChosenFrame />}
        </Tap>,
      )}</Fragment>)}
    </View>
  );
}
