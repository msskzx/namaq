import { describe, expect, it } from 'vitest';
import terms from '../data/quran/balaghaTerms';
import itqan from '../data/quran/itqanBalagha';
import { ITQAN_BOOK, itqanAt } from './itqanBalagha';
import { bookText, closingOf, passage } from '../bookText';
import { exampleLead, exampleRest, exampleWords, examplesOf, termOfParagraph, plainName, searchTerms, termExamples, termNamed, termOf, termPage, termSource, termsByChapter } from './balaghaTerms';

describe('balagha terms', () => {
  it('holds a term for every heading the balagha cards use, each with words quoted from a book', () => {
    const used = new Set(itqan.entries.map(([kind, heading]) => termOf(kind, heading)).filter(Boolean));
    expect(new Set(terms.terms.map(term => term.name))).toEqual(used);
    for (const term of terms.terms) expect(term.quotes.length).toBeGreaterThan(0);
  });

  it('names a headless paragraph by its chapter, mends his print slips and leaves out a heading that names no device', () => {
    expect(termOf(53, '')).toBe('التَّشْبِيهُ وَالِاسْتِعَارَةُ');
    expect(termOf(56, 'الإطناب الزيادة')).toBe('الإطناب بالزيادة');
    expect(termOf(52, 'الْأَعْلَامُ')).toBeNull();
    expect(termOf(58, '')).toBeNull();
  });

  it("quotes al-Suyuti's definition of jinas, with its page", () => {
    const jinas = termNamed(terms, 'الجناس');
    expect(jinas?.defines).toBe(true);
    expect(jinas?.quotes[0].text.startsWith('هُوَ تَشَابُهُ اللَّفْظَيْنِ فِي اللَّفْظِ')).toBe(true);
    expect(jinas && termSource(jinas.quotes[0])).toMatchObject({ book: ITQAN_BOOK, author: 'السيوطي', at: '٣/٣١٠' });
    expect(jinas && termPage(jinas.quotes[0])).toBe('https://shamela.ws/book/11728/1074');
  });

  it("gives al-Qazwini's words first where al-Suyuti does not define the device", () => {
    const term = termNamed(terms, 'تأكيد المدح بما يشبه الذم');
    expect(term?.quotes[0].book).toBe('talkhis');
    expect(term && termSource(term.quotes[0])).toMatchObject({ book: 'تلخيص المفتاح', author: 'القزويني', at: 'في عروس الأفراح ٢/٢٦٩–٢٧١' });
    expect(term?.quotes.at(-1)?.book).toBe('itqan');
  });

  it('lists the ayat of al-Qiyama 29 and 30 under jinas, with the quoted words', () => {
    const examples = termExamples(itqan, 'الْجِنَاسُ');
    const naqis = examples.find(example => example.ayat.includes('75:29'));
    expect(naqis?.ayat).toEqual(['75:29', '75:30']);
    expect(naqis && exampleWords(itqan, naqis, '75:29').length).toBeGreaterThan(0);
  });

  it("keeps al-Suyuti's order of the ayat, not the mushaf's (owner 2026-12-18: al-Nur 35 before al-A'raf 40 under al-mubalagha)", () => {
    const vasf = termExamples(itqan, 'الْمُبَالَغَةُ').find(example => example.ayat.includes('24:35'));
    expect(vasf?.ayat).toEqual(['24:35', '7:40']);
  });

  it('gives his words before the first ayah he quotes, cut there, and nothing when he opens with the ayah', () => {
    const vasf = termExamples(itqan, 'الْمُبَالَغَةُ').find(example => example.ayat.includes('24:35'))!;
    const lead = exampleLead(vasf)!;
    expect(bookText(lead.text)).toBe('مُبَالَغَةٌ بِالْوَصْفِ: بِأَنْ يَخْرُجَ إِلَى حَدِّ الِاسْتِحَالَةِ، وَمِنْهُ:');
    expect(lead.cut).toBe(true);
    expect(exampleLead({ id: vasf.id, text: '﴿يَكَادُ زَيْتُهَا يُضِيءُ﴾ وَمِنْهُ' })).toBeUndefined();
  });

  it('leaves out no word of a paragraph: his own words sit in the lead or the rest, and every quote is drawn as an ayah or kept in the rest (owner: never drop a word)', () => {
    const shown = terms.terms.flatMap(term => examplesOf(itqan, term)).filter(example => !example.inDefinition);
    expect(shown.some(example => example.undrawn && exampleRest(example))).toBe(true);
    for (const example of shown) {
      const lead = exampleLead(example);
      const rest = exampleRest(example);
      const start = lead ? bookText(lead.text).length : 0;
      const end = rest ? example.text.length - bookText(rest.text).length : example.text.length;
      expect(example.text.slice(start, end).trim().replace(/﴿[^﴾]*﴾/g, '')).not.toMatch(/\p{L}/u);
      if (!rest) expect(example.undrawn).toBe(false);
    }
  });

  it('cuts the rest only where it closes the paragraph', () => {
    const whole = passage('itqan', 1, 'وَمِنْهُ: ﴿يَكَادُ﴾ أَيْ يَقْرُبُ');
    expect(bookText(closingOf(whole, '﴿يَكَادُ﴾ أَيْ يَقْرُبُ').text)).toBe('﴿يَكَادُ﴾ أَيْ يَقْرُبُ');
    expect(() => closingOf(whole, '﴿يَكَادُ﴾')).toThrow();
    expect(exampleRest({ id: 1, text: 'وَمِنْهُ: ﴿يَكَادُ زَيْتُهَا يُضِيءُ﴾ .', undrawn: false })).toBeUndefined();
    expect(exampleRest({ id: 1, text: 'وَمِنْهُ: ﴿يَكَادُ زَيْتُهَا يُضِيءُ﴾ .', undrawn: true })?.cut).toBe(true);
  });

  it('marks an example whose paragraph is already quoted as the definition', () => {
    const jinas = termNamed(terms, 'الجناس')!;
    expect(examplesOf(itqan, jinas).map(example => example.inDefinition)).toEqual(termExamples(itqan, jinas.name).map((_, i) => i === 0));
  });

  it("names the term of each paragraph in the reader's sheet", () => {
    expect(itqanAt(itqan, '75:29').map(paragraph => termOfParagraph(itqan, paragraph))).toContain('الْجِنَاسُ');
  });

  it('groups by chapter in the book order and finds a term by its plain name', () => {
    expect(termsByChapter(terms).map(([kind]) => kind)).toEqual([52, 53, 54, 55, 56, 57, 58]);
    expect(plainName('الْجِنَاسُ')).toBe('الجناس');
    expect(searchTerms(terms, 'الجمع').map(term => plainName(term.name))).toContain('الجمع والتفريق');
  });
});
