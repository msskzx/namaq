import { describe, expect, it } from 'vitest';
import { chainSentence, genitive } from '@shared/tarajimGraph';
import { tiesGraph, allPeople, personName, sentenceName, TIE_PAIRS, tiePair } from './tarajim';

const MARKS = /[ً-ْٰ]/u;

describe('names in our own sentences', () => {
  it('stand alone vowelled as al-Dhahabi vowels them, and go into a sentence bare, where «أبو» after a noun reads «أبي»', () => {
    const abu = allPeople().find(person => person.vowelled?.startsWith('أَبُو '))!;
    expect(personName(abu)).toBe(abu.vowelled);
    expect(MARKS.test(sentenceName(abu))).toBe(false);
    expect(genitive(sentenceName(abu))).toMatch(/^أبي /u);
  });

  it('never carry a vowelled name into a chain sentence: the book\'s nominative endings do not sit in a genitive slot', () => {
    const vowelled = allPeople().filter(person => person.vowelled && MARKS.test(person.vowelled)).map(person => person.vowelled!);
    const sentences = TIE_PAIRS.flatMap(id => { const pair = tiePair(id); return pair ? [chainSentence(tiesGraph(), pair.steps, sentenceName)] : []; });
    expect(sentences.length).toBeGreaterThan(0);
    for (const sentence of sentences) expect(vowelled.filter(name => sentence.includes(name)), sentence).toEqual([]);
    expect(sentences.filter(sentence => /(?:ابنُ|بنتُ|ولدُ|زوجُ|زوجةُ|أخو|أختُ)\s+أبو\s/u.test(sentence))).toEqual([]);
  });
});
