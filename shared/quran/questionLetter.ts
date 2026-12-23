const NOT_DOUBLED = '(?!ّ)';
const JOINED = `[وف]َ${NOT_DOUBLED}`;
const PRESENT = `[تين][َُ]${NOT_DOUBLED}`;
const AFTER_LAM = `ل(?:َ[منيسهكا]|ِر)${NOT_DOUBLED}`;
const HAMZA = '[ئؤء]';
const WORDS = [
  'هُمۡ', 'هَٰٓؤ', 'هَٰذَا', 'هَٰك', 'ذَٰلِك', 'فِي$', 'بِٱ', 'غَيۡرَ', 'عِندَه', 'ثُمَّ', 'كَانَ', 'حَقٌّ', 'سِحۡرٌ', 'شَرٌّ', 'بَشَر', 'قَرِيبٌ', 'قَرِيبٞ', 'رَاغِبٌ', 'كُفَّار', 'رَهۡطِ', 'صَلَو',
  'رَءَيۡت', 'كَفَرۡت', 'عَجَزۡت', 'جِئۡت', 'عَجِلۡت', 'رَضِيت', 'بَشَّرۡت', 'خَرَقۡت', 'قَتَلۡت', 'صَدَقۡت', 'كَذَّبۡت', 'دَعَوۡت', 'جَزِعۡ', 'بَعَثَ', 'حَسِبَ', 'جَعَلَ$', 'جَعَلۡ', 'شَهِدُ',
];
const OWN = ['فَاض', 'فَاق', 'فَل$', 'فَلَ$', 'فَلَتۡ', 'فَآء', 'فَضۡ', 'وَى', 'وَيۡ', 'تَى', 'تَتۡ', 'تَي', 'تَوَكَّ', 'تَواْ', 'تَوۡ', 'تَمَّ', 'تُوب', 'نَا', 'نَبۡ', 'يَّ', 'ئِمَّ'];

const ASKS = new RegExp(`^(?:أَ(?!${OWN.join('|')})(?=${[JOINED, PRESENT, AFTER_LAM, HAMZA, ...WORDS].join('|')})|ءَ(?=أ))`);
const SEATED = /^[ئؤء]/;

// see docs/adr/0041-one-search-finds-whole-words.md
export const withoutQuestion = (word: string) => {
  const printed = word.normalize('NFC');
  return ASKS.test(printed) ? printed.replace(ASKS, '').replace(SEATED, 'أ') : null;
};
