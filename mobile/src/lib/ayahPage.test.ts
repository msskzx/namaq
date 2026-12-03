import { describe, expect, it, vi } from 'vitest';
import { STORIES as PROPHET_STORIES } from '@shared/quran/prophets/stories';
import { OATHS } from '@shared/quran/oaths';
import { OPENING_CARDS } from '@shared/quran/openingKinds';
import { surahTopicsOf } from '@shared/quran/surahTopics';
import { ayahSections, ORDER, sectionNames, type AyahSection } from './ayahPage';
import { STORIES as SIRA_STORIES } from './stories';
import { PEOPLE } from './tarajim';
import { inAyat } from './links';
import { revealedIn } from '@shared/stories/story';
import gharib from '@shared/data/quran/gharib';
import mufradat from '@shared/data/quran/mufradat';
import { gharibAt, mufradatOf } from '@shared/quran/gharib';
import ukbari from '@shared/data/quran/irabUkbari';
import kashshaf from '@shared/data/quran/kashshaf';
import { ukbariAt } from '@shared/quran/irab';
import { kashshafAt } from '@shared/quran/kashshaf';

vi.mock('./books', () => ({ bookState: () => 'on' }));

const has = (key: string, test: (section: AyahSection) => boolean) => ayahSections(key).some(test);

describe("an ayah's page (owner, 2026-11-22)", () => {
  it('has a mutashabih section wherever the long-press menu offers «المتشابهات», pondering trees too (عبس ٣٢)', () => {
    expect(has('80:32', section => section.id === 'trees')).toBe(true);
  });

  it('keeps the agreed order of sections on every ayah of a surah', () => {
    for (let ayah = 1; ayah <= 286; ayah++) {
      const at = ayahSections(`2:${ayah}`).map(section => ORDER.indexOf(section.id));
      expect(at.every(i => i >= 0), `2:${ayah}`).toBe(true);
      expect(at, `2:${ayah}`).toEqual([...at].sort((a, b) => a - b));
    }
  });

  it('lists every oath on each ayah it spans, with the id the oaths page opens at', () => {
    const oaths = [...OATHS.allah, ...OATHS.others];
    expect(oaths.length).toBeGreaterThan(0);
    for (const oath of oaths) {
      for (let ayah = oath.range[0]; ayah <= oath.range[1]; ayah++) {
        expect(has(`${oath.surah}:${ayah}`, section => section.id === 'oath' && section.oath === `${oath.surah}:${oath.range[0]}`), `${oath.surah}:${ayah}`).toBe(true);
      }
    }
  });

  it('lists an opening only on a surah\'s opening ayah, never on the next ayah of a long one', () => {
    const shared = OPENING_CARDS.filter(card => !card.alone && card.surahs.length > 1);
    expect(shared.length).toBeGreaterThan(0);
    for (const card of shared) {
      for (const surah of card.surahs.filter(each => each !== 1)) {
        expect(has(`${surah}:1`, section => section.id === 'opening' && section.card === card.id), `${surah}:1`).toBe(true);
      }
    }
    expect(has('1:1', section => section.id === 'opening')).toBe(false);
  });

  it("lists every prophet's story event on each ayah it tells", () => {
    for (const [slug, story] of Object.entries(PROPHET_STORIES)) {
      story.events.forEach((event, at) => {
        for (const { surah, range: [first, last] } of event.segments) {
          for (let ayah = first; ayah <= last; ayah++) {
            expect(has(`${surah}:${ayah}`, section => section.id === 'prophet' && section.slug === slug && section.at === at), `${slug} ${surah}:${ayah}`).toBe(true);
          }
        }
      });
    }
  });

  it('lists every sira story on the first and last ayah of each set it gives, with that set', () => {
    const told = SIRA_STORIES.flatMap(story => story.ayat.map(ayat => ({ slug: story.slug, ayat })));
    expect(told.length).toBeGreaterThan(0);
    for (const { slug, ayat } of told) {
      for (const key of [ayat.from, ayat.to]) {
        expect(has(key, section => section.id === 'sira' && section.story.slug === slug && section.ayat === ayat), `${slug} ${key}`).toBe(true);
        for (const section of ayahSections(key)) if (section.id === 'sira') expect(inAyat(key, section.ayat.from, section.ayat.to), `${section.story.slug} on ${key}`).toBe(true);
      }
    }
  });

  it("shows on an ayah's page every person whose entry ties him to it", () => {
    const tied = PEOPLE.flatMap(person => person.ayat.flatMap(fact => (typeof fact.value === 'string' ? [{ slug: person.slug, key: fact.value }] : [])));
    expect(tied.length).toBeGreaterThan(0);
    const named = (key: string, slug: string) => has(key, section => section.id === 'sira' && revealedIn(section.ayat) && section.ayat.about?.slug === slug);
    const own = (key: string, slug: string) => has(key, section => section.id === 'person' && section.slug === slug);
    for (const { slug, key } of tied) expect([named(key, slug), own(key, slug)], `${slug} ${key}`).toContainEqual(true);
    for (const { slug, key } of tied) expect(named(key, slug) && own(key, slug), `${slug} ${key} twice`).toBe(false);
  });

  it('names the part of a divided section, not the whole section', () => {
    for (let surah = 1; surah <= 114; surah++) {
      for (const [index, top] of (surahTopicsOf(surah)?.sections ?? []).entries()) {
        for (const part of top.parts ?? []) {
          if (part.from === undefined) continue;
          const topic = ayahSections(`${surah}:${part.from}`).find(section => section.id === 'topic');
          expect(topic, `${surah}:${part.from}`).toMatchObject({ section: index, title: part.title });
        }
      }
    }
  });

  it("shows the words' meanings from both books the word sheet reads, al-Raghib's too (owner, al-Zukhruf 79)", () => {
    const zukhruf = ayahSections('43:79').find(section => section.id === 'gharib');
    expect(zukhruf?.id === 'gharib' && zukhruf.articles.map(article => article[0].replace(/[\u064B-\u0652]/g, ''))).toContain('برم');
    for (const [key, links] of Object.entries(mufradat.words)) {
      const section = ayahSections(key).find(each => each.id === 'gharib');
      const shown = section?.id === 'gharib' ? section : null;
      const sheet = links.flatMap((_, word) => mufradatOf(mufradat, key, word)?.at ?? []);
      expect(shown?.articles.map(article => article.at).sort() ?? [], key).toEqual([...new Set(sheet)].sort());
      expect(shown?.entries.map(entry => entry.at) ?? [], key).toEqual(gharibAt(gharib, key).map(entry => entry.at));
    }
  });

  it("names each kind of section once on a saved ayah's line, in page order", () => {
    const key = Object.values(PROPHET_STORIES).flatMap(story => story.events).flatMap(event => event.segments)
      .map(segment => `${segment.surah}:${segment.range[0]}`).find(each => ayahSections(each).filter(section => section.id === 'prophet').length > 1);
    expect(key).toBeDefined();
    const names = sectionNames(ayahSections(key!));
    expect(names).toEqual([...new Set(names)]);
    expect(names.filter(name => name === 'قصة')).toHaveLength(1);
  });
});

describe("an ayah's sections read every book of their kind (owner, 2026-11-30)", () => {
  it("shows the i'rab section where only al-'Ukbari speaks, with all he says on the ayah", () => {
    let alone = 0;
    for (const key of new Set(ukbari.entries.map(([surah, ayah]) => `${surah}:${ayah}`))) {
      const section = ayahSections(key, { ukbari }).find(each => each.id === 'irab');
      expect(section?.id === 'irab' && section.ukbari, key).toEqual(ukbariAt(ukbari, key));
      if (section?.id === 'irab' && !section.short) alone += 1;
    }
    expect(alone).toBeGreaterThan(0);
  });

  it("shows the balagha section where only al-Zamakhshari speaks, with his passage", () => {
    for (const key of new Set(kashshaf.entries.map(([surah, from]) => `${surah}:${from}`))) {
      const passage = kashshafAt(kashshaf, key);
      const section = ayahSections(key, { kashshaf }).find(each => each.id === 'balagha');
      expect(section?.id === 'balagha' && section.kashshaf, key).toEqual(passage);
    }
  });

  it('keeps the agreed order with both books added', () => {
    for (let ayah = 1; ayah <= 286; ayah++) {
      const at = ayahSections(`2:${ayah}`, { kashshaf, ukbari }).map(section => ORDER.indexOf(section.id));
      expect(at, `2:${ayah}`).toEqual([...at].sort((a, b) => a - b));
    }
  });
});
