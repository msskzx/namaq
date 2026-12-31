import { Image, useWindowDimensions, View } from 'react-native';
import { LayoutGrid } from 'lucide-react-native';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { ON_PICTURE } from '@/lib/palette';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { DOOR_LINE } from '@/ui/PostHead';
import PictureLink from '@/ui/PictureLink';
import type { SectionLink } from '@/ui/SectionCards';
import { Tap } from '@/ui/Tap';
import { Text, UI_SCALE } from '@/ui/Text';
import ZoomOpen from '@/ui/ZoomOpen';

const spoken = (label: string, line?: string) => (line ? `${label}، ${line}` : label);

export default function SectionDoors({ links, palette }: { links: readonly SectionLink[]; palette: Palette }) {
  const door = ({ label, line, art }: SectionLink, open: () => void) => <PictureLink key={label} door Icon={LayoutGrid} art={art} title={label} sub={line} label={spoken(label, line)} onPress={open} palette={palette} />;
  return (
    <View style={{ gap: DOOR_GAP }}>
      {links.map(link => (link.way ? <ZoomOpen key={link.label} way={link.way} bleed>{open => door(link, open)}</ZoomOpen> : door(link, link.open)))}
    </View>
  );
}

export const HALF_SHAPE = 0.42;
const HALF = { shape: HALF_SHAPE, words: 0.55, name: 21, inset: PAGE_GUTTER - 4, clear: 0.05 };
const LONGEST_NAME_EM = 4;

type Door = SectionLink & { open: () => void };

export function DoorWall({ doors, palette }: { doors: readonly Door[]; palette: Palette }) {
  const odd = doors.length % 2;
  return (
    <View style={{ gap: DOOR_GAP }}>
      <SectionDoors links={doors.slice(0, odd)} palette={palette} />
      <HalfDoors across={2} links={doors.slice(odd)} />
    </View>
  );
}

export function HalfDoors({ links, across, onAny }: { links: readonly { label: string; line?: string; art: HeadArt; open?: () => void }[]; across: number; onAny?: () => void }) {
  const width = (usePageWidth() - DOOR_GAP * (across - 1)) / across;
  const { fontScale } = useWindowDimensions();
  const room = width * HALF.words - HALF.inset;
  const name = Math.min(HALF.name, Math.floor(room / LONGEST_NAME_EM / fontScale) / UI_SCALE);
  return (
    <View style={{ marginHorizontal: -PAGE_GUTTER, flexDirection: 'row', flexWrap: 'wrap', gap: DOOR_GAP }}>
      {links.map(({ label, line, art, open }) => (
        <Tap key={spoken(label, line)} onPress={open ?? onAny} disabled={!open && !onAny} accessibilityRole={open ? 'link' : 'text'} accessibilityLabel={spoken(label, line)}
          style={({ pressed }) => ({ width, minHeight: Math.round(width * HALF.shape), justifyContent: 'center', overflow: 'hidden', backgroundColor: ON_PICTURE.ground, opacity: pressed ? 0.7 : 1 })}>
          <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width, height: '100%', minHeight: width * HEAD_ART_SHAPE }} resizeMode="cover" />
          <View style={{ width: width * HALF.words, alignSelf: 'flex-start', paddingRight: HALF.inset }}>
            <Text style={{ color: ON_PICTURE.ink, fontSize: name, lineHeight: 32, fontWeight: '700', textAlign: 'right' }}>{label}</Text>
            {line ? <Text style={{ color: ON_PICTURE.ink, ...DOOR_LINE, textAlign: 'right', paddingLeft: width * HALF.clear }}>{line}</Text> : null}
          </View>
        </Tap>
      ))}
    </View>
  );
}
