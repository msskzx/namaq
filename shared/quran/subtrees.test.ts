import { describe, expect, it } from 'vitest';
import data from './quranText/corpus';
import { keys, searchPhrases, type Branch, type BranchAyah } from './branches';
import { createPhrasePresenter, type TreeGroup } from './phraseTrees';
import { keySet, subtreeIndex, type Subtree } from './subtrees';

const source = data as { ayat: BranchAyah[]; trees: TreeGroup[]; subtrees: Subtree[] };
const index = subtreeIndex(source.trees, source.subtrees);

const innerNodes = (tree: Branch) => {
  const nodes: Branch[] = [];
  const visit = (node: Branch, root: boolean) => {
    if (!root && node.children.length > 0) nodes.push(node);
    node.children.forEach(child => visit(child, false));
  };
  visit(tree, true);
  return nodes;
};

describe('subtree ids', () => {
  it('gives every subtree one id, apart from every tree id', () => {
    const treeIds = new Set(source.trees.map(tree => tree.id));
    expect(new Set(source.subtrees.map(subtree => subtree.id)).size).toBe(source.subtrees.length);
    expect(source.subtrees.filter(subtree => treeIds.has(subtree.id))).toEqual([]);
    expect(source.subtrees.length).toBeGreaterThan(4000);
  });

  it('lists in each tree exactly the subtrees of its inner nodes, each naming a tree that lists it', () => {
    const present = createPhrasePresenter(source.ayat);
    const wrong: string[] = [];
    for (const group of source.trees) {
      const inner = innerNodes(present(group).tree).map(node => keySet(keys(node))).sort();
      const listed = (group.subtrees ?? []).map(id => keySet(index.byId.get(id)?.occurrences.map(occurrence => occurrence.key) ?? [])).sort();
      if (inner.join('|') !== listed.join('|')) wrong.push(group.id);
    }
    const listing = new Map(source.trees.map(tree => [tree.id, new Set(tree.subtrees)]));
    expect(wrong.slice(0, 20)).toEqual([]);
    expect(source.subtrees.filter(subtree => !listing.get(subtree.parent)?.has(subtree.id)).map(subtree => subtree.id)).toEqual([]);
  }, 120_000);

  it('names a subtree by the trunk from the shared words down to it, without the opening boxes', () => {
    expect(source.trees.find(tree => tree.id === 'اطيعوا الله')!.subtrees).toEqual(expect.arrayContaining(['اطيعوا الله واطيعوا الرسول', 'اطيعوا الله ورسوله']));
    expect(index.byId.get('ان لي~11:80')!.occurrences.map(occurrence => occurrence.key)).toEqual(['11:80', '39:58']);
  });
});

describe('searching trees and subtrees', () => {
  const inventory = [...source.trees, ...index.groups].map(tree => ({ id: tree.id, text: tree.text, aliases: tree.aliases, count: new Set(tree.occurrences.map(occurrence => occurrence.key)).size }));

  it('lists the subtree before its parent, forgiving a leading و', () => {
    const found = searchPhrases(inventory, 'وأطيعوا الله وأطيعوا الرسول').map(phrase => phrase.id);
    expect(found[0]).toBe('اطيعوا الله واطيعوا الرسول');
    expect(found.indexOf('اطيعوا الله')).toBeGreaterThan(0);
  });

  it('lists the exact phrase first, then the closest phrases that open with it', () => {
    const found = searchPhrases(inventory, 'أطيعوا الله').map(phrase => phrase.id);
    expect(found[0]).toBe('اطيعوا الله');
    expect(found.indexOf('اطيعوا الله ورسوله')).toBeLessThan(found.indexOf('اطيعوا الله واطيعوا الرسول'));
    expect(found.indexOf('اطيعوا الله واطيعوا الرسول')).toBeLessThan(found.indexOf('اطيعوا الله واطيعوا الرسول فان'));
  });

  it('finds the subtree when the query starts with words from one ayah\'s opening', () => {
    expect(searchPhrases(inventory, 'قل أطيعوا الله وأطيعوا الرسول')[0].id).toBe('اطيعوا الله واطيعوا الرسول');
  });
});
