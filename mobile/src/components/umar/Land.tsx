import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { FOUR } from '@shared/scenes/umar';
import { Group, Grow, Layer } from '../caliphs/parts';
import { UMAR_LAYERS } from './art';
import { counts } from './laterModel';
import { mix, on, PUSH, type Frame } from './model';
import { companionPhrases, LAST_NAME, MOVE, PAGE_KEYS, settledRows, UMAR_ROW } from './sceneModel';

type Shot = { f: Frame; k: number; t: SharedValue<number>; life: SharedValue<number> };

const PAGE = { w: 440, h: 956 } as const;
const NEAR = 1;
const TALL = 900;
const COMES_FROM = 1.06;

const through = (now: number, from: number, to: number) => { 'worklet'; return Math.max(0, Math.min(1, (now - from) / (to - from))); };

function Rise({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.rise;
  const climb = (now: number, down: number) => { 'worklet'; return { y: down * settledRows(f, now) / (LAST_NAME + UMAR_ROW) }; };
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.far} k={k} t={t} pose={now => { 'worklet'; return climb(now, 40); }} />
    <Layer art={art.near} k={k} t={t} pose={now => { 'worklet'; return climb(now, 90); }} />
    <Layer art={art.town} k={k} t={t} pose={now => { 'worklet'; return climb(now, 150); }} />
  </>;
}

function Roofs({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.roofs;
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.town} k={k} />
    <Layer art={art.lamp} k={k} t={t} pose={now => { 'worklet'; return { o: on(f, now, 'adawi', MOVE) }; }} />
  </>;
}

function Door({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.door;
  const last = f.when[`h${companionPhrases() - 1}`];
  const first = f.when.h0;
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.town} k={k} />
    <Grow art={art.path} k={k} t={t} grown={now => { 'worklet'; return through(now, first, last); }} />
    <Layer art={art.lamp} k={k} t={t} pose={now => { 'worklet'; return { o: on(f, now, 't0', MOVE) }; }} />
  </>;
}

function Slope({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.slope;
  const seen = (now: number, down: number) => { 'worklet'; return { y: down * (on(f, now, 'l1', 0.4) + on(f, now, 'l2', 0.4)) / 2 }; };
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.far} k={k} t={t} pose={now => { 'worklet'; return seen(now, 6); }} />
    <Layer art={art.main} k={k} t={t} pose={now => { 'worklet'; return seen(now, 14); }} />
    <Layer art={art.near} k={k} t={t} pose={now => { 'worklet'; return seen(now, 28); }} />
  </>;
}

function Plain({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.plain;
  const near = f.film || f.H >= TALL;
  const lit = (now: number, key: string) => { 'worklet'; return { o: on(f, now, key, 0.6) }; };
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.land} k={k} />
    <Layer art={art.near1} k={k} t={t} pose={now => { 'worklet'; return { o: near ? on(f, now, 'amirT3', 0.6) : 0 }; }} />
    <Layer art={art.mid} k={k} t={t} pose={now => { 'worklet'; return lit(now, 'amirT4'); }} />
    <Layer art={art.last} k={k} t={t} pose={now => { 'worklet'; return lit(now, 'sweep'); }} />
    <Layer art={art.rock} k={k} />
  </>;
}

const TRUNKS = [['t0', 'e0'], ['t1', 'e1'], ['t2', 'e2'], ['t3', 'e3']] as const;

function Mosque({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.mosque;
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.town} k={k} />
    {TRUNKS.map(([trunk, edge], i) => [
      <Layer key={trunk} art={art[trunk]} k={k} />,
      <Layer key={edge} art={art[edge]} k={k} t={t} pose={now => { 'worklet'; return { o: on(f, now, `q${i}`, 0.5) }; }} />,
    ])}
    <Layer art={art.roof} k={k} />
  </>;
}

const STARS = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'] as const;

const LOWER = 70;

function Crowns({ f, k, t, life }: Shot) {
  const art = UMAR_LAYERS.crowns;
  const short = f.H < TALL;
  const sway = (beat: number, lag: number) => { 'worklet'; return { r: 0.7 * Math.sin(beat * 0.5 + lag) }; };
  return <>
    <Layer art={art.sky} k={k} />
    {STARS.map((star, i) => <Layer key={star} art={art[star]} k={k} t={t} life={life} pose={(now, beat) => {
      'worklet';
      const p = on(f, now, i < FOUR ? 'ashara' : `q${i}`, 0.5);
      const clear = short ? 1 - on(f, now, 'aB', 0.4) : 1;
      return { o: p * clear * (0.9 + 0.1 * Math.sin(beat * 1.1 + i * 2)), y: short ? LOWER : 0, s: mix(0.5, 1, p) };
    }} />)}
    <Layer art={art.back} k={k} pivot={[494, 520]} t={t} life={life} pose={(_, beat) => { 'worklet'; return sway(beat, 2); }} />
    <Layer art={art.left} k={k} pivot={[-22, 905]} t={t} life={life} pose={(_, beat) => { 'worklet'; return sway(beat, 0); }} />
    <Layer art={art.right} k={k} pivot={[462, 985]} t={t} life={life} pose={(_, beat) => { 'worklet'; return sway(beat, 4); }} />
  </>;
}

const PASS = [226, 745] as const;

function Wadi({ f, k, t }: Shot) {
  const art = UMAR_LAYERS.wadi;
  const from = f.when.mahbub;
  const to = f.when[`m${counts().mahbub - 1}`];
  const walk = (now: number, near: number) => { 'worklet'; return { s: 1 + near * through(now, from, to) }; };
  return <>
    <Layer art={art.sky} k={k} />
    <Group k={k} pivot={PASS} t={t} pose={now => { 'worklet'; return walk(now, 0.05); }}>
      <Layer art={art.floor} k={k} />
      <Layer art={art.back} k={k} />
    </Group>
    <Layer art={art.left} k={k} pivot={PASS} t={t} pose={now => { 'worklet'; return walk(now, 0.14); }} />
    <Layer art={art.right} k={k} pivot={PASS} t={t} pose={now => { 'worklet'; return walk(now, 0.14); }} />
  </>;
}

const LANDS = [
  { Drawn: Rise, from: undefined }, { Drawn: Roofs, from: 'family' }, { Drawn: Door, from: 'companion' }, { Drawn: Slope, from: 'khalifa' },
  { Drawn: Plain, from: 'amir' }, { Drawn: Mosque, from: 'rashidun' }, { Drawn: Crowns, from: 'ashara' }, { Drawn: Wadi, from: 'mahbub' },
] as const;

function Seen({ f, k, t, from, next, children }: { f: Frame; k: number; t: SharedValue<number>; from?: string; next?: string; children: ReactNode }) {
  const style = useAnimatedStyle(() => {
    const now = t.get();
    const come = from ? on(f, now, from, PUSH) : 1;
    const covered = next ? on(f, now, next, PUSH) >= 1 : false;
    return { opacity: covered ? 0 : come, transform: [{ scale: mix(COMES_FROM, 1, come) }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: (f.W - PAGE.w * k) / 2, top: f.H - PAGE.h * k, width: PAGE.w * k, height: PAGE.h * k }, style]}>{children}</Animated.View>;
}

export function Land({ f, t, life, page }: { f: Frame; t: SharedValue<number>; life: SharedValue<number>; page: number }) {
  const k = Math.max(f.W / PAGE.w, f.H / PAGE.h);
  const here = LANDS.findLastIndex(({ from }) => !from || PAGE_KEYS.indexOf(from) < page);
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H, overflow: 'hidden' }}>
      {LANDS.map(({ Drawn, from }, i) => (Math.abs(i - here) <= NEAR ? <Seen key={i} f={f} k={k} t={t} from={from} next={LANDS[i + 1]?.from}><Drawn f={f} k={k} t={t} life={life} /></Seen> : null))}
    </View>
  );
}

export function CoverLand({ width, height }: { width: number; height: number }) {
  const art = UMAR_LAYERS.slope;
  const k = Math.max(width / PAGE.w, height / PAGE.h);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: (width - PAGE.w * k) / 2, top: height - PAGE.h * k, width: PAGE.w * k, height: PAGE.h * k }}>
      <Layer art={art.sky} k={k} /><Layer art={art.far} k={k} /><Layer art={art.main} k={k} /><Layer art={art.near} k={k} />
    </View>
  );
}
