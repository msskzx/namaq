import type { QuizSource } from '../quiz/sources';
import { num } from '../quran/arabicNumber';
import { CALIPH_TEXTS, type Caliph } from './caliphs';
import { SIYAR_PAGES, siyarBooks } from './umar';

const SAHIH = { bukhari: { book: 'صحيح البخاري', author: 'البخاري' }, muslim: { book: 'صحيح مسلم', author: 'مسلم' } } as const;
const SIYAR_VOLUME = 3;

export const caliphSources = (caliph: Caliph): QuizSource[] => {
  const texts = caliph.pages.map(page => CALIPH_TEXTS[page.text]);
  const numbers = (book: keyof typeof SAHIH) => texts.filter(text => text.book === book).map(text => num(text.n));
  const siyar = texts.filter(text => text.book === 'siyar').map(text => [SIYAR_VOLUME, text.n] as const);
  return [
    ...(['bukhari', 'muslim'] as const).filter(book => numbers(book).length).map(book => ({ ...SAHIH[book], at: numbers(book).join('، ') })),
    ...siyarBooks([...caliph.siyar, ...siyar]).map(book => ({ ...book, author: 'الذهبي' })),
  ];
};

export const umarSources = (): QuizSource[] => [
  ...siyarBooks([...SIYAR_PAGES.kunya, ...SIYAR_PAGES.khalifa, ...SIYAR_PAGES.nasab]).map(book => ({ ...book, author: 'الذهبي' })),
  { book: 'الطبقات الكبرى', author: 'ابن سعد', at: '٣/٢٤٥' },
  { book: 'صحيح البخاري', author: 'البخاري', at: '٣٦٦٢، ٣٦٨٥' },
  { book: 'سنن الترمذي', author: 'الترمذي', at: '٢٦٧٦، ٣٧٤٨' },
];
