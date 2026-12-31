const QUIET_DB = -46;
const LOUD_DB = -14;

export function loudness(samples: Float32Array): number {
  if (!samples.length) return 0;
  const power = samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length;
  return Math.min(1, Math.max(0, (10 * Math.log10(power + Number.EPSILON) - QUIET_DB) / (LOUD_DB - QUIET_DB)));
}
