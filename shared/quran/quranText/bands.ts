// see docs/quality/contrast.md
export type BandRun = { from: number; to: number; tone?: string; before: boolean; after: boolean };

export function bandRuns(tones: readonly (string | undefined)[]): BandRun[] {
  const runs: BandRun[] = [];
  tones.forEach((tone, at) => {
    const last = runs[runs.length - 1];
    if (last && tone && last.tone === tone) last.to = at + 1;
    else runs.push({ from: at, to: at + 1, tone, before: false, after: false });
  });
  return runs.map(run => ({ ...run, before: !!run.tone && !!tones[run.from - 1], after: !!run.tone && !!tones[run.to] }));
}

export function cutBandRuns(tones: readonly (string | undefined)[], cut: (at: number) => boolean): BandRun[] {
  const runs = bandRuns(tones).flatMap(run => {
    if (!run.tone) return [run];
    const ends = Array.from({ length: run.to - run.from - 1 }, (_, i) => run.from + i).filter(cut);
    return [...ends, run.to - 1].map((end, n, all) => ({ ...run, from: n ? all[n - 1] + 1 : run.from, to: end + 1 }));
  });
  return runs.map(run => ({ ...run, before: !!run.tone && !!tones[run.from - 1] && !cut(run.from - 1), after: !!run.tone && !!tones[run.to] && !cut(run.to - 1) }));
}

export type BandJoin = { before: boolean; after: boolean };

export const bandJoins = (tones: readonly (string | undefined)[]): BandJoin[] =>
  tones.map((tone, at) => ({ before: !!tone && !!tones[at - 1], after: !!tone && !!tones[at + 1] }));

export const BAND_RUNS = String.raw`
function bandRuns(tones) {
  var runs = [];
  tones.forEach(function (tone, at) {
    var last = runs[runs.length - 1];
    if (last && tone && last.tone === tone) last.to = at + 1;
    else runs.push({ from: at, to: at + 1, tone: tone, before: false, after: false });
  });
  return runs.map(function (run) {
    return { from: run.from, to: run.to, tone: run.tone, before: !!run.tone && !!tones[run.from - 1], after: !!run.tone && !!tones[run.to] };
  });
}
`;

export type MushafBand = 'playing' | 'mark' | 'forgot' | 'saved';

export function mushafBand(word: { hidden: boolean; graded: boolean; ayah: 'playing' | 'mark' | null; forgot: boolean; saved: boolean }): MushafBand | null {
  if (word.hidden || word.graded) return null;
  return word.ayah ?? (word.forgot ? 'forgot' : word.saved ? 'saved' : null);
}

export const partLit = <T extends readonly (readonly [number, number])[]>(lit: T, words: number): T | [] =>
  lit.some(([from, to]) => from <= 0 && to >= words - 1) ? [] : lit;
