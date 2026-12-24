import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { CALIPH_ART } from '@/lib/theme';
import { mix } from '../umar/model';
import { CALIPH_LAYERS } from './art';
import { go, Group, Grow, Layer, part, Veil, type Shot } from './parts';

const GROUND = CALIPH_ART.ali.ground;

export function Ard({ k, t }: Shot) {
  const art = CALIPH_LAYERS.ard;
  return <>
    <Layer art={art.earth} k={k} />
    <Layer art={art.grain} k={k} t={t} pose={(now) => { 'worklet'; const p = go(now, 1); return { o: Math.min(1, p * 2), y: -46 * (1 - p) }; }} />
  </>;
}

export function Masjid({ k, t, life, from, cue }: Shot) {
  const art = CALIPH_LAYERS.masjid;
  const { dust, wipe } = cue;
  return <>
    <Layer art={art.back} k={k} />
    <Layer art={art.pool} k={k} />
    <Layer art={art.mid} k={k} pivot={[220, 400]} t={t} pose={(now) => { 'worklet'; return { s: mix(1.05, 1, go(now, from + 1)) }; }} />
    <Layer art={art.shaft} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { o: 0.62 + 0.08 * Math.sin(beat * 0.5) }; }} />
    <Layer art={art.dust} k={k} t={t} pose={(now) => { 'worklet'; const p = go(now, dust); return { o: p * (1 - 0.75 * go(now, wipe)), y: -34 * (1 - p) + 8 * go(now, wipe) }; }} />
    <Layer art={art.near} k={k} pivot={[220, 400]} t={t} pose={(now) => { 'worklet'; return { s: mix(1.14, 1, go(now, from + 1)) }; }} />
    <Layer art={art.roof} k={k} />
  </>;
}

const SLICES = 16;
const SWAY = 4.6;
const WAVE = 0.42;

function Slice({ i, shot: { k, life } }: { i: number; shot: Shot }) {
  const cloth = CALIPH_LAYERS.rayah.cloth;
  const wide = (cloth.w * k) / SLICES;
  const loose = (i + 0.5) / SLICES;
  const style = useAnimatedStyle(() => {
    const phase = life.get() * 2 - i * WAVE;
    const reach = SWAY * k * loose;
    return { transform: [{ translateY: reach * Math.sin(phase) }, { skewY: `${Math.atan((-WAVE * reach * Math.cos(phase)) / wide)}rad` }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: cloth.x * k + i * wide, top: cloth.y * k, width: wide + 0.6, height: cloth.h * k, overflow: 'hidden' }, style]}>
      <Animated.Image source={cloth.source} resizeMode="stretch" fadeDuration={0} accessible={false} style={{ position: 'absolute', left: -i * wide, top: 0, width: cloth.w * k, height: cloth.h * k }} />
    </Animated.View>
  );
}

const PLANTED = 190;

export function Rayah(shot: Shot) {
  const { k, t, life, cue: { night, dawn, raise } } = shot;
  const art = CALIPH_LAYERS.rayah;
  const up = (now: number) => { 'worklet'; return go(now, raise); };
  return <>
    <Layer art={art.night} k={k} />
    <Layer art={art.dawn} k={k} t={t} pose={(now) => { 'worklet'; return { o: go(now, dawn) }; }} />
    <Layer art={art.far} k={k} />
    <Layer art={art.hill} k={k} />
    <Layer art={art.low} k={k} />
    <Group k={k} t={t} pose={(now) => { 'worklet'; const p = up(now); return { o: Math.min(1, p * 5), y: PLANTED * (1 - p) }; }}>
      <Layer art={art.pole} k={k} />
      <Group k={k} pivot={[216, 240]} t={t} pose={(now) => { 'worklet'; return { sx: mix(0.14, 1, part(now, raise, 0.45, 1)) }; }}>
        <View>{Array.from({ length: SLICES }, (_, i) => <Slice key={i} i={i} shot={shot} />)}</View>
      </Group>
    </Group>
    <Layer art={art.front} k={k} />
    <Veil tone={GROUND} t={t} shade={(now) => { 'worklet'; return 0.34 * go(now, night) * (1 - go(now, dawn)); }} />
    <Layer art={art.lamps} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { o: go(now, night) * (1 - 0.9 * go(now, dawn)) * (0.93 + 0.07 * Math.sin(beat * 2.3)) }; }} />
  </>;
}

const LAMPS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

function Lamp({ i, shot: { k, t, life, cue } }: { i: (typeof LAMPS)[number]; shot: Shot }) {
  const { lamps } = cue;
  return <Layer art={CALIPH_LAYERS.tabuk[`lamp${i}`]} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { o: part(now, lamps, i * 0.1, 0.3 + i * 0.1) * (0.93 + 0.07 * Math.sin(beat * 1.9 + i * 1.7)) }; }} />;
}

export function Tabuk(shot: Shot) {
  const { k, t, cue: { night, lamps } } = shot;
  const art = CALIPH_LAYERS.tabuk;
  return <>
    <Layer art={art.day} k={k} />
    <Layer art={art.night} k={k} t={t} pose={(now) => { 'worklet'; return { o: 0.5 * go(now, night) + 0.5 * go(now, lamps) }; }} />
    <Layer art={art.far} k={k} />
    <Layer art={art.land} k={k} />
    <Layer art={art.town} k={k} />
    <Veil tone={GROUND} t={t} shade={(now) => { 'worklet'; return 0.18 * go(now, night) + 0.14 * go(now, lamps); }} />
    {LAMPS.map(i => <Lamp key={i} i={i} shot={shot} />)}
  </>;
}

const GRAIN_FOOT = [220, 404] as const;
const APART = 13;

export function Habbah({ k, t, life, cue }: Shot) {
  const art = CALIPH_LAYERS.habbah;
  const { split, promise, loves } = cue;
  const half = (now: number, side: number) => { 'worklet'; const p = go(now, split); return { o: Math.min(1, p * 8), x: side * 5 * p, r: side * APART * p }; };
  const leaf = (now: number, beat: number, step: number, from: number, sway: number) => { 'worklet'; const p = part(now, step, from, from + 0.55); return { s: p, o: Math.min(1, p * 4), r: sway * Math.sin(beat * 0.9) }; };
  return <>
    <Layer art={art.dim} k={k} />
    <Layer art={art.bright} k={k} t={t} pose={(now) => { 'worklet'; return { o: 0.4 * go(now, promise) + 0.6 * go(now, loves) }; }} />
    <Layer art={art.soil} k={k} />
    <Grow art={art.root} k={k} t={t} grown={(now) => { 'worklet'; return part(now, split, 0.35, 1); }} />
    <Grow art={art.stem} k={k} up t={t} grown={(now) => { 'worklet'; return 0.45 * part(now, split, 0.35, 1) + 0.55 * go(now, promise); }} />
    <Layer art={art.leafR} k={k} pivot={[220, 214]} t={t} life={life} pose={(now, beat) => { 'worklet'; return leaf(now, beat, promise, 0.45, 1.4); }} />
    <Layer art={art.leafL} k={k} pivot={[220, 186]} t={t} life={life} pose={(now, beat) => { 'worklet'; return leaf(now, beat, loves, 0.05, -1.4); }} />
    <Layer art={art.leafT} k={k} pivot={[220, 156]} t={t} life={life} pose={(now, beat) => { 'worklet'; return leaf(now, beat, loves, 0.4, 1.8); }} />
    <Layer art={art.left} k={k} pivot={GRAIN_FOOT} t={t} pose={(now) => { 'worklet'; return half(now, -1); }} />
    <Layer art={art.right} k={k} pivot={GRAIN_FOOT} t={t} pose={(now) => { 'worklet'; return half(now, 1); }} />
    <Layer art={art.whole} k={k} t={t} pose={(now) => { 'worklet'; return { o: 1 - part(now, split, 0.15, 0.35) }; }} />
  </>;
}
