import { describe, expect, it } from 'vitest';
import { joinAll } from '@shared/tarajimGraph';
import { PROPHET, tiesGraph } from './tarajim';
import { draw, layout, NODE_H } from './tiesDrawing';

const OPENING = [PROPHET, 'aisha-bint-abi-bakr', 'hafsa-bint-umar', 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'];
const WIDTH = 361;
const EVERY = 12;

const drawn = (picked: readonly string[], first: string, last?: ReturnType<typeof draw>) => {
  const { nodes, steps, apart } = joinAll(tiesGraph(), picked, { kinds: ['parent', 'child', 'spouse', 'inlaw', 'sibling', 'cousin'], hop: true });
  return draw(layout(nodes.filter(node => !apart.includes(node)), steps, first, WIDTH, () => NODE_H), steps, WIDTH, last);
};

const level = ({ place }: ReturnType<typeof draw>) => [...place].filter(([slug, spot]) => slug !== PROPHET && spot.y <= place.get(PROPHET)!.y).map(([slug]) => slug);

describe('the relations drawing', () => {
  const some = [...tiesGraph().nodes.values()].filter(node => node.inApp && !OPENING.includes(node.slug)).map(node => node.slug).filter((_, i) => i % EVERY === 0);
  const opening = drawn(OPENING, PROPHET);

  it.each(['asma-bint-abi-bakr', 'az-zubayr-ibn-al-awwam', ...some])('draws the Prophet ﷺ above everyone when %s is added, whoever has the most ties', added => {
    expect(level(drawn([...OPENING, added], added, opening))).toEqual([]);
  });
});
