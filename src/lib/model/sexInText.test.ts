import { allPeople } from '@shared/peopleDirectory';
import { describe, expect, it } from 'vitest';
import type { AppPerson } from '@shared/tarajim';
import { identityRoot, loadIdentities } from '../catalog/identity';
import { loadModel } from './load';
import { renderSpanRecord } from './render';
import { settled, sexAtMention } from './sexInText';

const at = (text: string, name: string) => sexAtMention(text, name, text.indexOf(name));

describe('a person\'s sex from the book\'s words', () => {
  it('reads the word that names the tie beside the name', () => {
    expect(at('فَقَالَ لِزَوْجَتِهِ قُرَيْبَةَ أُخْتِ الصِّدِّيْقِ', 'قُرَيْبَةَ')).toEqual(['FEMALE']);
    expect(at('وَأُمُّهُ: سُمَيَّةُ، فَهُوَ أَخُو زِيَادِ بنِ أَبِيْهِ لأُمِّهِ', 'سُمَيَّةُ')).toEqual(['FEMALE']);
    expect(at('وَأُمُّهُ: سُمَيَّةُ، فَهُوَ أَخُو زِيَادِ بنِ أَبِيْهِ لأُمِّهِ', 'زِيَادِ بنِ أَبِيْهِ')).toEqual(['MALE']);
    expect(at('مَالِكُ بنُ رَبِيْعَةَ بنِ البَدَنِ', 'رَبِيْعَةَ بنِ البَدَنِ')).toEqual(['MALE']);
    expect(at('وَابْنِ عَمَّتِهِ صَفِيَّةَ بِنْتِ عَبْدِ المُطَّلِبِ', 'صَفِيَّةَ')).toEqual(['FEMALE']);
  });

  it('reads a list by the word that heads it or closes it', () => {
    expect(at('بَنُوْهُ؛ المُنْذِرُ، وَحَمْزَةُ، وَالزُّبَيْرُ', 'وَحَمْزَةُ')).toEqual(['MALE']);
    expect(at('وَقَدْ قُتِلَ مُحَمَّدٌ، وَيَحْيَى، وَعَبْدُ اللهِ، بَنُو ثَابِتِ بنِ قَيْسٍ', 'وَيَحْيَى')).toEqual(['MALE']);
  });

  it('reads nothing where the words are for either', () => {
    expect(at('وَلَدَاهُ؛ رَوَّادٌ، وَكَيِّسَةُ', 'وَكَيِّسَةُ')).toEqual([]);
    expect(at('فَوَلَدَتْ لَهُ: عَبْدَ اللهِ، وَكَرِيْمَةَ', 'وَكَرِيْمَةَ')).toEqual([]);
    // A dual may hold a daughter: «ابناه؛ مصعب بن شيبة، وصفية بنت شيبة».
    expect(at('وَلأَخَوَيْهِ عَطِيَّةَ وَالصَّمَّاءِ', 'وَالصَّمَّاءِ')).toEqual([]);
    // After «ابن» may stand a mother: «معوذ ابن عفراء».
    expect(at('مُعَوِّذُ ابْنُ عَفْرَاءَ', 'عَفْرَاءَ')).toEqual([]);
    expect(at('أُمُّهُ: هِيَ هِنْدُ بِنْتُ سَهْلٍ', 'أُمُّهُ')).toEqual([]);
  });

  it('reads no side-word as the tie, and no singular as the head of a list', () => {
    expect(at('فَهُوَ أَخُوْهُ لأُمِّهِ زِيَادٌ', 'زِيَادٌ')).toEqual([]);
    expect(at('وَأُمُّهُ: سُمَيَّةُ، وَزِيَادٌ', 'وَزِيَادٌ')).toEqual([]);
    expect(at('رَوَى عَنْ أَبِيْهِ: سَعْدٍ، وَعَائِشَةَ', 'وَعَائِشَةَ')).toEqual([]);
    expect(at('وَاسْمُ أَبِيْهِ: جَحْدَرٌ', 'جَحْدَرٌ')).toEqual(['MALE']);
  });

  it('stops the build when the words at two mentions of one person disagree', () => {
    expect(() => settled(new Map([['afra-bint-ubayd', new Set(['MALE', 'FEMALE'] as const)]]))).toThrow(/afra-bint-ubayd/);
    expect(settled(new Map([['qaribah-bint-abi-quhafah', new Set(['FEMALE'] as const)]])).get('qaribah-bint-abi-quhafah')).toBe('FEMALE');
  });

  it('agrees with every identity record that gives a sex, at every mention of that person', () => {
    const identities = loadIdentities(identityRoot);
    const wrong: string[] = [];
    let read = 0;
    for (const folder of loadModel('.')) for (const file of folder.units) for (const identification of file.identifications) {
      const known = identification.agent && identities.get(identification.agent)?.sex?.value;
      if (identification.status === 'REJECTED' || !known) continue;
      const mention = file.mentions.find((m) => m.id === identification.mention)!;
      const text = renderSpanRecord(folder, file.spans.find((span) => span.id === mention.parent)!, '.');
      let index = -1;
      for (let i = 0; i < mention.occurrence; i++) index = text.indexOf(mention.exact, index + 1);
      for (const sex of sexAtMention(text, mention.exact, index)) {
        read++;
        if (sex !== known) wrong.push(`${identification.agent} ${file.unit.id} ${mention.id}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(read).toBeGreaterThan(0);
  }, 60_000);

  it('gives every parent, child, spouse and cousin in the app a sex, or a child a record that says why not', () => {
    const people: AppPerson[] = allPeople();
    const identities = loadIdentities(identityRoot);
    const unsexed = people.flatMap((person) => [...person.parents, ...person.spouses, ...person.cousins,
      ...person.children.filter((child) => !identities.get(child.slug)?.sexUnknown)]
      .filter((link) => !link.sex).map((link) => `${person.slug} → ${link.slug}`));
    expect(unsexed).toEqual([]);
  });
});
