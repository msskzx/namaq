import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { hiddenProps, useHidden, useSlideAway } from '@/ui/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSegments } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { BookOpenText, House, Milestone, Presentation, ScrollText, type LucideProps } from 'lucide-react-native';
import { TAB_BAR, tabBarBottom } from '@/ui/tabBarSpace';
import { usePalette, SHADE } from '@/lib/theme';
import { retapTab } from '@/lib/tabRetap';
import { setCompact, useCompact, useImmersive, useLifted } from '@/lib/chrome';
import { FULL_PAGES, HIDES_BAR, LIT_BY, openPage, SIDE_ROWS, tabFor, tapOnOpen, TAB_HOME, type BarTab, type SideRow } from '@/lib/tabGroups';
import { goTo, toTabRoot } from '@/lib/ways';
import { Tap } from '@/ui/Tap';
import { showsSideList, useColumnSide } from '@/ui/column';
import SideList from '@/ui/SideList';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { Text, UI_SCALE } from '@/ui/Text';
import { AWAY_SLOT, nearness, slotOf, tabSlide } from '@/lib/tabSwipe';

const BUTTONS: { key: BarTab; label: string; Icon: (props: LucideProps) => React.ReactNode }[] = [
  { key: '(quran)', label: 'القرآن', Icon: BookOpenText },
  { key: '(hadith)', label: 'الحديث', Icon: ScrollText },
  { key: '(home)', label: 'الرئيسية', Icon: House },
  { key: '(tarajim)', label: 'التراجم', Icon: Milestone },
  { key: '(scenes)', label: 'المشاهد', Icon: Presentation },
];

const FULL = TAB_BAR.height;
const SMALL = 44;
const ICON_SMALL = 0.8;
const LABEL = 16;
const IMMERSIVE_PAGES = new Set(['read', 'mushaf', 'atlas']);
const LABEL_BOX = Math.ceil(LABEL * UI_SCALE);

export default function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const side = useColumnSide();
  const immersive = useImmersive();
  const lifted = useLifted();
  const compact = useCompact();
  const shrink = useHidden(compact);
  const segments = useSegments();
  const open = state.routes[state.index]?.name ?? '(home)';
  const { page } = openPage(segments);
  useOnChange([page], () => setCompact(false));
  const row = useAnimatedStyle(() => ({ height: interpolate(shrink.get(), [0, 1], [FULL, SMALL]) }));
  const icon = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(shrink.get(), [0, 1], [1, ICON_SMALL]) }] }));
  const name = useAnimatedStyle(() => ({ height: interpolate(shrink.get(), [0, 1], [LABEL_BOX, 0]), opacity: interpolate(shrink.get(), [0, 0.5], [1, 0], 'clamp') }));
  const { width, height } = useWindowDimensions();
  const listed = showsSideList(width, height);
  const beside = listed && !FULL_PAGES.has(page);
  const away = beside || lifted || (IMMERSIVE_PAGES.has(page) && immersive) || HIDES_BAR.has(page);
  const slide = useSlideAway(away, 'bottom', FULL + tabBarBottom(insets.bottom) + 24);
  const pressTab = (key: BarTab) => {
    if (open === key) {
      if (tapOnOpen(key, page) === 'top') retapTab(page);
      else toTabRoot(TAB_HOME[key]);
      return;
    }
    if (LIT_BY[open] === key) { goTo(TAB_HOME[key]); return; }
    const route = state.routes.find(item => item.name === tabFor(key)) ?? state.routes.find(item => item.name === key);
    if (route) navigateToTab(route.key);
  };
  const pressRow = (row: SideRow) => {
    const { tab, way } = SIDE_ROWS.find(each => each.row === row)!;
    if (row === page) retapTab(page);
    else if (row === 'tools' || tab === '(quizzes)') goTo(way);
    else pressTab(tab);
  };
  const bar = (
    <Animated.View {...hiddenProps(away, 'box-none')} style={[{ position: 'absolute', left: TAB_BAR.side + side, right: TAB_BAR.side + side, bottom: tabBarBottom(insets.bottom),
      borderRadius: 999, boxShadow: SHADE.barShadow }, slide.content]}>
      <Animated.View style={[{ flexDirection: 'row', paddingHorizontal: 6, borderRadius: 999, overflow: 'hidden', borderWidth: 1, borderColor: palette.glassEdge }, row]}>
        <BlurView intensity={40} tint={palette.scheme} style={StyleSheet.absoluteFill} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.glass }]} />
        {BUTTONS.map(({ key, label, Icon }) => {
          const active = open === key;
          const lit = active || LIT_BY[open] === key;
          return (
            <Tap key={key} onPress={() => pressTab(key)} accessibilityRole="tab" accessibilityState={{ selected: lit }} aria-selected={lit} accessibilityLabel={label}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Face Icon={Icon} label={label} lit={false} icon={icon} name={name} />
              <Glow slot={slotOf(key)} lit={lit}>
                <Face Icon={Icon} label={label} lit icon={icon} name={name} />
              </Glow>
            </Tap>
          );
        })}
      </Animated.View>
    </Animated.View>
  );
  return listed ? <>{bar}<SideList away={!beside} onOpen={pressRow} /></> : bar;
}

type Shown = React.ComponentProps<typeof Animated.View>['style'];

function Face({ Icon, label, lit, icon, name }: { Icon: (props: LucideProps) => React.ReactNode; label: string; lit: boolean; icon: Shown; name: Shown }) {
  const palette = usePalette();
  return (
    <>
      <Animated.View style={icon}>
        <Icon size={24} color={lit ? palette.accent : palette.muted} strokeWidth={lit ? 2.25 : 1.75} />
      </Animated.View>
      <Animated.View style={[{ overflow: 'hidden', marginTop: 3 }, name]}>
        <Text numberOfLines={1} style={{ color: lit ? palette.ink : palette.muted, fontSize: 11, lineHeight: LABEL }}>{label}</Text>
      </Animated.View>
    </>
  );
}

function Glow({ slot, lit, children }: { slot: number; lit: boolean; children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const shown = useAnimatedStyle(() => {
    const base = tabSlide.base.get();
    return { opacity: base >= AWAY_SLOT ? (lit ? 1 : 0) : nearness(slot, base, tabSlide.drag.get(), width) };
  });
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, shown]}>{children}</Animated.View>;
}
