import { memo, type ReactNode } from 'react';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { calledBy, MEETS_LINE, nasabRef, prophetColumn, type Caliph } from '@shared/scenes/caliphs';
import type { CaliphTimeline } from '@shared/scenes/caliphText';
import { RADI } from '@shared/scenes/umar';
import { Text } from '@/ui/Text';
import { CALIPH_ART, UI_FONT } from '@/lib/theme';
import { mix, sceneLine } from '../umar/model';
import type { CaliphFrame } from './frame';
import { go, part } from './parts';

const RISE = 16;
const PITCH_MOST = 92;
const ABOVE = 3.5;
const KUNYA = 0.8;
const KUNYA_BELOW = 1.5;
const NAME_OF_PITCH = 0.62;
const LINE = 1.5;

function Placed({ x, y, w, h, t, shown, children }: { x: number; y: number; w: number; h: number; t: SharedValue<number>; shown: (now: number) => { o: number; x?: number; y?: number; s?: number }; children: ReactNode }) {
  const style = useAnimatedStyle(() => { const at = shown(t.get()); return { opacity: at.o, transform: [{ translateX: at.x ?? 0 }, { translateY: at.y ?? 0 }, { scale: at.s ?? 1 }] }; });
  return <Animated.View style={[{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, alignItems: 'center', justifyContent: 'center' }, style]}>{children}</Animated.View>;
}

function Stem({ x, from, to, tone, t, grown }: { x: number; from: number; to: number; tone: string; t: SharedValue<number>; grown: (now: number) => number }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: grown(t.get()) }] }));
  return <Animated.View style={[{ position: 'absolute', left: x - LINE / 2, top: to, width: LINE, height: Math.max(0, from - to), backgroundColor: tone, transformOrigin: 'bottom center' }, style]} />;
}

function Arm({ x, to, y, tone, t, grown }: { x: number; to: number; y: number; tone: string; t: SharedValue<number>; grown: (now: number) => number }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: grown(t.get()) }] }));
  return <Animated.View style={[{ position: 'absolute', left: Math.min(x, to), top: y - LINE / 2, width: Math.abs(to - x), height: LINE, backgroundColor: tone, transformOrigin: x < to ? 'left center' : 'right center' }, style]} />;
}

export const Nasab = memo(function Nasab({ caliph, times, f, t }: { caliph: Caliph; times: CaliphTimeline; f: CaliphFrame; t: SharedValue<number> }) {
  const { ink, mute, lit } = CALIPH_ART[caliph.key];
  const { prophet, meets } = times.names;
  const [given, ...above] = caliph.nasab;
  const first = calledBy(caliph);
  const known = first !== given;
  const shared = above[above.length - 1];
  const own = above.slice(0, -1);
  const his = prophetColumn(caliph);
  const rest = caliph.name.slice(first.length + 1);
  const rows = Math.max(own.length + 1, his.length);
  const wide = f.W - f.left - f.right;
  const centre = f.left + wide / 2;
  const right = f.left + wide * 0.76;
  const left = f.left + wide * 0.25;
  const low = f.film ? f.bottom - 48 : f.H * (f.H < 720 ? 0.76 : 0.64);
  const room = low - f.top;
  const name = Math.min(f.name, (room * NAME_OF_PITCH) / (rows - 1 + NAME_OF_PITCH * (ABOVE + 3)));
  const joinTall = name * ABOVE;
  const spare = room - name * 3 - joinTall;
  const pitch = Math.min(PITCH_MOST, spare / (rows - 1));
  const slack = (spare - pitch * (rows - 1)) / 2;
  const foot = low - slack;
  const rowY = (row: number) => foot - row * pitch;
  const joint = rowY(rows - 1) - joinTall * 0.82;
  const half = name * 0.78;
  const clear = Math.min(name * 3.2, wide * 0.21);
  const mid = (f.top + low) / 2;
  const settles = known ? foot + name * KUNYA_BELOW : foot;
  const drop = mid - f.big * 0.2 - settles;
  const line = sceneLine(name);
  const word = { fontFamily: UI_FONT, fontSize: name, lineHeight: line, textAlign: 'center' as const };
  const big = { fontFamily: UI_FONT, fontSize: f.big, lineHeight: sceneLine(f.big), textAlign: 'center' as const };
  const rise = (step: number) => (now: number) => { 'worklet'; const p = go(now, step); return { o: p, y: RISE * (1 - p) }; };
  const small = (known ? name * KUNYA : name) / f.big;
  return <>
    <Placed x={centre} y={mid + f.big * 1.05} w={wide} h={line * 1.6} t={t} shown={now => { 'worklet'; return { o: 1 - part(now, 1, 0.1, 0.5) }; }}>
      <Text style={{ ...word, fontSize: f.big * 0.5, lineHeight: sceneLine(f.big * 0.5), color: lit }}>{`${rest} `}<Text style={{ fontSize: f.big * 0.34, color: ink }}>{RADI}</Text></Text>
    </Placed>
    <Placed x={right} y={settles} w={wide} h={sceneLine(f.big)} t={t} shown={now => { 'worklet'; const p = go(now, 1); return { o: 1, x: mix(centre - right, 0, p), y: mix(drop, 0, p), s: mix(1, small, p) }; }}>
      <Text style={{ ...big, color: ink }}>{first}</Text>
    </Placed>
    {known ? <Placed x={right} y={foot} w={wide / 2} h={line} t={t} shown={now => { 'worklet'; const p = part(now, 1, 0.45, 1); return { o: p, y: RISE * (1 - p) }; }}><Text style={{ ...word, color: ink }}>{given}</Text></Placed> : null}
    {own.map((father, i) => <Placed key={`o${i}`} x={right} y={rowY(i + 1)} w={wide / 2} h={line} t={t} shown={rise(i + 1)}><Text style={{ ...word, color: ink }}>{father}</Text></Placed>)}
    {own.map((_, i) => <Stem key={`s${i}`} x={right} from={rowY(i) - half} to={rowY(i + 1) + half} tone={mute} t={t} grown={now => { 'worklet'; return go(now, i + 1); }} />)}
    {his.map((father, i) => (
      <Placed key={`h${i}`} x={left} y={rowY(i)} w={wide / 2 + 20} h={line} t={t} shown={now => { 'worklet'; const p = part(now, prophet, 0.6 * (i / his.length), 0.4 + 0.6 * (i / his.length)); return { o: p, y: RISE * (1 - p) }; }}>
        <Text style={{ ...word, fontSize: i ? name : name * 0.88, color: ink }}>{father}</Text>
      </Placed>
    ))}
    {his.slice(1).map((_, i) => <Stem key={`p${i}`} x={left} from={rowY(i) - half} to={rowY(i + 1) + half} tone={mute} t={t} grown={now => { 'worklet'; return part(now, prophet, 0.6 * ((i + 1) / his.length), 0.4 + 0.6 * ((i + 1) / his.length)); }} />)}
    <Stem x={right} from={rowY(own.length) - half} to={joint} tone={lit} t={t} grown={now => { 'worklet'; return part(now, meets, 0.05, 0.5); }} />
    <Stem x={left} from={rowY(his.length - 1) - half} to={joint} tone={lit} t={t} grown={now => { 'worklet'; return part(now, meets, 0.05, 0.5); }} />
    <Arm x={right} to={centre + clear} y={joint} tone={lit} t={t} grown={now => { 'worklet'; return part(now, meets, 0.4, 0.8); }} />
    <Arm x={left} to={centre - clear} y={joint} tone={lit} t={t} grown={now => { 'worklet'; return part(now, meets, 0.4, 0.8); }} />
    <Placed x={centre} y={joint - name * 0.12} w={wide} h={sceneLine(name * 1.5)} t={t} shown={now => { 'worklet'; const p = part(now, meets, 0.55, 1); return { o: p, s: mix(0.86, 1, p) }; }}>
      <Text style={{ ...word, fontSize: name * 1.4, lineHeight: sceneLine(name * 1.4), color: lit }}>{shared}</Text>
    </Placed>
    <Placed x={centre} y={joint - name * 2.3} w={wide} h={line} t={t} shown={rise(meets)}>
      <Text style={{ ...word, fontSize: name * 0.72, color: ink }}>{MEETS_LINE}</Text>
    </Placed>
    <Placed x={centre} y={f.bottom - 18} w={wide} h={36} t={t} shown={now => { 'worklet'; return { o: go(now, 1) }; }}>
      <Text style={{ fontFamily: UI_FONT, fontSize: 11, lineHeight: 18, color: mute, textAlign: 'center' }}>{nasabRef(caliph)}</Text>
    </Placed>
  </>;
});
