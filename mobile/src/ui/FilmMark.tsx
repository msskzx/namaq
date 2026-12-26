import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { Palette } from '@/lib/theme';
import { ICON_BUTTON } from '@/ui/IconButton';
import { HIDE, SHOW } from '@/ui/motion';

export const MARK = ICON_BUTTON.roundBig.box;
const PILL = 40;

export default function FilmMark({ round = false, palette, children }: { round?: boolean; palette: Palette; children: React.ReactNode }) {
  const height = round ? MARK : PILL;
  return (
    <Animated.View entering={FadeIn.duration(SHOW.duration)} exiting={FadeOut.duration(HIDE.duration)}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minWidth: height, minHeight: height, paddingHorizontal: round ? 0 : 16, borderRadius: height / 2, borderWidth: 1, borderColor: palette.rule, backgroundColor: palette.paperDeep }}>
      {children}
    </Animated.View>
  );
}
