import { PICKS } from './choiceKinds';

export function listStart(choices: readonly string[], order: readonly string[]): string[] {
  const list = [...choices];
  const solved = (each: readonly string[]) => each.every((value, i) => value === order[i]);
  return solved(list) && list.length > 1 ? [...list.slice(1), list[0]] : list;
}

export function moveTo(list: readonly string[], value: string, at: number): string[] {
  const from = list.indexOf(value);
  if (from < 0 || from === at) return [...list];
  const rest = list.filter(each => each !== value);
  return [...rest.slice(0, at), value, ...rest.slice(at)];
}

export function placeAfter(place: number, from: number, to: number): number {
  'worklet';
  if (place === from) return to;
  if (place > from && place <= to) return place - 1;
  if (place < from && place >= to) return place + 1;
  return place;
}

export const sentList = (list: readonly string[]) => list.join(PICKS);
