import { CALIPH_ART } from '@/lib/theme';
import { mix } from '../umar/model';
import { CALIPH_LAYERS } from './art';
import { go, Layer, part, slow, Veil, type Shot } from './parts';

const GROUND = CALIPH_ART['abu-bakr'].ground;

export const THAWR_MOUTH = [288, 724] as const;

export function Thawr({ k, t }: Shot) {
  const art = CALIPH_LAYERS.thawr;
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.far} k={k} t={t} pose={(now) => { 'worklet'; return { y: 14 * (1 - slow(now, 0, 7)) }; }} />
    <Layer art={art.hill} k={k} />
  </>;
}

const MOUTH = [220, 250] as const;

export function Cave({ k, t, life, from, cue }: Shot) {
  const art = CALIPH_LAYERS.cave;
  const { feet, dawn, third } = cue;
  const back = (now: number) => { 'worklet'; return slow(now, from, third); };
  return <>
    <Layer art={art.night} k={k} />
    <Layer art={art.dawn} k={k} t={t} pose={(now) => { 'worklet'; return { o: 0.35 * go(now, dawn) + 0.65 * go(now, third) }; }} />
    <Layer art={art.far} k={k} pivot={MOUTH} t={t} pose={(now) => { 'worklet'; return { s: mix(1.1, 1, back(now)) }; }} />
    <Layer art={art.rim} k={k} pivot={MOUTH} t={t} pose={(now) => { 'worklet'; return { s: mix(1.24, 1, back(now)) }; }} />
    <Layer art={art.floor} k={k} pivot={[220, 388]} t={t} life={life} pose={(now, beat) => { 'worklet'; return { o: (0.3 * go(now, feet) + 0.7 * go(now, third)) * (0.95 + 0.05 * Math.sin(beat * 0.9)), sy: mix(0.5, 1, go(now, third)) }; }} />
    <Layer art={art.near} k={k} pivot={MOUTH} t={t} pose={(now) => { 'worklet'; return { s: mix(1.45, 1, back(now)) }; }} />
    <Veil tone={GROUND} t={t} shade={(now) => { 'worklet'; return 0.5 - 0.25 * go(now, feet) - 0.25 * go(now, dawn); }} />
  </>;
}

const TREMOR = 2.6;

export function Uhud({ k, t, life, cue }: Shot) {
  const art = CALIPH_LAYERS.uhud;
  const { shake, still, bright } = cue;
  const tremor = (now: number, beat: number, speed: number, lag: number) => { 'worklet'; return TREMOR * go(now, shake) * (1 - go(now, still)) * Math.sin(beat * speed + lag); };
  return <>
    <Layer art={art.dim} k={k} />
    <Layer art={art.bright} k={k} t={t} pose={(now) => { 'worklet'; return { o: go(now, bright) }; }} />
    <Layer art={art.back} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { x: 0.5 * tremor(now, beat, 17, 1), y: 0.25 * tremor(now, beat, 23, 0) }; }} />
    <Layer art={art.main} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { x: tremor(now, beat, 19, 0), y: 0.4 * tremor(now, beat, 26, 2) }; }} />
    <Layer art={art.front} k={k} t={t} life={life} pose={(now, beat) => { 'worklet'; return { x: 0.3 * tremor(now, beat, 15, 2) }; }} />
  </>;
}

const HIS = 2;
const DOORS = [0, 1, 3, 4] as const;
const AJAR = 0.16;

function Door({ i, order, shot: { k, t, cue } }: { i: 0 | 1 | 2 | 3 | 4; order?: number; shot: Shot }) {
  const art = CALIPH_LAYERS.doors;
  const { shut } = cue;
  const closed = (now: number) => { 'worklet'; return order === undefined ? 0 : part(now, shut, 0.05 + order * 0.15, 0.55 + order * 0.15); };
  const leaf = art[`leaf${i}`];
  return <>
    <Layer art={art[`beam${i}`]} k={k} t={t} pose={(now) => { 'worklet'; return { o: 1 - closed(now) }; }} />
    <Layer art={art[`lit${i}`]} k={k} />
    <Layer art={leaf} k={k} pivot={[leaf.x, leaf.y]} t={t} pose={(now) => { 'worklet'; return { sx: mix(AJAR, 1, closed(now)) }; }} />
  </>;
}

export function Doors(shot: Shot) {
  const { k, t, cue: { his } } = shot;
  const art = CALIPH_LAYERS.doors;
  return <>
    <Layer art={art.sky} k={k} />
    <Layer art={art.wall} k={k} />
    <Layer art={art.path} k={k} pivot={[220, 397]} t={t} pose={(now) => { 'worklet'; const p = go(now, his); return { o: p, sy: mix(0.3, 1, p) }; }} />
    {DOORS.map((i, order) => <Door key={i} i={i} order={order} shot={shot} />)}
    <Door i={HIS} shot={shot} />
  </>;
}
