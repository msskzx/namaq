import { describe, expect, it } from 'vitest';
import { allPeople } from '@shared/peopleDirectory';
const people = allPeople();
import { pinnedJson } from '../../../scripts/inputs/pinned';
import { loadStorePage } from '../history/sourceStore';
import { loadModel } from '../model/load';
import { nameFromMention } from '../model/name';
import { profilesFromModel } from '../model/profile';
import { loadIdentities } from './identity';
import { legacyUnreviewed, SEXES } from './types';

const identities = loadIdentities();
const folders = loadModel('.');
const profiles = profilesFromModel(folders, '.');
const turath = new Map<string, Map<string, string>>();
const spaced = (text: string) => text.replace(/<[^>]+>/gu, '').replace(/\s+/gu, ' ');

function pageText(source: string, volume: number, page: string): string {
  if (!source.startsWith('turath-')) return spaced(loadStorePage('.', source, volume, page)?.body ?? '');
  let pages = turath.get(source);
  if (!pages) {
    pages = new Map();
    for (const each of pinnedJson<{ pages: { text: string; vol?: string; page?: number }[] }>(source).pages) {
      const key = `${each.vol}/${each.page}`;
      pages.set(key, `${pages.get(key) ?? ''} ${each.text}`);
    }
    turath.set(source, pages);
  }
  return spaced(pages.get(`${volume}/${page}`) ?? '');
}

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

  it('gives a sex only as a known value, cited, marked as owed, or with what shows it', () => {
    const wrong = [...identities.values()].filter(({ sex }) => sex && (!SEXES.includes(sex.value) || !(sex.shownBy || sex.claims === legacyUnreviewed || sex.claims.length > 0))).map((record) => record.slug);
    expect(wrong).toEqual([]);
  });

  it('keeps the words that show a sex as the book prints them, or says who confirmed it from the name', () => {
    const shown = [...identities.values()].flatMap(({ slug, name, sex }) => (sex?.shownBy ? [{ slug, name, value: sex.value, by: sex.shownBy }] : []));
    expect(shown.length).toBeGreaterThan(0);
    const wrong = shown.filter(({ name, value, by }) => {
      if (by.kind === 'NAME') return by.confirmedBy !== 'owner' || !/^\d{4}-\d{2}-\d{2}$/.test(by.on);
      if (!pageText(by.source, by.volume, by.page).includes(by.words)) return true;
      const given = strip(name).split(' ').slice(0, /^(عبي?د|أم|أبو) /u.test(strip(name)) ? 2 : 1).join(' ');
      if (by.kind === 'TANWIN') {
        const last = by.words.split(' ').at(-1)!;
        return value !== 'MALE' || given.length < 4 || !/[\u064b-\u064d]/u.test(last) || !new RegExp(`^و?${given}ا?$`, 'u').test(strip(last));
      }
      return by.kind === 'FULL_NAME' && !new RegExp(`(^|\\s)و?${given}\\s+${value === 'MALE' ? '(بن|ابن)' : '(بنت|ابنة)'}\\s`, 'u').test(strip(by.words));
    }).map(({ slug }) => slug);
    expect(wrong).toEqual([]);
  }, 60_000);

  it('gives everyone with an entry of their own a record, and the app shows its name', () => {
    expect(people.length).toBeGreaterThan(0);
    const differ = people.filter((person) => strip(identities.get(person.slug)?.name ?? '') !== person.name).map((person) => person.slug);
    expect(differ).toEqual([]);
  });

  it('keeps no sex in a record that disagrees with the entry', () => {
    const disagree = [...identities.values()].filter((identity) => {
      const stated = profiles.get(identity.slug)?.find((entry) => entry.predicate === 'SEX')?.classified;
      return identity.sex && stated && stated !== identity.sex.value;
    }).map((identity) => identity.slug);
    expect(disagree).toEqual([]);
  });
});
