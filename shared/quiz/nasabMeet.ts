import { pageSources, type AppPerson } from '../tarajim';
import { bareName, chainOf, lineOf, meetingOf } from '../tarajimLine';
import { genitive } from '../tarajimGraph';
import { uniqueSources } from './sources';
import type { ChoiceQuestion } from './choiceKinds';

export const TARAJIM_NASAB = 'TARAJIM_NASAB';

export const plain = (text: string) => text.replace(/[ً-ْٰـ]/g, '');
export const nameOf = (person: AppPerson) => (person.slug === 'prophet-muhammad' && !person.name.includes('ﷺ') ? `${person.name} ﷺ` : person.name);
const words = (text: string) => text.split(/\s+/).length;
const hasName = (text: string, name: string) => ` ${bareName(text)} `.includes(` ${bareName(name)} `);

export function nasabPairs(people: AppPerson[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (let i = 0; i < people.length; i += 1) for (let j = i + 1; j < people.length; j += 1) {
    if (nasabQuestion(people[i], people[j], people)) pairs.push([people[i].slug, people[j].slug]);
  }
  return pairs;
}

export function nasabQuestion(a: AppPerson, b: AppPerson, people: AppPerson[]): ChoiceQuestion | null {
  const [la, lb] = [lineOf(a, people), lineOf(b, people)];
  const at = meetingOf(la, lb);
  if (!at) return null;
  const answer = plain(la[at.a].name);
  if (words(answer) > 2 || hasName(nameOf(a), answer) || hasName(nameOf(b), answer)) return null;
  const shared = new Set([...la.slice(at.a), ...lb.slice(at.b)].map(n => n.bare));
  const sideA = la.slice(1, at.a).map(n => plain(n.name));
  const sideB = lb.slice(1, at.b).map(n => plain(n.name));
  const turns = Array.from({ length: Math.max(sideA.length, sideB.length) }, (_, k) => [sideB[sideB.length - 1 - k], sideA[sideA.length - 1 - k]]).flat();
  const below = turns.filter((name): name is string => !!name && words(name) <= 2 && !shared.has(bareName(name)))
    .filter((name, k, all) => all.findIndex(other => bareName(other) === bareName(name)) === k);
  if (below.length < 3) return null;
  return {
    key: `${TARAJIM_NASAB}:${a.slug}:${b.slug}`,
    family: TARAJIM_NASAB,
    promptArabic: `أين يلتقي نسب ${genitive(nameOf(a))} ونسب ${genitive(nameOf(b))}؟`,
    choices: [answer, ...below.slice(0, 3)].map(name => ({ value: name, labelArabic: name })),
    correctAnswer: answer,
    note: { label: 'النسبان', text: `${chainOf(a, la, at.a)}\n${chainOf(b, lb, at.b)}` },
    sources: uniqueSources([a, b].flatMap(p => (p.fullName ? pageSources(p.fullName.refs, { text: p.fullName.text }) : []))),
    look: { view: 'nasab', slugs: [a.slug, b.slug], mark: true },
    evidence: { claimKeys: [] },
  };
}
