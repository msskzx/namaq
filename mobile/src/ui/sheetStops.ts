const THROW = 500;
const CLOSE_UNDER = 0.65;

export function stopAfter(stops: readonly number[], to: number, speed: number): number | null {
  if (speed < -THROW) {
    const above = stops.findIndex(each => each > to);
    return above < 0 ? stops.length - 1 : above;
  }
  if (speed > THROW) {
    const below = stops.findLastIndex(each => each < to);
    return below < 0 ? null : below;
  }
  if (to < stops[0] * CLOSE_UNDER) return null;
  const near = stops.map(each => Math.abs(each - to));
  return near.indexOf(Math.min(...near));
}
