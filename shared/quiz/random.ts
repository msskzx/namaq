// see docs/reviewed-quiz-questions.md
export type Random = () => number;

export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const spread = (seed: number) => {
  let hash = seed;
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return (hash ^ (hash >>> 16)) >>> 0;
};

export function placeOf(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return spread(hash);
}

export function keptPlace<T extends object>(nameOf: (item: T) => string) {
  const known = new WeakMap<T, number>();
  return (item: T) => {
    let place = known.get(item);
    if (place === undefined) known.set(item, (place = placeOf(nameOf(item))));
    return place;
  };
}

const INDEXES = 2 ** 20;

export function fixedOrder<T>(items: readonly T[], question: string, nameOf: (item: T) => string | number): T[] {
  const asked = placeOf(question);
  const places = Float64Array.from(items, (item, index) => {
    const name = nameOf(item);
    return spread(asked ^ (typeof name === 'number' ? name : placeOf(name))) * INDEXES + index;
  });
  return Array.from(places.sort(), place => items[place % INDEXES]);
}
