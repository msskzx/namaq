import { cloneElement, createContext, Fragment, isValidElement, useContext, type ComponentProps, type ReactNode } from 'react';
import { PixelRatio, Platform, StyleSheet, Text as NativeText, TextInput as NativeTextInput, type StyleProp, type TextStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { UI_FONT, UI_FONT_BOLD } from '@/lib/theme';
import { innerAlign, textDirection } from '@/lib/rtl';
import { UI_SCALE } from '@shared/quran/compareCardLook';
import { mushafMarkOrder } from '@shared/quran/quranText/markOrder';
import { CopyLine, useCopying } from '@/ui/copySlot';
import { inkFor, inkHitSlop, measuresWithoutRoom, textBox, type Ink } from '@/ui/inkRoom';

export { UI_SCALE };
const DEFAULT_SIZE = 14;

type Role = 'ui' | 'other';
const Inside = createContext<Role | null>(null);

const isBold = (weight: TextStyle['fontWeight']) => weight === 'bold' || Number(weight) >= 600;
const scaled = (value: number) => Math.round(value * UI_SCALE);

export function uiStyle(style: StyleProp<TextStyle>, parent: Role | null): { style: StyleProp<TextStyle>; role: Role } {
  const flat = StyleSheet.flatten(style) ?? {};
  if (flat.fontFamily || parent === 'other') return { style, role: 'other' };
  const bold = isBold(flat.fontWeight);
  const patch: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {};
  if (!parent || bold || flat.fontWeight !== undefined) patch.fontFamily = bold ? UI_FONT_BOLD : UI_FONT;
  if (bold) patch.fontWeight = 'normal';
  if (flat.fontSize !== undefined) patch.fontSize = scaled(flat.fontSize);
  else if (!parent) patch.fontSize = scaled(DEFAULT_SIZE);
  if (typeof flat.lineHeight === 'number') patch.lineHeight = scaled(flat.lineHeight);
  return { style: Object.keys(patch).length ? [style, patch] : style, role: 'ui' };
}

const NATIVE = Platform.OS !== 'web';

// see R0087
function inkOf(flat: TextStyle, scales: boolean): Ink | null {
  return NATIVE ? inkFor(flat, scales ? PixelRatio.getFontScale() : 1) : null;
}

function inMushafOrder(children: ReactNode): ReactNode {
  if (typeof children === 'string') return mushafMarkOrder(children);
  if (Array.isArray(children)) return children.map(inMushafOrder);
  if (isValidElement<{ children?: ReactNode }>(children) && children.type === Fragment) return cloneElement(children, { children: inMushafOrder(children.props.children) });
  return children;
}

type Held = ComponentProps<typeof NativeText>['ref'];
type Host = NonNullable<Parameters<Extract<NonNullable<Held>, (instance: never) => unknown>>[0]>;

function hand(ref: Held, host: Host): () => void {
  if (typeof ref === 'function') {
    const cleanup = ref(host);
    return typeof cleanup === 'function' ? cleanup : () => { ref(null as never); };
  }
  if (ref) ref.current = host;
  return () => { if (ref) ref.current = null as never; };
}

const AnimatedNative = Animated.createAnimatedComponent(NativeText);

type Moving = { moving?: AnimatedStyle<TextStyle> };

function RootText({ style, children, onLayout, ref, moving, ...props }: ComponentProps<typeof NativeText> & Moving) {
  const flat = StyleSheet.flatten(style) ?? {};
  const ink = inkOf(flat, props.allowFontScaling !== false);
  const placed = [style, textDirection(flat, NATIVE), ink?.style];
  const slop: Record<string, unknown> = ink ? { hitSlop: inkHitSlop(ink.room) } : {};
  if (moving) {
    return (
      <AnimatedNative selectable={false} {...props} {...slop} style={[...placed, moving]}
        onLayout={ink && onLayout ? event => onLayout(textBox(event, ink.room)) : onLayout}>{children}</AnimatedNative>
    );
  }
  const held = NATIVE ? (host: Host) => {
    measuresWithoutRoom(host, ink?.room ?? null);
    return hand(ref, host);
  } : ref;
  return (
    <NativeText selectable={false} {...props} {...slop} ref={held} style={placed}
      onLayout={ink && onLayout ? event => onLayout(textBox(event, ink.room)) : onLayout}>{children}</NativeText>
  );
}

export function MovingText({ style, children, moving, ...props }: ComponentProps<typeof NativeText> & Required<Moving>) {
  const ui = uiStyle(style, null);
  return <Inside.Provider value={ui.role}><RootText {...props} moving={moving} style={ui.style}>{inMushafOrder(children)}</RootText></Inside.Provider>;
}

export function Text({ style, children, ...props }: ComponentProps<typeof NativeText>) {
  const parent = useContext(Inside);
  const ui = uiStyle(style, parent);
  const copying = useCopying();
  const text = parent
    ? <NativeText selectable={false} {...props} style={[ui.style, innerAlign(StyleSheet.flatten(style) ?? {}, NATIVE)]}>{inMushafOrder(children)}</NativeText>
    : <RootText {...props} style={ui.style}>{inMushafOrder(children)}</RootText>;
  if (ui.role === parent) return text;
  const inside = <Inside.Provider value={ui.role}>{text}</Inside.Provider>;
  return copying && !parent ? <CopyLine>{inside}</CopyLine> : inside;
}

export function TextInput({ style, ...props }: ComponentProps<typeof NativeTextInput>) {
  return <NativeTextInput {...props} style={[{ minWidth: 0 }, uiStyle(style, null).style]} />;
}

