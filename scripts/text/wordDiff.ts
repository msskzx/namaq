// see docs/plans/data-pipeline/plan.md

export interface Hunk { readonly ours: string[]; readonly theirs: string[] }
export type Step = readonly [ours: number, theirs: number] | readonly [ours: number, theirs: null] | readonly [ours: null, theirs: number];

export function alignWords(ours: readonly string[], theirs: readonly string[]): Step[] {
  const width = theirs.length + 1;
  const table = new Uint16Array((ours.length + 1) * width);
  for (let i = ours.length - 1; i >= 0; i--)
    for (let j = theirs.length - 1; j >= 0; j--)
      table[i * width + j] = ours[i] === theirs[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
  const steps: Step[] = [];
  let i = 0, j = 0;
  while (i < ours.length || j < theirs.length) {
    if (i < ours.length && j < theirs.length && ours[i] === theirs[j]) steps.push([i++, j++]);
    else if (j < theirs.length && (i === ours.length || table[i * width + j + 1] >= table[(i + 1) * width + j])) steps.push([null, j++]);
    else steps.push([i++, null]);
  }
  return steps;
}

export function wordHunks(ours: string[], theirs: string[]): Hunk[] {
  const found: { ours: string[]; theirs: string[] }[] = [];
  let open: { ours: string[]; theirs: string[] } | null = null;
  for (const [i, j] of alignWords(ours, theirs)) {
    if (i !== null && j !== null) { open = null; continue; }
    if (!open) found.push(open = { ours: [], theirs: [] });
    if (i === null) open.theirs.push(theirs[j as number]);
    else open.ours.push(ours[i]);
  }
  return found.filter(hunk => hunk.ours.join('') !== hunk.theirs.join(''));
}
