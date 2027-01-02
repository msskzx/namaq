import { gharibData } from '@shared/quran/quranData';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { spanKeys, toldSlugs, toldStory } from '@shared/quran/prophets/told';
import { allPeople } from './tarajim';
import { AYAH_ORDER } from './ayahOrder';
import { ayahDoors, ayahPartHead, ayahPartOf, peopleOfAyah, storiesToldOf, type AyahDoor } from './ayahDoors';
import { ayahSections } from './ayahPage';

vi.mock('./books', () => ({ bookState: () => 'on' }));
const opened = vi.hoisted(() => [] as unknown[][]);
vi.mock('./ways', () => new Proxy({ __esModule: true } as Record<string, unknown>, {
  has: () => true,
  get: (_, name) => (name === 'then' ? undefined : (...given: unknown[]) => { opened.push([name, ...given]); }),
}));
gharibData();
beforeEach(() => { opened.length = 0; });

const doors = (key: string) => ayahDoors(key, ayahSections(key));
const door = (key: string, label: string) => doors(key).find(each => each.label === label)!;
const opens = (each: AyahDoor) => { opened.length = 0; each.open(); return opened[0]; };

describe("an ayah's page in cards (owner, 2026-12-31)", () => {
  it('starts with the tafsir, opened in the book itself, and ends with the mushaf at the ayah', () => {
    const all = doors('9:40');
    expect(door('1:2', 'تفسيرها').line).toBe('شرح الآيات من ١ إلى ٧');
    expect(all[0]).toMatchObject({ label: 'تفسيرها', line: 'شرح الآية' });
    expect(opens(all[0])).toEqual(['openBookAt', 'sadi', '9:40']);
    expect(all.at(-1)).toMatchObject({ label: 'في المصحف', line: 'الصفحة ١٩٣' });
    expect(opens(all.at(-1)!)).toEqual(['openMushaf', '9:40']);
  });

  it('leads from al-Tawbah 40 to Abu Bakr, not to a scene of his', () => {
    expect(door('9:40', 'من تشير إليه').line).toContain('أبو بكر');
    expect(opens(door('9:40', 'من تشير إليه'))).toEqual(['openPerson', 'abu-bakr-as-siddiq']);
    expect(doors('9:40').some(({ label }) => label === 'مشهدها')).toBe(false);
  });

  it('says an ayah refers to someone only where a person has checked it, since a scene can also quote an ayah about others', () => {
    const referring = AYAH_ORDER.filter(key => peopleOfAyah(key, ayahSections(key)).some(({ why }) => why === 'من تشير إليه'));
    expect(referring).toEqual(['9:40']);
  });

  it("leads from every ayah of a prophet's story to that story, drawn or not", () => {
    for (const slug of toldSlugs()) {
      for (const key of new Set(toldStory(slug)!.places.flatMap(spanKeys))) {
        const stories = storiesToldOf(key, ayahSections(key));
        const reached = stories.map(story => { opened.length = 0; story.open(); return opened[0]; });
        expect(reached.some(([way, to]) => (way === 'openProphetStory' || way === 'openProphetScene') && to === slug), `${slug} ${key}`).toBe(true);
        expect(doors(key).some(({ label }) => label === (stories.length > 1 ? 'قصصها' : 'قصتها')), key).toBe(true);
      }
    }
  });

  it('leads from an ayah to everyone whose entry ties them to it', () => {
    for (const { slug, ayat } of allPeople()) {
      for (const { value: key } of ayat) {
        if (typeof key === 'string') expect(peopleOfAyah(key, ayahSections(key)).map(person => person.slug), `${slug} ${key}`).toContain(slug);
      }
    }
  });

  it('gives an ayah one card of a kind, whose details are a page that exists', () => {
    for (const key of AYAH_ORDER) {
      const all = doors(key);
      expect(new Set(all.map(({ label }) => label)).size, key).toBe(all.length);
      for (const each of all) {
        const [way, , part] = opens(each);
        if (way === 'openAyahPart') expect(ayahPartOf(part as string), `${key} ${each.label}`).toBeDefined();
      }
    }
  });

  it("leads from an ayah a Sahih hadith says why it came down to that hadith", () => {
    expect(door('2:144', 'حديثها').line).toBe('البخاري ٣٩٩');
    expect(opens(door('2:144', 'حديثها'))).toEqual(['openSahih', 'bukhari', 399]);
    expect(doors('3:144').some(({ label }) => label === 'حديثها')).toBe(false);
  });

  it('says of several people only what holds for all of them', () => {
    expect(opens(door('6:52', 'فيمن نزلت'))).toEqual(['openAyahPart', '6:52', 'people']);
    expect(peopleOfAyah('33:37', ayahSections('33:37')).map(({ why }) => why).sort()).toEqual(['في التراجم', 'فيمن نزلت']);
    expect(opens(door('33:37', 'أهلها'))).toEqual(['openAyahPart', '33:37', 'people']);
  });

  it('names a details page by its part and its ayah, and refuses a part that is none', () => {
    expect(ayahPartHead('9:40', 'irab').title).toMatch(/^إعراب .*\u00a0٤٠$/);
    expect(ayahPartOf('toString')).toBeUndefined();
  });
});
