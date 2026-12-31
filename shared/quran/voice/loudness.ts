const QUIET_DB = -46;
const NOISIEST_ROOM_DB = -30;
const LOUD_DB = -14;
const ABOVE_ROOM_DB = 8;
const ROOM_RISES_DB = 1;

const decibels = (samples: Float32Array) => 10 * Math.log10(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length + Number.EPSILON);

// see docs/quality/voice-following.md
export function createLoudness(sampleRate: number) {
  let room = Infinity;
  return (samples: Float32Array): number => {
    if (!samples.length) return 0;
    const level = decibels(samples);
    room = Math.min(level, room + ROOM_RISES_DB * samples.length / sampleRate);
    const quiet = Math.min(NOISIEST_ROOM_DB, Math.max(QUIET_DB, room + ABOVE_ROOM_DB));
    return Math.min(1, Math.max(0, (level - quiet) / (LOUD_DB - quiet)));
  };
}
