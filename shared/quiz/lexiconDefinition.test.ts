import { describe, expect, it, vi } from 'vitest';
import { mukhtarDirectory } from '../lexicon/directory';
import { mukhtarFold } from '../lexicon/mukhtar';
import { markless } from '../quran/normalize';
import { seededRandom } from './feedQuiz';
import { isHeld } from './held';
import { spellsRoot } from './lexiconScan';
import { pool } from './poolReader';
import { unstore } from './lexiconPairs';
import { LEXICON_DEFINITION, contentWords, lexiconDefinitionQuiz } from './lexiconDefinition';

const ALL = { range: null, filters: {} };
const pairs = pool('lexicon').definition.map(unstore);
const asked = [1, 2, 3].flatMap(seed => lexiconDefinitionQuiz.questions(ALL, 'medium', seededRandom(seed)));

describe('definition questions from Mukhtar al-Sihah (owner, 2026-12-07: a contiguous cut of al-Razi\'s line)', () => {
  it('counts without opening entries and reads only candidates for the requested question', () => {
    const entry = vi.spyOn(mukhtarDirectory(), 'entry');
    try {
      expect(lexiconDefinitionQuiz.count(ALL)).toBe(pairs.length);
      expect(entry).not.toHaveBeenCalled();
      expect(lexiconDefinitionQuiz.questions(ALL, 'medium', seededRandom(1), 1)).toEqual(asked.slice(0, 1));
      expect(new Set(entry.mock.calls.map(([at]) => at)).size).toBeLessThan(new Set(pairs.map(pair => pair.at)).size);
    } finally {
      entry.mockRestore();
    }
  });

  it("quotes one unbroken piece of al-Razi's entry, from the word to the end of its definition, and cuts before what follows it («وَقُرِئَ», «وَقَوْلُهُ تَعَالَى», «وَبَابُهُ», «وَتَقُولُ»)", () => {
    for (const pair of pairs) {
      expect(mukhtarDirectory().entry(pair.at).raw.includes(pair.quote), pair.quote).toBe(true);
      expect(pair.quote.startsWith(`(${pair.word})`), pair.quote).toBe(true);
      expect(pair.quote.endsWith(pair.other), pair.quote).toBe(true);
      expect(/\s(?:وَقُرِئَ|وَقَوْلُهُ|وَبَابُهُ|وَتَقُولُ|الَّذِي|مِنْ|فِي|قَوْلِكَ)$/u.test(pair.other), pair.quote).toBe(false);
      expect(/\s(?:ولا تقل|يستوي فيه.*|وبابهما.*|وأصلها بالفارسية|أيضا وال\S+)$|^\S+ واحد$/u.test(markless(pair.other).bare), pair.quote).toBe(false);
      expect(/(?:^|\s)(?:و?قيل|قالوا|حتى|أي|أيضا|وحكى|وروى|وأنشد|فإذا|وإذا)$/u.test(markless(pair.other).bare), pair.quote).toBe(false);
    }
  });

  it('leaves out a line that explains no word by itself, and keeps a whole one that ends in al-Razi\'s «وَلَا تَقُلْ»', () => {
    const meanings = new Map(pairs.map(pair => [`${markless(pair.word).bare}: ${markless(pair.other).bare}`, pair]));
    expect(meanings.has('التوت: الفرصاد ولا تقل التوث')).toBe(true);
    expect(meanings.has('العجوز: المرأة الكبيرة')).toBe(true);
    for (const line of ['الغيل: اسم ذلك اللبن', 'التطمت: الأمواج ضرب بعضها بعضا', 'البشارة: المطلقة لا تكون إلا بالخير', 'الخيط: الأسود الفجر المستطيل']) expect(meanings.has(line), line).toBe(false);
  });

  it('asks both ways, says «من معاني» since a word may have more senses, and offers no wrong choice that shares a content word with the answer', () => {
    expect(asked.some(question => question.promptArabic.startsWith('من معاني «'))).toBe(true);
    expect(asked.some(question => question.promptArabic.startsWith('أيّ كلمة'))).toBe(true);
    for (const question of asked) {
      const lines = question.choices.map(choice => question.whereOf![choice.value]);
      const right = pairs.find(pair => question.whereOf![question.correctAnswer] === pair.quote)!;
      for (const line of lines.filter(each => each !== right.quote)) {
        const other = pairs.find(pair => pair.quote === line)!;
        expect([...contentWords(right.other)].some(word => contentWords(other.other).has(word)), `${question.key}: ${other.other}`).toBe(false);
        expect(contentWords(right.other).has(markless(other.word).bare.slice(2)), `${question.key}: ${other.word}`).toBe(false);
        expect(contentWords(other.other).has(markless(right.word).bare.slice(2)), `${question.key}: ${other.word}`).toBe(false);
      }
    }
  });

  it("never shows a definition that spells the entry's root or carries a note of al-Razi's («لُغَةٌ», «اسْمُ جِنْسٍ», «قَالَ»)", () => {
    for (const pair of pairs) {
      const meaning = markless(pair.other).bare;
      expect(spellsRoot(meaning, mukhtarFold(mukhtarDirectory().entry(pair.at).heading)), pair.quote).toBe(false);
      expect(/(?:^|\s)(?:لغة|اسم\s+جنس|و?قال)(?:\s|$)/u.test(meaning), pair.quote).toBe(false);
    }
  });

  it('asks a word the same way every time, and offers no held definition or near one as a wrong choice («القميص» for «الزي»)', () => {
    const [first, second] = [4, 5].map(seed => new Map(lexiconDefinitionQuiz.questions(ALL, 'medium', seededRandom(seed)).map(question => [question.key, question])));
    for (const [key, question] of first) expect(second.get(key)!.promptArabic).toBe(question.promptArabic);
    const held = new Set(pairs.filter(pair => isHeld(LEXICON_DEFINITION, `${LEXICON_DEFINITION}:${pair.at}:${pair.word}:${pair.other}`)).map(pair => pair.quote));
    expect(held.size).toBeGreaterThan(0);
    for (const question of first.values()) {
      const right = question.whereOf![question.correctAnswer];
      for (const line of Object.values(question.whereOf!).filter(each => each !== right)) expect(held.has(line), line).toBe(false);
      for (const [word, also] of [['(الزِّيُّ)', /^\(الْقَمِيصُ\)/u], ['(الْغَارُ)', /الْجَمَاعَةُ مِنَ النَّاسِ/u]] as const) if (right.startsWith(word)) expect(Object.values(question.whereOf!).some(line => also.test(line)), word).toBe(false);
    }
  });

  it('gives every question its own key', () => {
    const keys = lexiconDefinitionQuiz.questions(ALL, 'medium', seededRandom(1)).map(question => question.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
