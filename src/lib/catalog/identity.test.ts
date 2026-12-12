import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import people from '@shared/data/tarajim/people.json';
import { loadModel } from '../model/load';
import { nameFromMention } from '../model/name';
import { profilesFromModel } from '../model/profile';
import { loadIdentities } from './identity';
import { legacyUnreviewed, SEXES, type CatalogPersonFile } from './types';

const identities = loadIdentities();
const files = await Promise.all(
  readdirSync('data/catalog/people')
    .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
    .map(async (name) => (await import(`../../../data/catalog/people/${name.slice(0, -3)}`)).default as CatalogPersonFile),
);
const folders = loadModel('.');
const profiles = profilesFromModel(folders, '.');
const strip = (text: string) => text.replace(/[ً-ْٰـ]/g, '');

describe('one identity record for each person (docs/person-identity.md)', () => {
  it('names a person from the mention the record cites, with no word added or dropped', () => {
    const mentions = new Map(folders.flatMap((folder) => folder.units.flatMap((file) => file.mentions.map((mention) => [`${file.unit.id}#${mention.id}`, mention.exact] as const))));
    const cited = [...identities.values()].filter((record) => record.nameFrom);
    expect(cited.length).toBeGreaterThan(0);
    for (const record of cited) {
      const exact = mentions.get(`${record.nameFrom!.unit}#${record.nameFrom!.mention}`);
      expect(exact && nameFromMention(exact, record.slug), record.slug).toBe(record.name);
    }
  });

  it('names a catalog person only in the identity record', () => {
    const held = files.filter((file) => 'name' in file || 'nameTransliterated' in file || 'sex' in file.fields).map((file) => file.slug);
    expect(held).toEqual([]);
  });

  it('gives every catalog person a record with a known sex, cited or marked as owed', () => {
    const missing = files.filter((file) => {
      const sex = identities.get(file.slug)?.sex;
      return !sex || !SEXES.includes(sex.value) || !(sex.claims === legacyUnreviewed || sex.claims.length > 0);
    }).map((file) => file.slug);
    expect(missing).toEqual([]);
  });

  it('gives everyone with an entry of their own a record, and the app shows its name', () => {
    expect(people.length).toBeGreaterThan(0);
    const differ = people.filter((person) => strip(identities.get(person.slug)?.name ?? '') !== person.name).map((person) => person.slug);
    expect(differ).toEqual([]);
  });

  it('keeps no sex in a record that disagrees with the entry', () => {
    const disagree = [...identities.values()].filter((identity) => {
      const stated = profiles.get(identity.slug)?.find((entry) => entry.predicate === 'sex')?.classified;
      return identity.sex && stated && stated !== identity.sex.value;
    }).map((identity) => identity.slug);
    expect(disagree).toEqual([]);
  });
});
