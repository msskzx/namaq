export const FRAME_SECONDS = 0.02;

export type Heard = { text: string; times: number[] };

export function bestPath(logprobs: Float32Array, frames: number, symbols: readonly string[]): Heard {
  const width = symbols.length + 1;
  let text = '';
  const times: number[] = [];
  let previous = 0;
  for (let frame = 0; frame < frames; frame++) {
    let best = 0;
    for (let at = 1; at < width; at++) if (logprobs[frame * width + at] > logprobs[frame * width + best]) best = at;
    if (best !== 0 && best !== previous) {
      text += symbols[best - 1];
      times.push(frame * FRAME_SECONDS);
    }
    previous = best;
  }
  return { text, times };
}

const REACH = 1;
export function likelier(logprobs: Float32Array, symbols: readonly string[], time: number, than: string, sign: string): number {
  const width = symbols.length + 1;
  const middle = Math.round(time / FRAME_SECONDS);
  const peak = (symbol: string) => {
    let best = -Infinity;
    for (let frame = middle - REACH; frame <= middle + 2 * REACH; frame++) best = Math.max(best, logprobs[frame * width + symbols.indexOf(symbol) + 1] ?? -Infinity);
    return best;
  };
  return peak(sign) - peak(than);
}
