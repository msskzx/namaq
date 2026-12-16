import type { Insets, LayoutChangeEvent, TextStyle } from 'react-native';
import { INK_REACH } from '../lib/inkReach';

export type Reach = { ascent: number; descent: number; above: number; below: number; left: number; right: number };
export type Room = { top: number; bottom: number; left: number; right: number };

const REACH: Readonly<Record<string, Reach>> = INK_REACH;
const RN_DEFAULT_SIZE = 14;
const NO_ROOM: Room = { top: 0, bottom: 0, left: 0, right: 0 };

export function reachOf(family: string | undefined): Reach | undefined {
  return family ? REACH[family] : undefined;
}

export function inkRoom(reach: Reach, size: number, lineHeight?: number): Room {
  const natural = (reach.ascent + reach.descent) * size;
  const line = lineHeight ?? natural;
  const centredTop = line / 2 + ((reach.ascent - reach.descent) * size) / 2;
  const centredBottom = line - centredTop;
  const squeezedTop = line - reach.descent * size;
  const roomTop = line < natural ? Math.min(centredTop, squeezedTop) : centredTop;
  const over = (ink: number, room: number) => Math.max(0, Math.ceil(ink - room));
  return { top: over(reach.above * size, roomTop), bottom: over(reach.below * size, centredBottom), left: over(reach.left * size, 0), right: over(reach.right * size, 0) };
}

type Side = 'Top' | 'Bottom' | 'Left' | 'Right';
const ROOM_OF: Readonly<Record<Side, keyof Room>> = { Top: 'top', Bottom: 'bottom', Left: 'left', Right: 'right' };
const AXIS_OF: Readonly<Record<Side, 'Vertical' | 'Horizontal'>> = { Top: 'Vertical', Bottom: 'Vertical', Left: 'Horizontal', Right: 'Horizontal' };

const valueOf = (flat: TextStyle, kind: 'padding' | 'margin', side: Side) => flat[`${kind}${side}`] ?? flat[`${kind}${AXIS_OF[side]}`] ?? flat[kind] ?? 0;

const paintsItsBox = (flat: TextStyle) =>
  flat.backgroundColor !== undefined || !!flat.borderWidth || !!flat.borderTopWidth || !!flat.borderBottomWidth || !!flat.borderLeftWidth || !!flat.borderRightWidth || flat.overflow === 'hidden';

const writtenByDirection = (flat: TextStyle) =>
  [flat.paddingStart, flat.paddingEnd, flat.marginStart, flat.marginEnd].some(value => value !== undefined);

const numeric = (flat: TextStyle, sides: readonly Side[]) =>
  sides.every(side => typeof valueOf(flat, 'padding', side) === 'number' && typeof valueOf(flat, 'margin', side) === 'number');

const numbersOnly = (values: readonly unknown[]) => values.every(value => value === undefined || typeof value === 'number');

export type Ink = { style: TextStyle; room: Room };

export function inkFor(flat: TextStyle, fontScale: number): Ink | null {
  const reach = reachOf(flat.fontFamily);
  if (!reach || paintsItsBox(flat)) return null;
  const size = (flat.fontSize ?? RN_DEFAULT_SIZE) * fontScale;
  const full = inkRoom(reach, size, typeof flat.lineHeight === 'number' ? flat.lineHeight * fontScale : undefined);
  const vertical = numeric(flat, ['Top', 'Bottom']) && numbersOnly([flat.height, flat.minHeight, flat.maxHeight]);
  const horizontal = numeric(flat, ['Left', 'Right']) && !writtenByDirection(flat) && numbersOnly([flat.width, flat.minWidth, flat.maxWidth]);
  const room: Room = { ...NO_ROOM, ...(vertical ? { top: full.top, bottom: full.bottom } : {}), ...(horizontal ? { left: full.left, right: full.right } : {}) };
  if (!room.top && !room.bottom && !room.left && !room.right) return null;
  const style: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {};
  for (const side of Object.keys(ROOM_OF) as Side[]) {
    const pad = room[ROOM_OF[side]];
    if (!pad) continue;
    style[`padding${side}`] = (valueOf(flat, 'padding', side) as number) + pad;
    style[`margin${side}`] = (valueOf(flat, 'margin', side) as number) - pad;
  }
  const grow = (key: 'height' | 'minHeight' | 'maxHeight' | 'width' | 'minWidth' | 'maxWidth', extra: number) => {
    const value = flat[key];
    if (typeof value === 'number' && extra) style[key] = value + extra;
  };
  for (const key of ['height', 'minHeight', 'maxHeight'] as const) grow(key, room.top + room.bottom);
  for (const key of ['width', 'minWidth', 'maxWidth'] as const) grow(key, room.left + room.right);
  return { style, room };
}

export function inkHitSlop(room: Room): Insets {
  return { top: -room.top, bottom: -room.bottom, left: -room.left, right: -room.right };
}

export function textBox(event: LayoutChangeEvent, room: Room): LayoutChangeEvent {
  const { x, y, width, height } = event.nativeEvent.layout;
  return { ...event, nativeEvent: { ...event.nativeEvent, layout: { x: x + room.left, y: y + room.top, width: width - room.left - room.right, height: height - room.top - room.bottom } } };
}
