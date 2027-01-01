import { describe, expect, it } from 'vitest';
import { spellSigns } from './signs';
import { skeleton } from './irabUkbari';
import { authorText, firstWords, headingsFor, letters, meaningOf, meaningPicks, placeEntry, quotesOf, readGharib, readMufradat, type MushafWord } from './gharib';

const page = (id: number, text: string, at = id) => ({ id, text, vol: '1', page: at });

describe("placing Ibn Qutaybah's entries", () => {
  const ayat: [number, string][] = [[265, 'كَمَثَلِ جَنَّةِۭ بِرَبۡوَةٍ أَصَابَهَا وَابِلٞ فَـَٔاتَتۡ أُكُلَهَا'], [275, 'فَمَن جَآءَهُۥ مَوۡعِظَةٞ مِّن رَّبِّهِۦ']];
  const mushaf: MushafWord[] = ayat.flatMap(([ayah, text]) => text.split(' ').map((token, at) => ({ surah: 2, ayah, at, skeleton: skeleton(token), text: token })));
  const first = firstWords(mushaf);
  const entry = (text: string) => ({ surah: 2, from: 0, to: 0, numbered: false, page: 97, id: 1, text });

  it('puts his word on the mushaf word whose waw and ya agree with it, not on one with the same consonants', () => {
    expect(placeEntry(entry('(الرَّبْوة): الارتفاع.'), mushaf, first, 265)).toEqual([[265, 2, 2]]);
    expect(placeEntry(entry('﴿أُكُلَهَا﴾: ثَمَرُها.'), mushaf, first, 265)).toEqual([[265, 6, 6]]);
  });

  it('puts an entry numbered for several ayat on its word in each, and on the ayah alone where the word is not there', () => {
    const listed = { ...entry('٢٦٥و٢٧٥- ﴿مِنْ رَبِّهِ﴾ من عنده.'), numbered: true, from: 265, to: 275, listed: [265, 275] };
    expect(placeEntry(listed, mushaf, first, 0)).toEqual([[265, -1, -1], [275, 3, 4]]);
  });
});

describe("Ibn Qutaybah's text", () => {
  it("keeps the author's words: no notes below the rule, no note calls, no tags", () => {
    expect(authorText('﴿رَيْبَ﴾ أي شك (١) .<br>_________\n(١) حاشية المحقق')).toBe('﴿رَيْبَ﴾ أي شك.');
  });

  it('opens an entry on a numbered line or a quote and runs on over the lines after it', () => {
    const entries = readGharib([page(36, 'سورة الحمد\n٢- ﴿الْحَمْدُ لِلَّهِ﴾ الشكر.\nو﴿رَبِّ﴾ المالك.\nقال الشاعر: بيت\nسورة البقرة\n٢- ﴿لا رَيْبَ﴾ لا شك فيه.')]);
    expect(entries.map(({ surah, from, numbered, text }) => [surah, from, numbered, text])).toEqual([
      [1, 2, true, '٢- ﴿الْحَمْدُ لِلَّهِ﴾ الشكر.'],
      [1, 2, false, 'و﴿رَبِّ﴾ المالك.\nقال الشاعر: بيت'],
      [2, 2, true, '٢- ﴿لا رَيْبَ﴾ لا شك فيه.'],
    ]);
  });

  it('opens an entry on a line numbered for several ayat', () => {
    const entries = readGharib([page(36, 'سورة الحمد\nسورة البقرة\n١٤- ﴿كُفِرَ﴾ جحد.\n١٥و٥١- ﴿مُدَّكِرٍ﴾ معتبر.\n١٦، ١٨- ﴿وَنُذُرِ﴾ إنذاري.\n٣، ٤، ٥ ﴿أَيَحْسَبُ﴾ أيظن.')]);
    expect(entries.map(({ from, listed }) => listed ?? from)).toEqual([14, [15, 51], [16, 18], [3, 4, 5]]);
  });

  it('reads the quotes on the first line, or a word in parentheses', () => {
    expect(quotesOf('٣١- و (الأَبُّ) المَرْعَى.')).toEqual(['الأَبُّ']);
    expect(quotesOf('﴿مَاءً ثَجَّاجًا﴾ أي سَيَّالا.')).toEqual(['مَاءً ثَجَّاجًا']);
  });
});

describe('«ما المعنى؟» meanings', () => {
  const one = (text: string) => meaningOf({ text, places: [[14, 3, 4]] });

  it('takes a short meaning of his own', () => {
    expect(one('﴿مَاءً ثَجَّاجًا﴾ أي سَيَّالا.')).toBe('أي سَيَّالا.');
  });

  it('takes his first sentence when more follows, and an addition to the ayah', () => {
    expect(one('﴿مَاءً﴾ أي سيالا. وأصله من الثج.')).toBe('أي سيالا.');
    expect(one('﴿مَاءً﴾ أي سيالا. وفيه قول آخر: كثيرا.')).toBeNull();
    expect(one('﴿مَاءً﴾ في الأرحام.')).toBe('في الأرحام.');
    expect(one('﴿مَاءً﴾ يقال: سيالا.')).toBe('سيالا.');
  });

  it('leaves out alternatives, pointers elsewhere and notes on the word', () => {
    expect(one('﴿مَاءً﴾ يقال: كذا، ويقال: كذا.')).toBeNull();
    expect(one('﴿مَاءً﴾ قد تقدم تفسيره.')).toBeNull();
    expect(one('﴿مَاءً﴾ واحدها كذا.')).toBeNull();
    expect(one('﴿مَاءً﴾ أي سيالا. ويقال: كثيرا.')).toBeNull();
    expect(one('﴿مَاءً﴾ سيالا، ويقال: كثيرا.')).toBeNull();
    expect(one('﴿مَاءً﴾ سيالا. وقيل أيضا: كثيرا.')).toBeNull();
    expect(one('﴿مَاءً﴾ سيالا. ويقال: هو من ثج [إذا سال]: كثيرا.')).toBeNull();
  });

  it('keeps his meaning when what follows shows the word in use', () => {
    expect(one('﴿مَاءً﴾ أي عادلون، يقال: نكب عن الحق: أي عدل عنه.')).toBe('أي عادلون');
    expect(one('﴿مَاءً﴾ أي سيالا. ويقال: ثج الماء: إذا سال.')).toBe('أي سيالا.');
    expect(meaningOf({ text: '﴿مَاءً﴾ أي سيالا.', places: [[14, -1, -1]] })).toBeNull();
    expect(meaningOf({ text: '﴿مَاءً﴾ يقال: سيالا.\nوقيل: كذا', places: [[14, 3, 3]] })).toBeNull();
  });

  it("offers three of his other meanings from the same surah, never one that shares the right one's words", () => {
    const entry = (ayah: number, quote: string, meaning: string, surah = 78) => ({ surah, text: `﴿${quote}﴾ ${meaning}`, places: [[ayah, 0, 0]] as [number, number, number][], quote });
    const picks = meaningPicks([
      entry(14, 'ثجاجا', 'أي منصب.'), entry(13, 'وهاجا', 'أي وقادا.'), entry(34, 'دهاقا', 'أي مترعة.'),
      entry(16, 'ألفافا', 'أي ملتفة.'), entry(20, 'سرابا', 'أي منصب جدا.'), entry(5, 'فراتا', 'أي عذبا.', 77),
    ]);
    const first = picks.find(pick => pick.asked === 0)!;
    expect(first.others).toHaveLength(3);
    expect(first.others).not.toContain(4);
  });

  it("never offers a meaning from the question's own ayah, and neither asks nor offers one that only names what a word points to", () => {
    const entry = (ayah: number, quote: string, meaning: string) => ({ surah: 2, text: `﴿${quote}﴾ ${meaning}`, places: [[ayah, 0, 0]] as [number, number, number][], quote });
    const picks = meaningPicks([
      entry(25, 'رزقا', 'أي طعاما.'), entry(25, 'متشابها', 'أي ثمره.'), entry(26, 'بعوضة', 'أي صغيرة.'),
      entry(27, 'ينقضون', 'أي يفسدون.'), entry(28, 'أمواتا', 'أي نطفا.'), entry(29, 'استوى', 'أي عمد.'),
      entry(23, 'بسورة', 'هي القرآن.'), entry(24, 'وقودها', 'هي النار.'), entry(30, 'خليفة', 'هو آدم.'), entry(31, 'الأسماء', 'هي أسماء الأشياء.'), entry(22, 'فراشا', 'هي الأرض.'),
    ]);
    const first = picks.find(pick => pick.asked === 0)!;
    expect(first.others).not.toContain(1);
    expect(picks.some(pick => pick.asked >= 6 || pick.others.some(at => at >= 6))).toBe(false);
  });

  it('offers first the wrong choices a reader set beside the right one, of its form («غير مقطوع» with «غير نقصان»)', () => {
    const entry = (surah: number, ayah: number, quote: string, meaning: string, roots: string[]) => ({ surah, text: `﴿${quote}﴾ ${meaning}`, places: [[ayah, 0, 1]] as [number, number, number][], quote, roots });
    const entries = [
      entry(11, 108, 'غير مجذوذ', 'أي غير مقطوع.', ['gyr', 'j**']), entry(11, 109, 'مرية', 'أي ارتياب.', ['mry']), entry(11, 110, 'زلفا', 'أي ساعات.', ['zlf']),
      entry(11, 111, 'حنيذ', 'أي مشوي.', ['Hn*']), entry(4, 24, 'غير مسافحين', 'أي غير زناة.', ['gyr', 'sfH']),
    ];
    expect(meaningPicks(entries)[0].others).toEqual([1, 2, 3]);
    expect(meaningPicks(entries, [], new Map([[0, [4]]]))[0].others).toEqual([4, 1, 2]);
    expect(() => meaningPicks(entries, [['مقطوع', 'زناة']], new Map([[0, [4]]]))).toThrow('غير مجذوذ');
  });

  it('gives a meaning that opens with a particle wrong choices that open with it, from any surah («لا مسنة» with «لا تملوا»)', () => {
    const entry = (surah: number, ayah: number, quote: string, meaning: string) => ({ surah, text: `﴿${quote}﴾ ${meaning}`, places: [[ayah, 0, 0]] as [number, number, number][], quote });
    const picks = meaningPicks([
      entry(2, 68, 'فارض', 'أي لا مسنة.'), entry(2, 69, 'فاقع', 'أي ناصع صاف.'), entry(2, 71, 'شية', 'أي لون آخر.'), entry(2, 72, 'ادارأتم', 'أي اختلفتم.'),
      entry(47, 35, 'تهنوا', 'أي لا تضعفوا.'), entry(57, 23, 'تأسوا', 'أي لا تحزنوا.'), entry(50, 1, 'مريج', 'أي مختلط.'),
    ]);
    expect(picks[0].others).toEqual([4, 5, 1]);
  });

  it('gives a meaning with «بـ» before it, for a word with «بـ», wrong choices of the same kind, and leaves out a «ب» that belongs to the word («بالعدل» with «بقوة», not «باعوها»)', () => {
    const entry = (surah: number, ayah: number, quote: string, meaning: string) => ({ surah, text: `﴿${quote}﴾ ${meaning}`, places: [[ayah, 0, 0]] as [number, number, number][], quote });
    const picks = meaningPicks([
      entry(5, 42, 'بالقسط', 'أي بالعدل.'), entry(5, 43, 'بما شروا', 'أي باعوها.'), entry(5, 44, 'خاسئين', 'أي مبعدين.'), entry(5, 45, 'قست', 'أي صلبت.'),
      entry(51, 47, 'بأيد', 'أي بقوة.'), entry(50, 45, 'بجبار', 'أي بمسلط.'), entry(37, 107, 'بذبح', 'أي بكبش.'),
    ]);
    expect([...picks[0].others].sort()).toEqual([4, 5, 6]);
  });

  it('keeps a pair in apart out of each other\'s choices when it is written with a hamza («القرآن» and «الكذب»)', () => {
    const entry = (surah: number, quote: string, meaning: string) => ({ surah, text: `﴿${quote}﴾ ${meaning}`, places: [[surah, 0, 0]] as [number, number, number][], quote });
    const entries = [entry(24, 'بالإفك', 'أي بالكذب.'), entry(25, 'به', 'أي بالقرآن.'), entry(23, 'بذكرهم', 'أي بشرفهم.'), entry(22, 'بسبب', 'أي بحبل.'), entry(27, 'بسلطان', 'أي بعذر.')];
    expect(meaningPicks(entries)[0].others).toContain(1);
    expect(meaningPicks(entries, [['القرآن', 'الكذب']])[0].others).toEqual([2, 3, 4]);
  });

  it('never offers a meaning of a word from the same root', () => {
    const entry = (ayah: number, quote: string, meaning: string, roots: string[]) => ({ surah: 72, text: `﴿${quote}﴾ ${meaning}`, places: [[ayah, 0, 0]] as [number, number, number][], quote, roots });
    const picks = meaningPicks([
      entry(6, 'رهقا', 'أي ضلالا.', ['رهق']), entry(7, 'ولا رهقا', 'أي ظلما.', ['رهق']), entry(4, 'سفيهنا', 'أي جاهلنا.', ['سفه']),
      entry(12, 'ظننا', 'أي استيقنا.', ['ظنن']), entry(14, 'القاسطون', 'أي الجائرون.', ['قسط']), entry(2, 'الرشد', 'أي الصواب.', ['رشد']),
    ]);
    expect(picks.find(pick => pick.asked === 0)!.others).not.toContain(1);
  });
});

describe('signs', () => {
  it('spells out every honorific sign but ﷺ', () => {
    expect(spellSigns('قال الله﷿ والنبي ﷺ')).toBe('قال الله عز وجل والنبي ﷺ');
    expect(spellSigns('موسى﵇')).toBe('موسى عليه السلام');
  });
});

describe("al-Raghib's articles", () => {
  it('starts at the first book division, keeps headings of their own line, and joins an ayah reference to its quote', () => {
    const entries = readMufradat([
      page(1, 'مقدمة المحقق\nكلام'),
      page(2, '<span data-type="title" id=toc-1>كتاب الثاء</span>\n<span data-type="title" id=toc-2>ثجَ</span>\nيقال: ثَجَّ الماء «٥» . قال تعالى: ماءً ثَجَّاجًا\n[النبأ/ ١٤]', 172),
    ]);
    expect(entries).toEqual([['ثجَ', 172, 172, 2, 'يقال: ثَجَّ الماء. قال تعالى: ماءً ثَجَّاجًا [النبأ/ ١٤]']]);
  });

  it("finds a corpus root's heading, its doubled letter once and a weak letter as alif, never across و and ي", () => {
    const headings = new Map(['ثج', 'دعا', 'كان', 'نسي', 'يد'].map((heading, at) => [letters(heading), [at]]));
    expect(headingsFor('ثجج', headings)).toEqual([0]);
    expect(headingsFor('دعو', headings)).toEqual([1]);
    expect(headingsFor('كون', headings)).toEqual([2]);
    expect(headingsFor('نسو', headings)).toEqual([]);
    expect(headingsFor('يدي', headings)).toEqual([4]);
  });
});
