import type { SahihIndex } from './sahih';

export const VIRTUES_KITAB = 44;

interface VirtueChapter { from: number; told?: number }

const at = (...numbers: number[]): VirtueChapter[] => numbers.map(from => ({ from }));

export const PROPHET_VIRTUES: readonly { name: string; chapters: readonly VirtueChapter[] }[] = [
  { name: 'فضله ومكانته', chapters: at(2276, 2278, 2282, 2286, 2289, 2306, 2354, 2364) },
  { name: 'أخلاقه', chapters: [{ from: 0, told: 843 }, ...at(2307, 2308, 2309, 2311, 2320, 2322, 2327, 2356)] },
  { name: 'رحمته بالناس', chapters: at(2283, 2315, 2323, 2324) },
  { name: 'معجزاته وبركته', chapters: at(2279, 2329, 2331, 2345) },
];

export function virtueChapters(muslim: SahihIndex) {
  const kitab = muslim.kitabs.find(({ n }) => n === VIRTUES_KITAB);
  if (!kitab) throw new Error('Sahih Muslim has no kitab of virtues');
  return {
    kitab,
    groups: PROPHET_VIRTUES.map(({ name, chapters }) => ({
      name,
      chapters: chapters.map(({ from, told }) => {
        const found = kitab.babs.flatMap((each, bab) => (each.from === from ? [bab] : []));
        if (found.length !== 1) throw new Error(`${found.length} chapters at ${from} in the kitab of virtues`);
        return { bab: found[0], told };
      }),
    })),
  };
}
