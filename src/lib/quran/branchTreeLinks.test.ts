import { describe, expect, it } from 'vitest';
import data from '@shared/quran/quranText/corpus';
import { keys, type Branch, type BranchAyah } from '@shared/quran/branches';
import { parseOccurrences, resolveTree, scopeTree, subtreeLinks } from './branchTreeLinks';
import { buildPhraseGroups, createPhrasePresenter, phrasePresentation, phraseSubtreeTargets, type TreeGroup } from '@shared/quran/phraseTrees';
import { subtreeIndex, type Subtree } from '@shared/quran/subtrees';

const source = data as { ayat: BranchAyah[]; trees: TreeGroup[]; subtrees: Subtree[] };
const index = subtreeIndex(source.trees, source.subtrees);
let phrases: TreeGroup[] | undefined;
const allPhrases = () => phrases ??= buildPhraseGroups(source.ayat);

/** What /quran/branches draws for a link: resolve ?o=, narrow by ?at=, and list the ayat. */
function opened(href: string) {
  const url = new URL(href, 'https://namaq.test');
  const id = url.searchParams.get('o') ?? '';
  const tree = scopeTree(index.byId.get(id) ?? resolveTree(id, source.trees, allPhrases), parseOccurrences(url.searchParams.get('at')));
  return tree ? [...new Set(tree.occurrences.map(occurrence => occurrence.key))].sort() : [];
}

const innerNodes = (tree: Branch) => {
  const nodes: Branch[] = [];
  const visit = (node: Branch, root: boolean) => {
    if (!root && node.children.length > 0) nodes.push(node);
    node.children.forEach(child => visit(child, false));
  };
  visit(tree, true);
  return nodes;
};

describe('subtree links', () => {
  it('keeps applied filters and bookmarks while focusing a node and clears the parent query', () => {
    const group = source.trees.find(tree => tree.id === 'اطيعوا الله')!;
    const { tree } = phrasePresentation(group, source.ayat);
    const view = { filters: { surahs: '4,24,47', sort: 'closest' }, saved: ['saved-tree'], query: 'أطيعوا الله' };
    const links = subtreeLinks(group, tree, undefined, {}, false, index.idsFor(group), 'cards', view);
    const href = Object.values(links)[0];
    const params = new URL(href, 'https://namaq.test').searchParams;
    expect(params.get('surahs')).toBe('4,24,47');
    expect(params.get('sort')).toBe('closest');
    expect(params.get('b')).toBe('saved-tree');
    expect(params.get('m')).toBe('cards');
    expect(params.has('q')).toBe(false);
  });

  it('opens the subtree under وأطيعوا الرسول from the أطيعوا الله tree', () => {
    const group = source.trees.find(tree => tree.id === 'اطيعوا الله')!;
    const { tree } = phrasePresentation(group, source.ayat);
    const node = tree.children.find(child => keys(child).includes('4:59'))!;
    const links = subtreeLinks(group, tree, undefined, phraseSubtreeTargets(tree, allPhrases(), source.ayat), false, index.idsFor(group));
    const href = links[keys(node).join(' ')];

    expect(keys(node).sort()).toEqual(['24:54', '47:33', '4:59', '5:92', '64:12']);
    expect([...new URL(href, 'https://namaq.test').searchParams]).toEqual([['o', 'اطيعوا الله واطيعوا الرسول']]);
    expect(opened(href)).toEqual([...keys(node)].sort());
    expect(index.byId.get('اطيعوا الله واطيعوا الرسول')!.text.normalize('NFC')).toBe('أَطِيعُواْ ٱللَّهَ وَأَطِيعُواْ ٱلرَّسُولَ'.normalize('NFC'));
  });

  it('opens exactly the subtree ayat for every inner node of every tree and subtree, by subtree id in every tree', () => {
    const present = createPhrasePresenter(source.ayat);
    const broken: string[] = [];
    let checked = 0;
    let narrowed = 0;
    for (const group of [...source.trees, ...index.groups]) {
      const { tree } = present(group);
      const links = subtreeLinks(group, tree, undefined, phraseSubtreeTargets(tree, allPhrases(), source.ayat), false, index.idsFor(group));
      for (const node of innerNodes(tree)) {
        const wanted = [...new Set(keys(node))].sort();
        const href = links[keys(node).join(' ')];
        checked++;
        if (href?.includes('at=')) narrowed++;
        if (!href || (href.includes('at=') && !('parent' in group)) || opened(href).join(' ') !== wanted.join(' ')) broken.push(`${group.id}: ${node.words.join(' ')} → ${href ? decodeURIComponent(href) : 'no link'}`);
      }
    }

    expect(checked).toBeGreaterThan(6000);
    expect(narrowed).toBeLessThan(checked / 100);
    expect(broken.slice(0, 20)).toEqual([]);
  }, 240_000);
});
