import { Image, View } from 'react-native';
import { LayoutGrid } from 'lucide-react-native';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { ON_PICTURE } from '@/lib/palette';
import { usePageWidth } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE } from '@/ui/headArt';
import { DOOR_GAP } from '@/ui/PictureDoor';
import PictureLink from '@/ui/PictureLink';
import type { SectionLink } from '@/ui/SectionCards';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import ZoomOpen from '@/ui/ZoomOpen';

export default function SectionDoors({ links, palette }: { links: readonly SectionLink[]; palette: Palette }) {
  const door = ({ label, art }: SectionLink, open: () => void) => <PictureLink key={label} door Icon={LayoutGrid} art={art} title={label} onPress={open} palette={palette} />;
  return (
    <View style={{ gap: DOOR_GAP }}>
      {links.map(link => (link.way ? <ZoomOpen key={link.label} way={link.way} bleed>{open => door(link, open)}</ZoomOpen> : door(link, link.open)))}
    </View>
  );
}

const HALF = { shape: 0.42, words: 0.5, name: 21 };

export function HalfDoors({ links, across }: { links: readonly (SectionLink & { open: () => void })[]; across: number }) {
  const width = (usePageWidth() - DOOR_GAP * (across - 1)) / across;
  return (
    <View style={{ marginHorizontal: -PAGE_GUTTER, flexDirection: 'row', flexWrap: 'wrap', gap: DOOR_GAP }}>
      {links.map(({ label, art, open }) => (
        <Tap key={label} onPress={open} accessibilityRole="button" accessibilityLabel={label}
          style={({ pressed }) => ({ width, minHeight: Math.round(width * HALF.shape), justifyContent: 'center', overflow: 'hidden', backgroundColor: ON_PICTURE.ground, opacity: pressed ? 0.7 : 1 })}>
          <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width, height: width * HEAD_ART_SHAPE }} />
          <Text style={{ width: width * HALF.words, alignSelf: 'flex-start', paddingRight: PAGE_GUTTER - 4, color: ON_PICTURE.ink, fontSize: HALF.name, lineHeight: 32, fontWeight: '700', textAlign: 'right' }}>{label}</Text>
        </Tap>
      ))}
    </View>
  );
}
