import type { GraphNode } from '@shared/tarajimGraph';
import { unvowelled } from '@shared/tarajimGroups';
import { findPerson, nameCut, personName, tiesGraph } from './tarajim';

const LONG_LINEAGE = 18;

const firstName = (name: string) => unvowelled(name.replace(/\s*ﷺ/u, '')).split(/\s+(?:بن|بنت)\s+/u)[0].trim().split(/\s+/u);
const fatherNames = (slug: string) => {
  const shown = tiesGraph().nodes.get(slug)?.name;
  const own = findPerson(slug)?.nasab?.[0];
  return [shown, own].filter((name): name is string => !!name).map(firstName);
};

const toFather = (name: string) => name.replace(/^(.+?\s+(?:بن|بنت)\s+.+?)\s+بن\s+.*$/u, '$1');

export const nodeName = (node: GraphNode, middle?: string) => nameCut(personName(node), (name) => {
  const word = (w: string) => (/^أب[وياى]$/u.test(w) ? 'أب(?:و|ي|ا)' : w);
  for (const father of middle ? fatherNames(middle) : []) {
    for (let n = father.length; n >= (/^أب[وي]$/u.test(father[0]) ? 2 : 1); n--) {
      const own = name.replace(new RegExp(`\\s+(?:بن|بنت)\\s+${father.slice(0, n).map(word).join('\\s+')}$`, 'u'), '');
      if (own !== name) return own;
    }
  }
  const lineage = name.match(/\s+بن\s+.*$/u)?.[0] ?? '';
  return lineage.length > LONG_LINEAGE ? toFather(name) : name;
});
