import { plain, nameOf } from './personName';
import { factSources, pageSources, type AppPerson } from '../tarajim';
import { addedFacts, bareName, chainOf, lineOf, meetingOf } from '../tarajimLine';
import { chainSentence, genitive, pairTie, peopleGraph, type PeopleGraph } from '../tarajimGraph';
import { stepSources } from '../peopleCards';
import { uniqueSources } from './sources';
import type { ChoiceQuestion } from './choiceKinds';

export const TARAJIM_NASAB = 'TARAJIM_NASAB';
const PROPHET = 'prophet-muhammad';

export { plain, nameOf } from './personName';
const words = (text: string) => text.split(/\s+/).length;
const hasName = (text: string, name: string) => ` ${bareName(text)} `.includes(` ${bareName(name)} `);

const graphs = new WeakMap<readonly AppPerson[], PeopleGraph>();
const graphOf = (people: readonly AppPerson[]) => {
  let graph = graphs.get(people);
  if (!graph) graphs.set(people, (graph = peopleGraph(people)));
  return graph;
};

export function nasabPairs(people: AppPerson[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (let i = 0; i < people.length; i += 1) for (let j = i + 1; j < people.length; j += 1) {
    if (nasabQuestion(people[i], people[j], people)) pairs.push([people[i].slug, people[j].slug]);
  }
  return pairs;
}

export function nasabQuestion(a: AppPerson, b: AppPerson, people: AppPerson[]): ChoiceQuestion | null {
  const graph = graphOf(people);
  const tie = pairTie(graph, a.slug, b.slug);
  if (!tie) return null;
  const [la, lb] = [lineOf(a, people), lineOf(b, people)];
  const at = meetingOf(la, lb);
  if (!at) return null;
  const answer = plain(la[at.a].name);
  const relation = chainSentence(graph, tie);
  if (words(answer) > 2 || [nameOf(a), nameOf(b), relation].some(text => hasName(text, answer))) return null;
  const shared = new Set([...la.slice(at.a), ...lb.slice(at.b)].map(n => n.bare));
  const sideA = la.slice(1, at.a).map(n => plain(n.name));
  const sideB = lb.slice(1, at.b).map(n => plain(n.name));
  const turns = Array.from({ length: Math.max(sideA.length, sideB.length) }, (_, k) => [sideB[sideB.length - 1 - k], sideA[sideA.length - 1 - k]]).flat();
  const prophet = [...la, ...lb].find(n => n.page === PROPHET)?.bare;
  const below = turns.filter((name): name is string => !!name && words(name) <= 2 && !shared.has(bareName(name)))
    .filter((name, k, all) => all.findIndex(other => bareName(other) === bareName(name)) === k);
  if (below.length < 3) return null;
  return {
    key: `${TARAJIM_NASAB}:${a.slug}:${b.slug}`,
    family: TARAJIM_NASAB,
    promptArabic: `${relation}\nأين يلتقي نسب ${genitive(nameOf(a))} ونسب ${genitive(nameOf(b))}؟`,
    choices: [answer, ...below.slice(0, 3)].map(name => ({ value: name, labelArabic: bareName(name) === prophet ? `${name} ﷺ` : name })),
    correctAnswer: answer,
    note: { label: 'النسبان', text: `${chainOf(a, la, at.a)}\n${chainOf(b, lb, at.b)}` },
    sources: uniqueSources([...stepSources(tie), ...[a, b].flatMap(p => (p.fullName ? pageSources(p.fullName.refs, { text: p.fullName.text }) : [])),
      ...factSources(addedFacts([...la.slice(0, at.a), ...lb.slice(0, at.b)]), true)]),
    drawing: { kind: 'meet', people: [a.slug, b.slug] },
    look: { view: 'nasab', slugs: [a.slug, b.slug], mark: true },
    evidence: { claimKeys: [] },
  };
}
