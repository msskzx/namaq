// see docs/quality/contrast.md
export type BandRun = { from: number; to: number; tone?: string };

export function bandRuns(tones: readonly (string | undefined)[]): BandRun[] {
  const runs: BandRun[] = [];
  tones.forEach((tone, at) => {
    const last = runs[runs.length - 1];
    if (last && tone && last.tone === tone) last.to = at + 1;
    else runs.push({ from: at, to: at + 1, tone });
  });
  return runs;
}

export type BandJoin = { before: boolean; after: boolean };

export const bandJoins = (tones: readonly (string | undefined)[]): BandJoin[] =>
  tones.map((tone, at) => ({ before: !!tone && tones[at - 1] === tone, after: !!tone && tones[at + 1] === tone }));

export const BAND_RUNS = String.raw`
function bandRuns(tones) {
  var runs = [];
  tones.forEach(function (tone, at) {
    var last = runs[runs.length - 1];
    if (last && tone && last.tone === tone) last.to = at + 1;
    else runs.push({ from: at, to: at + 1, tone: tone });
  });
  return runs;
}
`;
