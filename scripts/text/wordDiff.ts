// see docs/plans/data-pipeline/plan.md

export interface Hunk { readonly ours: string[]; readonly theirs: string[] }

export function wordHunks(ours: string[], theirs: string[]): Hunk[] {
  const width = theirs.length + 1;
  const table = new Uint16Array((ours.length + 1) * width);
  for (let i = ours.length - 1; i >= 0; i--)
    for (let j = theirs.length - 1; j >= 0; j--)
      table[i * width + j] = ours[i] === theirs[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
  const found: { ours: string[]; theirs: string[] }[] = [];
  let i = 0, j = 0, open: { ours: string[]; theirs: string[] } | null = null;
  while (i < ours.length || j < theirs.length) {
    if (i < ours.length && j < theirs.length && ours[i] === theirs[j]) { open = null; i++; j++; continue; }
    if (!open) found.push(open = { ours: [], theirs: [] });
    if (j < theirs.length && (i === ours.length || table[i * width + j + 1] >= table[(i + 1) * width + j])) open.theirs.push(theirs[j++]);
    else open.ours.push(ours[i++]);
  }
  return found.filter(hunk => hunk.ours.join('') !== hunk.theirs.join(''));
}
