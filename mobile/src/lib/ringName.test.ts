import { describe, expect, it } from 'vitest';
import { unvowelled } from '@shared/tarajimGroups';
import { tiesGraph } from './tarajim';
import { besideFather, nodeName } from './ringName';

const shown = (slug: string, middle?: string, drawn?: string[]) => unvowelled(nodeName(tiesGraph().nodes.get(slug)!, middle, drawn));

const fatherOf = (slug: string) => tiesGraph().ties.get(slug)!.find(tie => tie.kind === 'parent' && tiesGraph().nodes.get(tie.to)!.sex !== 'FEMALE')!.to;

describe('a name in the relations drawing', () => {
  it('keeps the father when the lineage is long', () => {
    expect(shown('awn-ibn-jaafar', 'asma-bint-umays')).toBe('عون بن جعفر');
    expect(shown('abdullah-ibn-az-zubayr', 'asma-bint-abi-bakr')).toBe('عبد الله بن الزبير');
  });

  it('leaves the father out round the father himself', () => {
    expect(shown('aisha-bint-abi-bakr', 'abu-bakr-as-siddiq')).toBe('عائشة');
  });

  it('keeps a name the person is known by when it is not how the father is shown', () => {
    expect(shown('saad-ibn-abi-waqqas', fatherOf('saad-ibn-abi-waqqas'))).toBe('سعد بن أبي وقاص');
    expect(shown('hudhayfah-ibn-al-yaman', fatherOf('hudhayfah-ibn-al-yaman'))).toBe('حذيفة بن اليمان');
  });

  it('keeps the father of both when two people drawn share a first name', () => {
    const graph = tiesGraph();
    const children = graph.ties.get('asma-bint-umays')!.filter(tie => tie.kind === 'child').map(tie => tie.to);
    const awns = children.filter(slug => unvowelled(graph.nodes.get(slug)!.name).startsWith('عون'));
    expect(awns.map(slug => shown(slug, 'asma-bint-umays', children)).sort()).toEqual(['عون بن جعفر', 'عون بن علي']);
    expect(awns.map(slug => shown(slug, 'jaafar-ibn-abi-talib', children)).sort()).toEqual(['عون بن جعفر', 'عون بن علي']);
  });
});

describe('a name among chosen people', () => {
  const among = (slug: string, joined: string[], drawn: string[]) => unvowelled(besideFather(tiesGraph().nodes.get(slug)!, joined, drawn));
  const [aisha, brother, father] = ['aisha-bint-abi-bakr', 'abd-al-rahman-ibn-abi-bakr', 'abu-bakr-as-siddiq'];

  it('keeps the father while he is not drawn', () => {
    expect(among(aisha, [brother], [aisha, brother])).toBe('عائشة بنت أبي بكر');
  });

  it('keeps the father while he is drawn but not joined to the person', () => {
    expect(among(aisha, [brother], [aisha, brother, father])).toBe('عائشة بنت أبي بكر');
  });

  it('leaves the father out once he is drawn and joined', () => {
    expect(among(aisha, [father], [aisha, brother, father])).toBe('عائشة');
  });
});
