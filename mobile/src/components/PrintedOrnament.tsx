import { memo, useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MUSHAF_FRAME } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { Text } from '@/ui/Text';

type P = [number, number];
type Map2 = (u: number, v: number) => P;
const f = (n: number) => n.toFixed(2);

const pen = (at: Map2) => {
  let d = '';
  const pt = (u: number, v: number) => at(u, v).map(f).join(' ');
  const self = {
    m: (u: number, v: number) => { d += `M${pt(u, v)}`; return self; },
    l: (u: number, v: number) => { d += `L${pt(u, v)}`; return self; },
    q: (a: number, b: number, u: number, v: number) => { d += `Q${pt(a, b)} ${pt(u, v)}`; return self; },
    c: (a: number, b: number, e: number, g: number, u: number, v: number) => { d += `C${pt(a, b)} ${pt(e, g)} ${pt(u, v)}`; return self; },
    z: () => { d += 'Z'; return self; },
    leaf: (u: number, v: number, angle: number, len: number, wide: number) => {
      const c = Math.cos(angle), s = Math.sin(angle);
      const to = (x: number, y: number): P => [u + x * c - y * s, v + x * s + y * c];
      const [a, b, t] = [to(len * 0.35, wide), to(len * 0.35, -wide), to(len, 0)];
      return self.m(u, v).q(a[0], a[1], t[0], t[1]).q(b[0], b[1], u, v).z();
    },
    dot: (u: number, v: number, r: number) => { const k = r * 0.5523; return self.m(u + r, v).c(u + r, v + k, u + k, v + r, u, v + r).c(u - k, v + r, u - r, v + k, u - r, v).c(u - r, v - k, u - k, v - r, u, v - r).c(u + k, v - r, u + r, v - k, u + r, v).z(); },
    get d() { return d; },
  };
  return self;
};
type Layers = { ground: string; vine: string; leaves: string; bloom: string; heart: string };
const add = (into: Layers, more: Partial<Layers>) => { (Object.keys(more) as (keyof Layers)[]).forEach(key => { into[key] += more[key] ?? ''; }); };

const flower = (at: Map2, u: number, v: number, r: number, petals = 6, turn = 0): Partial<Layers> => {
  const bloom = pen(at), heart = pen(at);
  for (let i = 0; i < petals; i++) bloom.leaf(u, v, turn + (i * 2 * Math.PI) / petals, r, r * 0.55);
  heart.dot(u, v, r * 0.28);
  return { bloom: bloom.d, heart: heart.d };
};

const PERIOD = 2.93;
function side(at: Map2, length: number, band: number): Layers {
  const out: Layers = { ground: '', vine: '', leaves: '', bloom: '', heart: '' };
  const count = Math.max(1, Math.round(length / (band * PERIOD)));
  const p = length / count, mid = band * 0.53, wave = band * 0.24;
  const ground = pen(at).m(0, band);
  ground.l(0, band * 0.17);
  for (let i = 0; i < count * 2; i++) {
    const u = (i * p) / 2, w = p / 2;
    ground.c(u + w * 0.22, band * 0.17, u + w * 0.3, band * 0.05, u + w / 2, 0).c(u + w * 0.7, band * 0.05, u + w * 0.78, band * 0.17, u + w, band * 0.17);
  }
  ground.l(length, band).z();
  out.ground = ground.d;
  const vine = pen(at).m(0, mid);
  for (let i = 0; i < count; i++) {
    const u = i * p;
    vine.c(u + p * 0.18, mid - wave * 1.9, u + p * 0.32, mid - wave * 1.9, u + p / 2, mid).c(u + p * 0.68, mid + wave * 1.9, u + p * 0.82, mid + wave * 1.9, u + p, mid);
    const leaves = pen(at);
    leaves.leaf(u + p * 0.12, mid - wave * 0.8, 1.05, band * 0.42, band * 0.13).leaf(u + p * 0.38, mid - wave * 0.8, 2.1, band * 0.42, band * 0.13)
      .leaf(u + p * 0.62, mid + wave * 0.8, -1.05, band * 0.42, band * 0.13).leaf(u + p * 0.88, mid + wave * 0.8, -2.1, band * 0.42, band * 0.13);
    out.leaves += leaves.d;
    add(out, flower(at, u + p / 2, mid, band * 0.34));
    out.bloom += pen(at).leaf(u + p - band * 0.2, mid, 0, band * 0.4, band * 0.16).d;
  }
  out.bloom += pen(at).leaf(-band * 0.2, mid, 0, band * 0.4, band * 0.16).d;
  out.vine = vine.d;
  return out;
}

const Drawn = ({ layers, palette }: { layers: Layers; palette: Palette }) => {
  const tone = MUSHAF_FRAME[palette.scheme];
  return <>
    <Path d={layers.ground} fill={tone.ground} />
    <Path d={layers.vine} fill="none" stroke={tone.vine} strokeWidth={0.8} />
    <Path d={layers.leaves} fill={tone.vine} />
    <Path d={layers.bloom} fill={tone.bloom} />
    <Path d={layers.heart} fill={tone.heart} />
  </>;
};

const GAP = 1;
const RULES = 2.6;
type Size = { width: number; height: number };

const Strip = ({ layers, rules, palette, width, height, place }: { layers: Layers; rules: (inset: number) => string; palette: Palette; place: { top?: number; bottom?: number; left?: number; right?: number } } & Size) => {
  const tone = MUSHAF_FRAME[palette.scheme];
  return (
    <Svg style={{ position: 'absolute', ...place }} width={width} height={height}>
      <Drawn layers={layers} palette={palette} />
      <Path d={rules(0.7)} fill="none" stroke={tone.pale} strokeWidth={1.4} strokeLinecap="square" />
      <Path d={rules(1.9)} fill="none" stroke={tone.line} strokeWidth={0.8} strokeLinecap="square" />
    </Svg>
  );
};

function strips({ width, height }: Size, room: number) {
  const band = room - GAP - RULES, start = GAP + band;
  const across = (flip: boolean): Layers => {
    const y = (v: number) => (flip ? room - v : v);
    const all = side((u, v) => [start + u, y(GAP + v)], width - start * 2, band);
    for (const right of [false, true]) {
      const at: Map2 = (u, v) => [right ? width - GAP - u : GAP + u, y(GAP + v)];
      all.ground += pen(at).m(band, band).l(band, band * 0.17).c(band * 0.7, band * 0.17, band * 0.6, band * 0.02, 0, 0).c(band * 0.02, band * 0.6, band * 0.17, band * 0.7, band * 0.17, band).z().d;
      add(all, flower(at, band * 0.58, band * 0.58, band * 0.4, 8, Math.PI / 8));
    }
    return all;
  };
  const down = (flip: boolean) => side((u, v) => [flip ? room - GAP - v : GAP + v, start + u], height - start * 2, band);
  const flat = (flip: boolean) => (inset: number) => { const y = flip ? room - start - inset : start + inset; return `M${start + inset} ${y}H${width - start - inset}`; };
  const upright = (flip: boolean) => (inset: number) => { const x = flip ? room - start - inset : start + inset; return `M${x} ${start + inset}V${height - start - inset}`; };
  return [
    { layers: down(false), rules: upright(false), width: room, height, place: { top: 0, left: 0 } },
    { layers: down(true), rules: upright(true), width: room, height, place: { top: 0, right: 0 } },
    { layers: across(false), rules: flat(false), width, height: room, place: { top: 0, left: 0 } },
    { layers: across(true), rules: flat(true), width, height: room, place: { bottom: 0, left: 0 } },
  ];
}

export const PrintedFrame = memo(function PrintedFrame({ out = 0, room, palette }: { out?: number; room: number; palette: Palette }) {
  const [{ width, height }, setSize] = useState<Size>({ width: 0, height: 0 });
  const sides = useMemo(() => (width && height ? strips({ width, height }, room) : []), [width, height, room]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: -out, bottom: -out, left: -out, right: -out }}
      onLayout={event => { const { width: w, height: h } = event.nativeEvent.layout; setSize({ width: w, height: h }); }}>
      {sides.map((strip, at) => <Strip key={at} {...strip} palette={palette} />)}
    </View>
  );
});

const cartouche = (cx: number, cy: number, half: number, tall: number) => {
  const at: Map2 = (u, v) => [cx + u, cy + v];
  const t = tall / 2, e = t * 0.95;
  return pen(at).m(-half, 0).c(-half + e * 0.5, -t * 0.15, -half + e * 0.35, -t * 0.62, -half + e, -t * 0.7).c(-half + e * 1.2, -t, -half + e * 1.4, -t, -half + e * 1.7, -t)
    .l(half - e * 1.7, -t).c(half - e * 1.4, -t, half - e * 1.2, -t, half - e, -t * 0.7).c(half - e * 0.35, -t * 0.62, half - e * 0.5, -t * 0.15, half, 0)
    .c(half - e * 0.5, t * 0.15, half - e * 0.35, t * 0.62, half - e, t * 0.7).c(half - e * 1.2, t, half - e * 1.4, t, half - e * 1.7, t)
    .l(-half + e * 1.7, t).c(-half + e * 1.4, t, -half + e * 1.2, t, -half + e, t * 0.7).c(-half + e * 0.35, t * 0.62, -half + e * 0.5, t * 0.15, -half, 0).z().d;
};

export const PrintedTitle = memo(function PrintedTitle({ out = 0, width, height, ring, palette }: { out?: number; ring: number; palette: Palette } & Size) {
  const tone = MUSHAF_FRAME[palette.scheme];
  const half = width * 0.27, cy = height / 2, medal = ring * 0.3 + ring / 2;
  const layers = useMemo(() => {
    const out: Layers = { ground: `M0 0H${width}V${height}H0Z`, vine: '', leaves: '', bloom: '', heart: '' };
    for (const dir of [1, -1]) {
      const at: Map2 = (u, v) => [dir > 0 ? u : width - u, cy + v];
      const from = medal + ring * 0.8, to = width / 2 - half + 4, long = to - from, up = height * 0.3;
      for (const flip of [1, -1]) {
        out.vine += pen(at).m(from, 0).c(from + long * 0.2, flip * up * 1.3, from + long * 0.5, flip * up * 1.3, from + long * 0.62, flip * up * 0.5).c(from + long * 0.7, 0, from + long * 0.5, -flip * up * 0.1, from + long * 0.46, flip * up * 0.42).d;
        out.leaves += pen(at).leaf(from + long * 0.18, flip * up * 0.62, flip * 0.1, height * 0.17, height * 0.05).leaf(from + long * 0.6, flip * up * 0.62, flip * 1.0, height * 0.18, height * 0.055)
          .leaf(from + long * 0.66, flip * up * 0.42, flip * 0.35, height * 0.2, height * 0.06).leaf(from + long * 0.02, flip * up * 0.95, flip * -2.6, height * 0.2, height * 0.06).d;
        add(out, flower(at, from + long * 0.92, flip * up * 1.08, height * 0.085, 5));
        add(out, flower(at, height * 0.13, flip * (cy - height * 0.13), height * 0.075, 4));
      }
      add(out, flower(at, from + long * 0.34, 0, height * 0.1, 6));
    }
    const left: Map2 = (u, v) => [u, cy + v];
    out.leaves += pen(left).dot(medal, 0, ring * 0.5).d;
    add(out, flower(left, medal, 0, ring * 0.44, 8, Math.PI / 8));
    return out;
  }, [width, height, ring, half, cy, medal]);
  return (
    <Svg pointerEvents="none" style={{ position: 'absolute', top: -out, left: -out }} width={width} height={height}>
      <Drawn layers={layers} palette={palette} />
      <Path d={cartouche(width / 2, cy, half, height * 0.8)} fill={palette.card} stroke={tone.vine} strokeWidth={1.2} />
      <Path d={`M0.6 0.6H${width - 0.6}V${height - 0.6}H0.6Z`} fill="none" stroke={tone.line} strokeWidth={1.2} />
      <Path d={`M2.4 2.4H${width - 2.4}V${height - 2.4}H2.4Z`} fill="none" stroke={tone.vine} strokeWidth={0.8} />
    </Svg>
  );
});

export const PrintedBadge = memo(function PrintedBadge({ label, palette }: { label: string; palette: Palette }) {
  const [{ width, height }, setSize] = useState<Size>({ width: 0, height: 0 });
  const tone = MUSHAF_FRAME[palette.scheme];
  return (
    <View style={{ height: 24, paddingHorizontal: 20, justifyContent: 'center' }} onLayout={event => { const { width: w, height: h } = event.nativeEvent.layout; setSize({ width: w, height: h }); }}>
      {width > 0 && (
        <Svg pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0 }} width={width} height={height}>
          <Path d={cartouche(width / 2, height / 2, width / 2 - 0.5, height - 1)} fill={tone.ground} stroke={tone.line} strokeWidth={0.8} />
          <Path d={cartouche(width / 2, height / 2, width / 2 - 4, height - 4)} fill={palette.card} stroke={tone.vine} strokeWidth={0.7} />
        </Svg>
      )}
      <Text style={{ color: palette.ink, fontSize: 11, lineHeight: 18 }}>{label}</Text>
    </View>
  );
});
