import { describe, expect, it } from 'vitest';
import { TRAIT_HEADINGS, traitSpans, traitWords } from './tarajimTraits';
import { mukhtarOfHeading, mukhtarSentence } from './lexicon/mukhtar';
import { allPeople } from './peopleDirectory';
const peopleJson = allPeople();

const sentences = (peopleJson as { appearance?: { text: string }[] }[]).flatMap(person => (person.appearance ?? []).map(fact => fact.text));

const labels = (text: string) => traitSpans(text).map(span => span.label);

describe('a person\'s looks in the book\'s words', () => {
  it('finds the words as printed, vowelled or not, the longer phrase first', () => {
    expect(labels('كان أبو بكر أبيض أصفر لطيفا جعدا مسترق الوركين، لا يثبت إزاره على وركيه')).toEqual(['أبيض', 'أصفر', 'لطيف', 'جعد', 'مسترق الوركين']);
    expect(labels('رَأَيْتُ أَبَا أُسَيْدٍ بَعْدَ أَنْ ذَهَب بَصَرُهُ قَصِيْراً، دَحْدَاحاً، أَبْيَضَ الرَّأْسِ وَاللِّحْيَةِ')).toEqual(['قصير', 'دحداح', 'أبيض الرأس واللحية']);
  });

  it('leaves out a word the clause denies, and keeps a denial the book words as a trait', () => {
    const prophet = labels('كان ربعة من القوم، ليس بالطويل البائن، ولا بالقصير، أزهر اللون، ليس بأبيض أمهق، ولا آدم، ليس بجعد قطط، ولا بالسبط');
    expect(prophet).toEqual(['ربعة', 'ليس بالطويل', 'ولا بالقصير', 'أزهر اللون']);
    expect(labels('حسن الوجه، إذا مشى أسرع، ولا يغير شعره')).toEqual(['حسن الوجه', 'لا يغير شعره']);
  });

  it('links a trait word only to a Mukhtar al-Sihah sentence that is there', () => {
    for (const [label, [heading, sentence]] of Object.entries(TRAIT_HEADINGS)) {
      const found = mukhtarOfHeading(heading);
      expect(found, label).not.toBeNull();
      expect(mukhtarSentence(found!.at, sentence), `${label} → ${heading}: ${sentence}`).not.toBeNull();
    }
  });

  it('names a phrase\'s chip by the one word al-Razi explains, a word of the phrase itself (owner, 2026-12-05)', () => {
    const named = Object.entries(TRAIT_HEADINGS).filter(([, [, , shown]]) => shown);
    expect(named.length).toBeGreaterThan(0);
    for (const [label, [, , shown]] of named) expect(label.split(' ').length > 1 && label.split(' ').includes(shown!), `${label} → ${shown}`).toBe(true);
    expect(traitWords([{ text: 'كان مسترق الوركين' }]).map(word => word.label)).toEqual(['الوركين']);
  });

  it('gives one word per entry, in the order the reports give them', () => {
    expect(traitWords([{ text: 'كان أبيض نحيفا خفيف العارضين، يخضب شيبه بالحناء والكتم' }, { text: 'كان نحيفا جعدا' }]).map(word => word.label))
      .toEqual(['نحيف', 'خفيف العارضين', 'يخضب', 'جعد']);
  });

  it('finds at least one trait in every appearance sentence of the book that describes a body', () => {
    const missing = sentences.filter(text => labels(text).length === 0);
    expect(missing).toEqual([]);
  });
});
