import { useContext, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Tap } from '@/ui/Tap';
import { BlurView } from 'expo-blur';
import Animated from 'react-native-reanimated';
import { hiddenProps, useSlideAway } from '@/ui/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, LayoutGrid, LibraryBig, Settings, CircleHelp, Feather } from 'lucide-react-native';
import { TOP_BAR } from '@/ui/topBarSpace';
import { SearchField, SearchOpener } from '@/ui/Field';
import IconButton from '@/ui/IconButton';
import Logo from './Logo';
import { ForcePalette, ON_PICTURE, usePalette } from '@/lib/theme';
import { BarOnPicture } from '@/ui/barOnPicture';
import { useCompact } from '@/lib/chrome';
import { usePathname, useSegments } from 'expo-router';
import { useRun } from '@/lib/soloStore';
import { quizToReturn, useOpenParty } from '@/lib/quizAway';
import { back as goBack, toHub, toShelf, goTo } from '@/lib/ways';

export { TOP_BAR, useTopBarSpace } from '@/ui/topBarSpace';
export const TOP_BAR_SEARCH_MAX = 480;

export const FLOAT_DROP = 6;
const SIDE = 54;
const NAMED_SIDE = 64;

export default function TopBar({ children, middle, away: putAway = false, onSettings, searchMark, pinned = false, center = false, help, back: backTo, hub = false, shelf = false, search, below, end, floating = false }: { children?: React.ReactNode;
  floating?: boolean;
  below?: React.ReactNode;
  end?: React.ReactNode;
  away?: boolean;
  middle?: React.ReactNode;
  onSettings?: () => void; pinned?: boolean; center?: boolean;
  hub?: boolean;
  shelf?: boolean;
  search?: (() => void) | Omit<React.ComponentProps<typeof SearchField>, 'palette' | 'style'>;
  searchMark?: React.ReactNode;
  back?: () => void;
  help?: () => void;
}) {
  const palette = usePalette();
  const onPicture = useContext(BarOnPicture) && !floating;
  const tones = onPicture ? { ...palette, ink: ON_PICTURE.ink, muted: ON_PICTURE.ink } : palette;
  const withSettings = !!onSettings;
  const segments: readonly string[] = useSegments();
  const [tab] = useState(() => segments[1]);
  const back = backTo ?? ((hub && tab !== '(quran)') || (shelf && tab !== '(library)') ? goBack : undefined);
  const side = Math.max(SIDE, 12 + (back ? 42 : (hub || shelf) ? NAMED_SIDE : 0) + (withSettings ? NAMED_SIDE + 8 : 0));
  const insets = useSafeAreaInsets();
  const quiz = quizToReturn(usePathname(), useRun(), useOpenParty());
  const folded = useCompact() && !pinned;
  const row = useSlideAway(folded, 'top', TOP_BAR);
  const bar = useSlideAway(putAway, 'top', insets.top + TOP_BAR);
  const glass = <>
    <BlurView intensity={40} tint={palette.scheme} style={StyleSheet.absoluteFill} />
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.glass }]} />
  </>;
  // see R0077
  return (
    <Animated.View {...hiddenProps(putAway, 'box-none')} style={[pinned ? { height: insets.top + TOP_BAR } : [StyleSheet.absoluteFill, { bottom: undefined, height: insets.top + TOP_BAR, zIndex: 2 }], bar.content]}>
      <Animated.View {...hiddenProps(folded)} style={[floating ? { position: 'absolute', top: insets.top + FLOAT_DROP, left: 12, right: 12, height: TOP_BAR, borderRadius: TOP_BAR / 2, overflow: 'hidden', borderWidth: 1, borderColor: palette.glassEdge } : { position: 'absolute', top: insets.top, left: 0, right: 0, height: TOP_BAR }, row.content]}>
      {!onPicture && glass}
      <ForcePalette value={tones}>
      <View style={{ height: TOP_BAR, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 }}>
        {withSettings && <Tap onPress={() => goTo('/')} accessibilityRole="button" accessibilityLabel="الصفحة الرئيسية" hitSlop={8} style={{ flexShrink: 0 }}>
          <Logo size={34} />
        </Tap>}
        {back && <Tap onPress={back} accessibilityRole="button" accessibilityLabel="رجوع" hitSlop={10} style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}>
          <ChevronRight size={28} color={tones.ink} />
        </Tap>}
        {!back && hub && <IconButton Icon={LayoutGrid} name="الأدوات" label="أدوات القرآن" tone="ink" onPress={toHub} />}
        {!back && shelf && <IconButton Icon={LibraryBig} name="المكتبة" label="المكتبة" tone="ink" onPress={toShelf} />}
        {middle && <View style={{ flex: 1, minWidth: 0 }}>{middle}</View>}
        {center && <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, bottom: 0, left: side, right: side, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>{children}</View>}
        <View pointerEvents="box-none" style={[{ flexGrow: middle ? 0 : 1, flexShrink: 0, minWidth: 0, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', gap: 4 },
          search ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 } : null]}>
          {search && <ForcePalette value={palette}><View style={{ flex: 1, minWidth: 0, maxWidth: TOP_BAR_SEARCH_MAX }}>
            {typeof search === 'function'
              ? <SearchOpener palette={palette} label="البحث" hint="ابحث في كل شيء" onPress={search} />
              : <SearchField {...search} palette={palette} style={floating ? { height: 40, borderWidth: 0, backgroundColor: 'transparent' } : { height: 40 }} />}
            {searchMark}
          </View></ForcePalette>}
          {center ? null : children}
        </View>
        {end}
        {quiz && <IconButton name="الاختبار" Icon={Feather} label="عُد إلى الاختبار" tone="ink" onPress={() => goTo(quiz)} />}
        {help && <IconButton name="مساعدة" Icon={CircleHelp} label="مساعدة" onPress={help} />}
        {withSettings && <IconButton name="الإعدادات" Icon={Settings} label="الإعدادات" onPress={onSettings} />}
      </View>
      {below && <View pointerEvents="box-none" style={{ position: 'absolute', top: TOP_BAR + 8, left: 0, right: 0, alignItems: 'center' }}>{below}</View>}
      </ForcePalette>
      </Animated.View>
      {!floating && !onPicture && <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top }}>{glass}</View>}
    </Animated.View>
  );
}
