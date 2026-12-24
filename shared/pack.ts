export type Pack = { file: number; places: Record<string, readonly [from: number, length: number]> };

export function placeIn({ places }: Pack, name: string) {
  const place = places[name];
  if (!place) throw new Error(`no ${name} in the pack`);
  return place;
}
