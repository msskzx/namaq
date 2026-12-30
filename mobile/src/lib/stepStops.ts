export type Stretch = { top: number; height: number };

export function stepStops(stretches: readonly Stretch[], screen: number, kept: number): number[] {
  const stride = Math.max(1, screen - kept);
  return stretches.flatMap(({ top, height }) => {
    const last = top + Math.max(0, height - screen);
    const stops = [top];
    for (let at = top + stride; at < last; at += stride) stops.push(at);
    if (last > top) stops.push(last);
    return stops;
  });
}

export const stepAt = (stretches: readonly Stretch[], y: number) => Math.max(0, stretches.findLastIndex(each => each && each.top <= y));
