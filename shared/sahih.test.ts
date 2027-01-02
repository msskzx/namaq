import { describe, expect, it } from 'vitest';
import { sahihVolume } from '../src/lib/knowledge/domains/hadith';
import { findHadith, placeOf, plainText, searchSahih } from './sahih';
import { bareHadith } from './hadith';
import { virtueChapters } from './prophetVirtues';
import { sahihKitabQuestions } from './quiz/sahih';
import { seededRandom } from './quiz/feedQuiz';

const { index, data: text } = sahihVolume('bukhari');
const { index: muslimIndex, data: muslimText } = sahihVolume('muslim');

describe('the Sahihayn', () => {
  it("places every hadith in its own bab, even where a bab's number range runs over the babs after it (Muslim 1025)", () => {
    for (const [book, printed] of [[index, text], [muslimIndex, muslimText]] as const) {
      for (const file of printed.kitabs) for (const hadith of file.hadith) {
        const place = placeOf(book, hadith.n);
        if (place?.bab) expect(place.kitab.babs.indexOf(place.bab), `${book.slug} ${hadith.n}`).toBe(hadith.bab);
      }
    }
  });

  it("opens hadiths from every chapter on the Prophet's virtues page", () => {
    const { kitab, groups } = virtueChapters(muslimIndex);
    const printed = muslimText.kitabs.find(file => file.n === kitab.n)!;
    for (const { bab, told } of groups.flatMap(group => group.chapters)) {
      const opened = told ? findHadith(muslimText, told) : printed.hadith.some(hadith => hadith.bab === bab);
      expect(opened, kitab.babs[bab].title).toBeTruthy();
    }
  });

  it('opens a number Abd al-Baqi gives a record printed under another to that record', () => {
    const record = text.kitabs.flatMap(file => file.hadith).find(hadith => hadith.also?.length)!;
    expect(findHadith(text, record.also![0])?.hadith).toBe(record);
  });

  it('places al-Bukhari\'s first hadith in «بدء الوحي»', () => {
    expect(placeOf(index, 1)?.kitab.title).toBe('بدء الوحي');
  });

  it('finds a hadith by its words typed without marks or hamzas', () => {
    const { hadith } = searchSahih([{ index, text }], 'انما الاعمال بالنيات');
    expect(hadith.map(hit => hit.n)).toContain(1);
  });

  it('finds a bab heading typed without marks, and only babs whose kitab and heading hold every word', () => {
    const { babs } = searchSahih([{ index }], 'فضل الوضوء');
    expect(babs.length).toBeGreaterThan(0);
    for (const hit of babs) {
      const kitab = index.kitabs.find(each => each.n === hit.kitab)!;
      const words = `${kitab.title} ${kitab.babs[hit.bab!].title}`.replace(/[ً-ْ]/g, '');
      expect(words).toMatch(/فضل/);
      expect(words).toMatch(/الوضوء/);
    }
  });
});

describe('where a kitab begins', () => {
  const basmala = /(?:﷽|[.»"] -? ?بسم الله الرحمن الرحيم\.?)$/;
  const books = [{ index, text }, { index: muslimIndex, text: muslimText }];

  it('stamps each book\'s index with the text it was built with, so the app knows a downloaded copy is out of date', () => {
    for (const book of books) {
      expect(book.index.text).toMatch(/^[0-9a-f]{16}$/);
      expect(book.text.stamp).toBe(book.index.text);
    }
  });

  it('ends no hadith with the basmala the print sets over the next kitab or bab', () => {
    for (const book of books) for (const route of book.text.kitabs.flatMap(file => file.hadith).flatMap(hadith => hadith.routes)) expect(bareHadith(route.text).trim()).not.toMatch(basmala);
  });

  it('ends Heraclius\'s hadith (al-Bukhari 7) where the print does, and opens «كتاب الإيمان» with its basmala (Sultaniyya 1/9-10)', () => {
    expect(findHadith(text, 7)!.hadith.routes[0].text).not.toContain('﷽');
    expect(plainText(findHadith(text, 7)!.hadith.routes[0].text).endsWith(plainText('رَوَاهُ صَالِحُ بْنُ كَيْسَانَ، وَيُونُسُ، وَمَعْمَرٌ، عَنِ الزُّهْرِيِّ.'))).toBe(true);
    const faith = index.kitabs.find(kitab => kitab.from === 8)!;
    expect(plainText(faith.title)).toBe(plainText('كتاب الإيمان'));
    expect(faith.opening).toBe('﷽');
  });

  it('keeps al-Bukhari\'s words that open a kitab before its first bab («كتاب الإكراه», Sultaniyya 9/19)', () => {
    const kitab = index.kitabs.find(each => plainText(each.title) === plainText('كتاب الإكراه'))!;
    expect(plainText(text.kitabs.find(file => file.n === kitab.n)!.said[0]).startsWith(plainText('قول الله تعالى ﴿إلا من أكره'))).toBe(true);
  });

  it('starts a Muslim kitab at the heading Abd al-Baqi prints with its number («٥ - كتاب المساجد» before 520, 1/370)', () => {
    const muslim = muslimIndex;
    expect(plainText(placeOf(muslim, 519)!.kitab.title)).toBe(plainText('كتاب الصلاة'));
    expect(plainText(placeOf(muslim, 520)!.kitab.title)).toBe(plainText('كتاب المساجد ومواضع الصلاة'));
  });

  it('opens Muslim\'s Muqaddima with the basmala printed over «الحمد لله رب العالمين» (1/3)', () => {
    expect(plainText(muslimIndex.kitabs[0].opening!)).toBe(plainText('بسم الله الرحمن الرحيم'));
  });

  it('gives a hadith no page that holds only the next kitab\'s basmala (Muslim 222 ends on 1/202; 1/203 opens «كتاب الطهارة»)', () => {
    expect(findHadith(muslimText, 222)!.hadith.routes.at(-1)!.pages).toEqual([202]);
  });
});

describe('«في أيّ كتاب؟»', () => {
  const bare = (text: string) => text.replace(/[ً-ْٰ]/g, '').replace(/[أإآ]/g, 'ا').replace(/[.،]+$/, '').trim();
  const books = { bukhari: index, muslim: muslimIndex };
  const questions = sahihKitabQuestions(seededRandom(3));

  it('the right kitab holds the bab, and no wrong one holds a bab of the same heading, in both books', () => {
    expect(questions.some(each => each.key.includes(':muslim:'))).toBe(true);
    for (const question of questions) {
      const [, slug, kitabN, babAt] = question.key.split(':');
      const book = books[slug as keyof typeof books];
      const kitab = book.kitabs.find(each => each.n === Number(kitabN))!;
      const heading = kitab.babs[Number(babAt)].title;
      expect(question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic).toBe(kitab.title.replace(/[ً-ْٰ]/g, '').replace(/[.،]+$/, '').trim());
      const label = (title: string) => title.replace(/[ً-ْٰ]/g, '').replace(/[.،]+$/, '').trim();
      const wrong = question.choices.filter(choice => choice.value !== question.correctAnswer).map(choice => book.kitabs.find(each => label(each.title) === choice.labelArabic)!);
      for (const other of wrong) expect(other.babs.some(bab => bare(bab.title) === bare(heading)), `${heading} in ${other.title}`).toBe(false);
    }
  });

  it('never offers a kitab with a nearly equal heading: «إثم من قتل معاهدا بغير جرم» is in «كتاب الجزية», and «كتاب الديات» has «إثم من قتل ذميا بغير جرم»; «بيع الجمار وأكله» and «أكل الجمار» share their stems', () => {
    const twins = [['اثم من قتل معاهدا', 'كتاب الديات'], ['باب بيع الجمار واكله', 'كتاب الاطعمة'], ['باب النهي عن الخذف', 'كتاب الذبائح والصيد'], ['افشاء السلام من الاسلام', 'كتاب الاستئذان'], ['باب ما يقول الرجل اذا اتى اهله', 'كتاب الدعوات'], ['باب النهي عن ضرب الوجه', 'كتاب اللباس والزينة']];
    for (const [heading, kitab] of twins) {
      const asked = questions.find(question => bare(question.promptArabic).includes(heading));
      expect(asked, heading).toBeDefined();
      expect([...index.kitabs, ...muslimIndex.kitabs].map(each => bare(each.title))).toContain(kitab);
      expect(asked!.choices.map(choice => bare(choice.labelArabic)), heading).not.toContain(kitab);
    }
  });

  it('never asks a heading of «كتاب تفسير القرآن», whose headings are ayat and give the kitab away', () => {
    expect(questions.filter(question => bare(question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic) === 'كتاب تفسير القران')).toEqual([]);
  });

  it('offers only kitabs, spelled right, and never asks an isnad («باب حدثني محمد بن بشار») or a kitab\'s own title', () => {
    for (const question of questions) {
      expect(bare(question.promptArabic)).not.toMatch(/^باب.*حدثن[يا]|^كتاب/);
      for (const { labelArabic } of question.choices) expect(['باب جزاء الصيد ونحوه', 'المقدمة', 'كتاب الحولات']).not.toContain(labelArabic);
    }
  });

  it('never shows a heading that holds a word of the right kitab\'s name («باب فضل الوضوء» under «كتاب الوضوء»)', () => {
    for (const question of questions) {
      const right = bare(question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic);
      const heading = bare(question.promptArabic.split('\n')[0]);
      const subject = right.split(' ').map(word => word.replace(/^(?:و?ال)/, '').replace(/ة$/, '')).filter(word => word.length >= 3 && !['كتاب', 'باب', 'ابواب', 'وغيرها', 'رضي', 'الله', 'تعالى', 'عنهم'].includes(word));
      for (const word of subject) expect(heading.includes(word), `${heading} / ${right}`).toBe(false);
    }
  });
});
