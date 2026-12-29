import { describe, expect, it } from 'vitest';
import type { AppPerson } from './tarajim';
import { allPeople } from './peopleDirectory';
import { FAMILY_KINDS, joinAll, peopleGraph } from './tarajimGraph';
import { tieLines } from './tieLines';

const graph = peopleGraph(allPeople() as AppPerson[]);
const PROPHET = 'prophet-muhammad';
const linesOf = (people: string[]) => tieLines(graph, joinAll(graph, people, { kinds: [...FAMILY_KINDS, 'inlaw'], hop: false }).steps);
const plain = (line: string) => line.replace(/[\u064B-\u0652\u0670]/gu, '');

describe('tieLines', () => {
  it('writes the people who share a tie in one line', () => {
    const wives = linesOf([PROPHET, 'aisha-bint-abi-bakr', 'hafsa-bint-umar', 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab']).map(plain);
    expect(wives[0]).toMatch(/^عائشة وحفصة زوجتا /u);
    expect(wives.filter(line => line.includes('زوج'))).toHaveLength(1);
  });

  it('leaves out that two are sisters when a line already gives them one father', () => {
    const people = ['abu-bakr-as-siddiq', 'aisha-bint-abi-bakr', 'asma-bint-abi-bakr'];
    const lines = linesOf(people).map(plain);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/بنتا أبي بكر/u);
    expect(linesOf(people.slice(1)).map(plain)[0]).toMatch(/أخت/u);
  });

  it('writes brothers who are all tied to each other in one line, though none of them comes first', () => {
    const lines = linesOf(['ali-ibn-abi-talib', 'jaafar-ibn-abi-talib', 'aqil-ibn-abi-talib']).map(plain);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/إخوة$/u);
  });

  it('keeps a tie the books differ on out of the line of the sure ones', () => {
    const children = (graph.ties.get(PROPHET) ?? []).filter(tie => tie.kind === 'child');
    expect(children.some(tie => tie.link.disputed)).toBe(true);
    const lines = linesOf([PROPHET, ...children.map(tie => tie.to)]);
    expect(lines.filter(line => line.endsWith('على خلاف'))).toHaveLength(1);
    expect(lines).toHaveLength(2);
  });

  it('joins a father and a mother, and never two men the books differ on', () => {
    const parentsOf = (slug: string) => (graph.ties.get(slug) ?? []).filter(tie => tie.kind === 'parent');
    const people = [...graph.nodes.keys()];
    const sexOf = (slug: string) => graph.nodes.get(slug)?.sex;
    const child = people.find(slug => { const parents = parentsOf(slug); return parents.length === 2 && parents.every(tie => !tie.link.disputed && !tie.link.anonymous) && sexOf(parents[0].to) !== sexOf(parents[1].to); })!;
    expect(linesOf([child, ...parentsOf(child).map(tie => tie.to)]).filter(line => /(?:ابن|بنت)ُ .* و/u.test(line))).toHaveLength(1);
    const doubted = people.map(slug => parentsOf(slug).filter(tie => tie.link.disputed && sexOf(tie.to) === 'MALE').map(tie => [slug, tie.to])).filter(fathers => fathers.length > 1);
    expect(doubted.length).toBeGreaterThan(0);
    for (const fathers of doubted) {
      const lines = linesOf([fathers[0][0], ...fathers.map(([, father]) => father)]);
      expect(lines.filter(line => line.endsWith('على خلاف')).length).toBeGreaterThanOrEqual(fathers.length);
    }
  });
});
