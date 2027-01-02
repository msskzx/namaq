import { genitive, type GraphNode } from '@shared/tarajimGraph';
import { unvowelled } from '@shared/tarajimGroups';
import { findPerson, nameCut, personName, tiesGraph } from './tarajim';

const LONG_LINEAGE = 18;

const beforeFather = (name: string) => unvowelled(name.replace(/\s*ﷺ/u, '')).split(/\s+(?:بن|بنت)\s+/u)[0].trim();
const toFather = (name: string) => name.replace(/^(.+?\s+(?:بن|بنت)\s+.+?)\s+بن\s+.*$/u, '$1');
const shownName = (slug: string) => personName(tiesGraph().nodes.get(slug)!);

const fatherNames = (slug: string) => [shownName(slug), findPerson(slug)?.nasab?.[0]].filter((name): name is string => !!name).map(name => beforeFather(name).split(/\s+/u));

const oneWord = (word: string) => (/^أب[وياى]$/u.test(word) ? 'أب(?:و|ي|ا)' : `(?:ال)?${word.replace(/^ال/u, '')}`);
const namesFather = (name: string, father: string[]) => {
  const least = /^(?:أب[وياى]|عبد)$/u.test(father[0]) ? 2 : 1;
  return father.length >= least && new RegExp(`^.+?\\s+(?:بن|بنت)\\s+${father.slice(0, least).map(oneWord).join('\\s+')}(?=\\s|$)`, 'u').test(name);
};

const isParent = (slug: string, of: string) => !!tiesGraph().ties.get(of)?.some(tie => tie.kind === 'parent' && tie.to === slug);

const fatherOf = (slug: string) => {
  const fathers = tiesGraph().ties.get(slug)?.filter(tie => tie.kind === 'parent' && !tie.link.disputed && tiesGraph().nodes.get(tie.to)!.sex === 'MALE') ?? [];
  return fathers.length === 1 ? fathers[0].to : undefined;
};
const withFather = (node: GraphNode) => {
  const father = fatherOf(node.slug);
  return father ? `${personName(node)} ${node.sex === 'FEMALE' ? 'بنت' : 'بن'} ${genitive(beforeFather(shownName(father)))}` : personName(node);
};

export function besideFather(node: GraphNode, joined: readonly string[], drawn: readonly string[]) {
  const name = personName(node);
  const bare = unvowelled(name);
  const own = beforeFather(name);
  if (drawn.some(slug => slug !== node.slug && beforeFather(shownName(slug)) === own)) return own === bare ? withFather(node) : name;
  const fathers = joined.filter(slug => isParent(slug, node.slug)).flatMap(fatherNames);
  return nameCut(name, () => (fathers.some(father => namesFather(bare, father)) ? own : bare));
}

export const nodeName = (node: GraphNode, middle?: string, drawn: readonly string[] = []) => {
  const others = middle ? [middle, ...drawn] : drawn;
  return nameCut(besideFather(node, middle ? [middle] : [], others), (name) => {
    const lineage = name.match(/\s+بن\s+.*$/u)?.[0] ?? '';
    const short = toFather(name);
    const shared = others.some(slug => slug !== node.slug && toFather(unvowelled(shownName(slug))) === short);
    return lineage.length > LONG_LINEAGE && !shared ? short : name;
  });
};
