import { describe, expect, it } from 'vitest';
import { gradeTreeAnswers, matchedWords, rightWords, typedMarks } from './branchAnswers';

it('grades each answer against its own ayat, so a right answer typed under another ayah is wrong', () => {
  const fath = { words: ['وَكَانَ', 'ٱللَّهُ'], ayat: [], children: [
    { words: ['عَلِيمًا', 'حَكِيمًۭا'], ayat: ['48:4'], children: [] },
    { words: ['عَزِيزًا', 'حَكِيمًۭا'], ayat: ['48:7', '48:19'], children: [] },
  ] };
  expect(gradeTreeAnswers(fath, ['عليما حكيما', 'عزيزا حكيما'])).toEqual([true, true]);
  expect(gradeTreeAnswers(fath, ['غفورا رحيما', 'عليما حكيما'])).toEqual([false, false]);
  expect(gradeTreeAnswers(fath, ['عزيزا حكيما', 'عليما حكيما'])).toEqual([false, false]);
});

describe('matchedWords', () => {
  it('accepts the usual spelling of a word written in the Quran rasm', () => {
    const pairs: [string, string][] = [
      ['السماوات', 'ٱلسَّمَـٰوَٰتِ'],
      ['الكتاب', 'ٱلْكِتَـٰبَ'],
      ['هذا', 'هَـٰذَا'],
      ['ذلك', 'ذَٰلِكَ'],
      ['إله', 'إِلَـٰهَ'],
      ['الصلاة', 'ٱلصَّلَوٰةَ'],
      ['الحياة', 'ٱلْحَيَوٰةِ'],
      ['الربا', 'ٱلرِّبَوٰا۟'],
      ['موسى', 'مُوسَىٰ'],
      ['التوراة', 'ٱلتَّوْرَىٰةَ'],
      ['شيئا', 'شَيْـًۭٔا'],
      ['آمنوا', 'ءَامَنُوا۟'],
      ['امنوا', 'ءَامَنُوا۟'],
      ['الملائكة', 'ٱلْمَلَـٰٓئِكَةِ'],
      ['له', 'لَهُۥ'],
      ['أرأيتم', 'أَرَءَيْتُمْ'],
      ['أأسجد', 'ءَأَسْجُدُ'],
      ['يسألونك', 'يَسْـَٔلُونَكَ'],
      ['النبيين', 'ٱلنَّبِيِّـۧنَ'],
      ['إبراهيم', 'إِبْرَٰهِـۧمَ'],
      ['يستوون', 'يَسْتَوُۥنَ'],
    ];
    for (const [typed, rasm] of pairs) expect(matchedWords(typed, [rasm]), typed).toBe(1);
  });

  it('rejects a different word with the same consonants', () => {
    const pairs: [string, string][] = [
      ['قال', 'قُلْ'],
      ['قل', 'قَالَ'],
      ['لا', 'إِلَىٰ'],
      ['ما', 'يَوْمَ'],
      ['و', 'أَوْ'],
      ['ل', 'لَا'],
    ];
    for (const [typed, rasm] of pairs) expect(matchedWords(typed, [rasm]), typed).toBe(0);
  });

  it('counts the words typed and ignores spaces inside an answer', () => {
    expect(matchedWords('برب المشارق والمغارب', ['بِرَبِّ', 'ٱلْمَشَـٰرِقِ', 'وَٱلْمَغَـٰرِبِ', 'إِنَّا'])).toBe(3);
    expect(matchedWords('يا أيها', ['يَـٰٓأَيُّهَا', 'ٱلَّذِينَ'])).toBe(1);
    expect(matchedWords('غل', ['غِلْمَانٌۭ'])).toBe(0);
  });
});

describe('keyboard spelling variants', () => {
  it('accepts common hamza seat keyboard substitutions without changing other consonants', () => {
    expect(matchedWords('علي كل شي شهيد', ['عَلَىٰ', 'كُلِّ', 'شَىْءٍ', 'شَهِيدٌ'])).toBe(4);
    expect(matchedWords('يوم يذ', ['يَوْمَئِذٍ'])).toBe(1);
    expect(matchedWords('يومنون', ['يُؤْمِنُونَ'])).toBe(1);
    expect(matchedWords('علي كل حي شهيد', ['عَلَىٰ', 'كُلِّ', 'شَىْءٍ', 'شَهِيدٌ'])).toBe(0);
    expect(matchedWords('شهيد', ['شَىْءٍ'])).toBe(0);
  });
});

describe('gradeTreeAnswers', () => {
  const prophet = {
    words: ['يَـٰٓأَيُّهَا', 'ٱلنَّبِىُّ'], ayat: [], children: [
      { words: 'لِمَ تُحَرِّمُ مَآ أَحَلَّ ٱللَّهُ لَكَ تَبْتَغِى مَرْضَاتَ أَزْوَٰجِكَ وَٱللَّهُ غَفُورٌۭ رَّحِيمٌۭ'.split(' '), ayat: ['66:1'], children: [] },
      { words: 'جَـٰهِدِ ٱلْكُفَّارَ وَٱلْمُنَـٰفِقِينَ وَٱغْلُظْ عَلَيْهِمْ وَمَأْوَىٰهُمْ جَهَنَّمُ وَبِئْسَ ٱلْمَصِيرُ'.split(' '), ayat: ['66:9'], children: [] },
      { words: ['قُل'], ayat: ['33:28'], children: [] },
    ],
  };
  const results = (typed: string[]) => gradeTreeAnswers(prophet, typed);

  it('accepts a leaf from its first two words when every word typed is right', () => {
    expect(results(['لم تحرم', 'جاهد الكفار', 'قل'])).toEqual([true, true, true]);
    expect(results(['لم تحرم ما أحل الله لك تبتغي مرضات ازواجك', 'جاهد الكفار و المنافقين و اغلظ', 'قل'])).toEqual([true, true, true]);
  });

  it('rejects a leaf with a wrong or missing word after the first two', () => {
    expect(results(['لم تحرم ما أحل الله لك تبتغي ممرضات', 'جاهد الكفار و اغلظ', 'قل لهم'])).toEqual([false, false, false]);
  });

  it('rejects a leaf with fewer than two correct opening words', () => {
    expect(results(['لم', 'جاهد الكافرين', 'قال'])).toEqual([false, false, false]);
  });

  it('still requires every word at a node that splits again', () => {
    const tree = { words: ['يَطُوفُ', 'عَلَيْهِمْ'], ayat: [], children: [
      { words: ['غِلْمَانٌ', 'لَهُمْ'], ayat: ['52:24'], children: [] },
      { words: ['وِلْدَانٌ', 'مُخَلَّدُونَ'], ayat: [], children: [
        { words: ['بِأَكْوَابٍ'], ayat: ['56:17'], children: [] },
        { words: ['إِذَا', 'رَأَيْتَهُمْ'], ayat: ['76:19'], children: [] },
      ] },
    ] };
    expect(gradeTreeAnswers(tree, ['غلمان لهم', 'ولدان', 'بأكواب', 'إذا رأيتهم'])).toEqual([true, false, true, true]);
    expect(gradeTreeAnswers(tree, ['غلمان لهم', 'ولدان مخلدون', 'بأكواب', 'إذا رأيتهم']).every(Boolean)).toBe(true);
  });

  it('forgives typing the last word of the node before again, when it is spelled right', () => {
    expect(results(['النبي لم تحرم', 'النبي جاهد الكفار', 'النبي قل'])).toEqual([true, true, true]);
    expect(results(['يا أيها النبي لم تحرم', 'جاهد الكفار', 'قل'])[0]).toBe(false);
    expect(results(['النبى لم تحرم', 'الكفار جاهد الكفار', 'نبي قل'])).toEqual([true, false, false]);
  });

  it('keeps a node\'s own first word when it is the same as the word before', () => {
    const tree = { words: ['قَالَ', 'إِن'], ayat: [], children: [
      { words: ['إِن', 'كُنتَ'], ayat: ['1:1'], children: [] },
      { words: ['هَـٰذَآ', 'إِلَّا'], ayat: ['1:2'], children: [] },
    ] };
    expect(gradeTreeAnswers(tree, ['إن كنت', 'هذا إلا']).every(Boolean)).toBe(true);
    expect(gradeTreeAnswers(tree, ['إن إن كنت', 'إن هذا إلا']).every(Boolean)).toBe(true);
  });
});

describe('rightWords', () => {
  const words = ['مِّنَ', 'ٱلْأَنۢبَآءِ', 'مَا', 'فِيهِ'];
  it('counts the typed words that are right from the start', () => {
    expect(rightWords('من الانباء ما', words)).toBe(3);
    expect(rightWords('من الاخبار', words)).toBe(1);
    expect(rightWords('الاخبار من', words)).toBe(0);
    expect(rightWords('', words)).toBe(0);
  });
});

describe('typedMarks (owner, 2026-11-19: one extra letter marks that word alone)', () => {
  const words = 'يَسۡعَىٰ نُورُهُم بَيۡنَ أَيۡدِيهِمۡ وَبِأَيۡمَٰنِهِم بُشۡرَىٰكُمُ'.split(' ');
  it('strikes only the misspelled word, and reads a lone «و» with the word after it', () => {
    expect(typedMarks('يسعى نوررهم بين ايديهم و بايمانهم بشراكم', words)).toEqual([true, false, true, true, true, true, true]);
  });
  it('strikes a word typed twice, and not the words after it', () => {
    expect(typedMarks('يسعى نورهم نورهم بين ايديهم', words)).toEqual([true, true, false, true, true]);
  });
  it('does not pass words typed far from their place: a missing start is wrong', () => {
    expect(typedMarks('بين ايديهم', words)).toEqual([false, false]);
  });
});
