const follows = (before: string, key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  const [lastSurah, lastAyah] = before.split(':').map(Number);
  return surah === lastSurah && ayah === lastAyah + 1;
};

export function ayahRuns<T>(items: readonly T[], keyOf: (item: T) => string | undefined): T[][] {
  const runs: T[][] = [];
  items.forEach((item, i) => {
    const key = keyOf(item);
    const before = i > 0 ? keyOf(items[i - 1]) : undefined;
    if (i > 0 && (!key || !before || follows(before, key))) runs[runs.length - 1].push(item);
    else runs.push([item]);
  });
  return runs;
}
