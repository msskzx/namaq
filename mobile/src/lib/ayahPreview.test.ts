import { describe, expect, it } from 'vitest';
import { hasTrees } from './branchList';
import { compareOfAyah, PREVIEW_MAX, treePiecesOfAyah } from './ayahPreview';

describe('the reader\'s ayah previews', () => {
  it('lists the trees that hold the ayah, at most a few', () => {
    const trees = treePiecesOfAyah('1:2');
    expect(trees.length).toBeGreaterThan(0);
    expect(trees.length).toBeLessThanOrEqual(PREVIEW_MAX);
    for (const tree of trees) expect(tree.keys).toContain('1:2');
  });

  it('shows a tree whenever the long-press menu offers «المتشابهات», pondering trees too (عبس ٣٢ with النازعات ٣٣)', () => {
    expect(hasTrees('80:32')).toBe(true);
    expect(treePiecesOfAyah('80:32').map(tree => tree.keys)).toContainEqual(expect.arrayContaining(['79:33', '80:32']));
  });

  it('shows the other ayah of each compare card, with the words it shares marked', () => {
    const pairs = compareOfAyah('37:182');
    const anam = pairs.find(pair => pair.partner === '6:45')!;
    expect(anam.target).toMatchObject({ lead: 37, other: 6, ayat: [182, 45] });
    expect(anam.words.filter(word => word.shared)).toHaveLength(4);
    expect(anam.words[0].shared).toBe(false);
  });

  it('has nothing for an ayah it does not know', () => {
    expect(treePiecesOfAyah('999:1')).toEqual([]);
  });
});
