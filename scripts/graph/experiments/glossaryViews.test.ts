import { expect, it } from 'vitest';
import type { Entity, Fact, Relation } from '../../../src/lib/knowledge/types';
import { factReadings, revelationSubjects } from './glossaryViews';

function fact(id: string, predicate: string, value: Fact['value']): Fact {
  return { id, predicate, value, evidence: [id + '-source'] };
}

function entity(id: string, kind: string, facts: Fact[] = []): Entity {
  return { id, kind, facts, attestations: [id + '-source'] };
}

it('keeps matching values from different accounts and preserves side, wording and measure', () => {
  const first = fact('first', 'event.force.muslims', 313);
  const second = fact('second', 'event.force.muslims', 313);
  const estimate = fact('estimate', 'event.force.muslims', 'ثلاثمائة وبضعة عشر');
  const opposing = fact('opposing', 'event.force.others', 950);
  const killed = fact('killed', 'event.killed.others', 70);
  const captured = fact('captured', 'event.captives.others', 70);
  const groups = factReadings(entity('battle', 'EVENT', [first, second, estimate, opposing, killed, captured]));
  expect(groups.get('COUNT')).toEqual([first, second, estimate, opposing]);
  expect(groups.get('KILLED_COUNT')).toEqual([killed]);
  expect(groups.get('CAPTURED_COUNT')).toEqual([captured]);
});

it('keeps the action distinct from the expedition label even when both say SARIYYAH', () => {
  const label = fact('label', 'event.kind', 'SARIYYAH');
  const action = fact('action', 'event.type', 'SARIYYAH');
  const expedition = entity('expedition', 'EVENT', [label, action]);
  expect(factReadings(expedition).get('TYPE')).toEqual([label, action]);
  expect(expedition.kind).toBe('EVENT');
  expect(() => factReadings(entity('city', 'PLACE', [action]))).toThrow('Unexpected fact owner');
  const place = fact('place', 'place.type', 'مدينة');
  expect(factReadings(entity('city', 'PLACE', [place])).get('TYPE')).toEqual([place]);
});

it('leaves date components and aliases separate and never promotes a kunya to a full name', () => {
  const birth = fact('birth', 'born.year', 3);
  const year = fact('year', 'died.year', 49);
  const month = fact('month', 'died.month', 2);
  const alternative = fact('alternative', 'died.year', 50);
  const name = fact('name', 'name.full', 'الحسن');
  const variant = fact('variant', 'name.variant', 'الحسن بن علي');
  const kunya = fact('kunya', 'name.kunya', 'أبو محمد');
  const groups = factReadings(entity('person', 'PERSON', [birth, year, month, alternative, name, variant, kunya]));
  expect(groups.get('BIRTH_DATE')).toEqual([birth]);
  expect(groups.get('DEATH_DATE')).toEqual([year, month, alternative]);
  expect(groups.get('NAME')).toEqual([name, variant]);
  const event = fact('event', 'event.year', 6);
  expect(factReadings(entity('raid', 'EVENT', [event])).get('EVENT_DATE')).toEqual([event]);
});

it('reads both revelation subjects from the ayah without changing the authored direction or including quotation', () => {
  const entities = [entity('verse', 'AYAH'), entity('person', 'PERSON'), entity('event', 'EVENT')];
  const tie = (kind: string, from: string, to: string): Relation =>
    ({ id: kind, kind, from, to, evidence: [kind], qualifiers: [fact(kind, 'said', 'فيّ نزلت')] });
  const person = tie('REVEALED_ABOUT', 'person', 'verse');
  const event = tie('REVEALED_ABOUT_EVENT', 'verse', 'event');
  const relations = [person, event, tie('RECITED_IN', 'verse', 'event'), tie('ABOUT_AYAH', 'person', 'verse')];
  expect(revelationSubjects({ entities, relations })).toEqual([
    { ayah: 'verse', subject: 'person', edge: person },
    { ayah: 'verse', subject: 'event', edge: event },
  ]);
  expect(person.from).toBe('person');
  expect(() => revelationSubjects({ entities, relations: [{ ...event, to: 'person' }] })).toThrow('Unexpected revelation endpoints');
});
