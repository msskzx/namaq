import { useSegments } from 'expo-router';
import { Image, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ON_PICTURE } from '@/lib/palette';
import { openPage, SIDE_ROWS, sideRowOf, type SideRow } from '@/lib/tabGroups';
import { usePalette, type Palette } from '@/lib/theme';
import { SIDE_LIST } from '@/ui/column';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { hiddenProps, useSlideAway } from '@/ui/motion';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';

const DRAWN_PART = 0.56;
const SIDE = 10;
const GAP = 8;
const PICTURE_WIDTH = (SIDE_LIST - 2 * SIDE) / DRAWN_PART;
const ART = { index: 'library', quran: 'mushaf', hadith: 'hadith', tarajim: 'person', scenes: 'scenes', quizzes: 'quiz', tools: 'tools' } as const satisfies Record<SideRow, HeadArt>;

export default function SideList({ away, onOpen }: { away: boolean; onOpen: (row: SideRow) => void }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { tab, page } = openPage(useSegments());
  const lit = sideRowOf(tab, page);
  const slide = useSlideAway(away, 'right', SIDE_LIST);
  return (
    <Animated.View {...hiddenProps(away)} accessibilityRole="tablist" style={[{ position: 'absolute', top: 0, bottom: 0, right: 0, width: SIDE_LIST, gap: GAP, paddingHorizontal: SIDE, paddingTop: insets.top + GAP, paddingBottom: Math.max(insets.bottom, GAP),
      backgroundColor: palette.paper, borderLeftWidth: 1, borderColor: palette.rule }, slide.content]}>
      {SIDE_ROWS.map(({ row, label }) => <Row key={row} label={label} art={ART[row]} lit={row === lit} onPress={() => onOpen(row)} palette={palette} />)}
    </Animated.View>
  );
}

function Row({ label, art, lit, onPress, palette }: { label: string; art: HeadArt; lit: boolean; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: lit }} aria-selected={lit} accessibilityLabel={label}
      style={{ flex: 1, borderRadius: 14, overflow: 'hidden', borderWidth: lit ? 2 : 1, borderColor: lit ? palette.accent : palette.rule, backgroundColor: palette.card }}>
      <View style={{ flex: 1, overflow: 'hidden', backgroundColor: ON_PICTURE.ground }}>
        <Image source={HEAD_ART[art]} fadeDuration={0} accessible={false} style={{ position: 'absolute', bottom: 0, left: 0, width: PICTURE_WIDTH, height: PICTURE_WIDTH * HEAD_ART_SHAPE }} />
      </View>
      <Text numberOfLines={1} style={{ color: lit ? palette.ink : palette.muted, fontSize: 16, lineHeight: 28, textAlign: 'center' }}>{label}</Text>
    </Tap>
  );
}
