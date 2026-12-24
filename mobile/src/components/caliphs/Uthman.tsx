import { ease, mix } from '../umar/model';
import { CALIPH_LAYERS } from './art';
import { go, Layer, part, slow, type Shot } from './parts';

export function Nur({ k, t, life }: Shot) {
  const art = CALIPH_LAYERS.nur;
  return <>
    <Layer art={art.sky} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { o: 0.93 + 0.07 * Math.sin(beat * 0.7) }; }} />
    <Layer art={art.far} k={k} t={t} pose={(now) => { 'worklet'; return { y: 12 * (1 - slow(now, 0, 6)) }; }} />
    <Layer art={art.town} k={k} />
  </>;
}

export function Nurayn({ k, t, life, cue }: Shot) {
  const art = CALIPH_LAYERS.nurayn;
  const { lights, house } = cue;
  const star = (now: number, beat: number, from: number, to: number, lag: number) => {
    'worklet';
    const p = part(now, lights, from, to);
    return { o: p * (0.92 + 0.08 * Math.sin(beat * 1.2 + lag)), y: 26 * (1 - p), s: mix(0.7, 1, p) };
  };
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.one} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return star(now, beat, 0.05, 0.6, 0); }} />
    <Layer art={art.two} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return star(now, beat, 0.4, 1, 2); }} />
    <Layer art={art.land} k={k} />
    <Layer art={art.windows} k={k} t={t} pose={(now) => { 'worklet'; return { o: go(now, house) }; }} />
  </>;
}

const WELL = [220, 262] as const;

export function Rumah({ k, t, life, cue }: Shot) {
  const art = CALIPH_LAYERS.rumah;
  const { dig, water, shine } = cue;
  const ring = (now: number, deep: number) => { 'worklet'; return { s: mix(1 - 0.045 * deep, 1, go(now, dig)) }; };
  return <>
    <Layer art={art.deep} k={k} />
    <Layer art={art.a3} k={k} pivot={WELL} t={t} pose={(now) => { 'worklet'; return ring(now, 3); }} />
    <Layer art={art.water} k={k} pivot={WELL} t={t} pose={(now) => { 'worklet'; const p = go(now, water); return { o: p, s: mix(0.62, 1, p) }; }} />
    <Layer art={art.shine} k={k} pivot={WELL} t={t} life={life} pose={(now, beat) => {
      'worklet';
      return { o: (0.55 * part(now, water, 0.5, 1) + 0.45 * go(now, shine)) * (0.88 + 0.12 * Math.sin(beat * 1.1)), x: 2.5 * Math.sin(beat * 0.6), r: 1.6 * Math.sin(beat * 0.45), s: mix(0.7, 1, go(now, water)) };
    }} />
    <Layer art={art.a2} k={k} pivot={WELL} t={t} pose={(now) => { 'worklet'; return ring(now, 2); }} />
    <Layer art={art.a1} k={k} pivot={WELL} t={t} pose={(now) => { 'worklet'; return ring(now, 1); }} />
    <Layer art={art.rim} k={k} />
  </>;
}

const AJAR = 0.12;

export function Gate({ k, t, life, cue }: Shot) {
  const art = CALIPH_LAYERS.gate;
  const { open1, shut1, open2, shut2, open3 } = cue;
  const open = (now: number) => { 'worklet'; return go(now, open1) - go(now, shut1) + go(now, open2) - go(now, shut2) + go(now, open3); };
  return <>
    <Layer art={art.back} k={k} />
    <Layer art={art.garden} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { x: 1.2 * Math.sin(beat * 0.8) }; }} />
    <Layer art={art.wall} k={k} />
    <Layer art={art.beam} k={k} pivot={[222, 406]} t={t} pose={(now) => { 'worklet'; const p = open(now); return { o: p, sx: mix(0.3, 1, p) }; }} />
    <Layer art={art.door} k={k} pivot={[170, 299]} t={t} pose={(now) => { 'worklet'; return { sx: mix(1, AJAR, open(now)) }; }} />
  </>;
}

const SHEETS = [[-190, -40, -26], [210, -90, 22], [-120, 130, 14], [170, 110, -18], [20, -230, 9]] as const;
const ROADS = [[18, 314], [102, 303], [222, 302], [338, 303], [422, 314]] as const;
const TABLE = [220, 386] as const;

function Sheet({ i, shot: { k, t, cue } }: { i: number; shot: Shot }) {
  const [x, y, r] = SHEETS[i];
  const { sheets, bound } = cue;
  return <Layer art={CALIPH_LAYERS.afaq.leaf} k={k} t={t} pose={(now) => {
    'worklet';
    const p = part(now, sheets, i * 0.12, 0.5 + i * 0.12);
    return { o: Math.min(1, p * 3) * (1 - go(now, bound)), x: mix(x, (i - 2) * 4, p), y: mix(y, -2 * i, p), r: mix(r, (i - 2) * 2.2, p) };
  }} />;
}

function Sent({ i, shot: { k, t, cue } }: { i: number; shot: Shot }) {
  const [x, y] = ROADS[i];
  const { send } = cue;
  return <Layer art={CALIPH_LAYERS.afaq.codex} k={k} pivot={TABLE} t={t} pose={(now) => {
    'worklet';
    const p = part(now, send, 0.04 * i, 0.84 + 0.04 * i);
    return { o: Math.min(1, p * 6), x: (x - TABLE[0]) * p, y: (y - TABLE[1]) * ease(p), s: mix(0.7, 0.15, p) };
  }} />;
}

export function Afaq(shot: Shot) {
  const { k, t, cue: { bound } } = shot;
  const art = CALIPH_LAYERS.afaq;
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.land} k={k} />
    {SHEETS.map((_, i) => <Sheet key={i} i={i} shot={shot} />)}
    {ROADS.map((_, i) => <Sent key={i} i={i} shot={shot} />)}
    <Layer art={art.codex} k={k} pivot={TABLE} t={t} pose={(now) => { 'worklet'; const p = go(now, bound); return { o: p, s: mix(0.86, 1, p) }; }} />
  </>;
}
