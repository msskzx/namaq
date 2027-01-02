import { describe, expect, it } from 'vitest';
import { unvowelled } from '@shared/tarajimGroups';
import { tiesGraph } from './tarajim';
import { nodeName } from './ringName';

const shown = (slug: string, middle?: string) => unvowelled(nodeName(tiesGraph().nodes.get(slug)!, middle));

describe('a name in the relations drawing', () => {
  it('keeps the father when the lineage is long', () => {
    expect(shown('awn-ibn-jaafar', 'asma-bint-umays')).toBe('عون بن جعفر');
    expect(shown('abdullah-ibn-az-zubayr', 'asma-bint-abi-bakr')).toBe('عبد الله بن الزبير');
  });

  it('leaves the father out round the father himself', () => {
    expect(shown('aisha-bint-abi-bakr', 'abu-bakr-as-siddiq')).toBe('عائشة');
  });
});
