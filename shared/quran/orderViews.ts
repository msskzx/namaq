import { aimWords, type ReaderBookId } from '../bookReader';
import { passage, type BookId, type Passage } from '../bookText';
import type { InBook } from '../inApp';
import { num } from './arabicNumber';

// see docs/plans/quran-order-sources.md
type OrderBook = { title: string; by?: string; short: string; edition?: string; reader?: ReaderBookId; url: (page: number) => string };
type Place = { book: BookId; volume?: number; page?: number; at: number };
export type OrderSaying = Place & { name: string; via?: string; text: string; cut?: boolean };
export type OrderView = { id: 'set' | 'mostly' | 'choice'; title: string; means: string; sayings: readonly OrderSaying[] };

const shamela = (book: number) => (page: number) => `https://shamela.ws/book/${book}/${page}`;

export const ORDER_VIEW_BOOKS: Partial<Record<BookId, OrderBook>> = {
  itqan: { title: 'الإتقان في علوم القرآن', by: 'السيوطي', short: 'الإتقان', edition: 'تحقيق محمد أبو الفضل إبراهيم، الهيئة المصرية العامة للكتاب', reader: 'itqan', url: shamela(11728) },
  kirmani: { title: 'أسرار التكرار في القرآن', by: 'الكرماني', short: 'أسرار التكرار', edition: 'تحقيق عبد القادر أحمد عطا، دار الفضيلة', reader: 'kirmani', url: shamela(3580) },
  furu: { title: 'الفروع', by: 'ابن مفلح', short: 'الفروع', edition: 'تحقيق عبد الله بن عبد المحسن التركي، مؤسسة الرسالة، الطبعة الأولى ١٤٢٤هـ', url: shamela(12052) },
  mabahith: { title: 'مباحث في التفسير الموضوعي', by: 'مصطفى مسلم', short: 'مباحث في التفسير الموضوعي', edition: 'دار القلم، الطبعة الرابعة ١٤٢٦هـ', url: shamela(7314) },
  dirasat: { title: 'دراسات في علوم القرآن الكريم', by: 'فهد الرومي', short: 'دراسات في علوم القرآن', edition: 'الطبعة الثانية عشرة ١٤٢٤هـ', url: shamela(12011) },
  ifta: { title: 'دار الإفتاء المصرية', short: 'الفتوى ٥٥٥، ٢٠ فبراير ١٩٩٩', url: page => `https://www.dar-alifta.org/ar/Fatwa/Details/${page}/` },
  binbaz: { title: 'الموقع الرسمي للشيخ ابن باز', short: 'فتاوى الدروس، الفتوى ٣٠٦٦٠', url: page => `https://binbaz.org.sa/fatwas/${page}/%D9%87%D9%84-%D8%A7%D8%B3%D9%85%D8%A7%D8%A1-%D8%B3%D9%88%D8%B1-%D8%A7%D9%84%D9%82%D8%B1%D8%A7%D9%86-%D9%88%D8%AA%D8%B1%D8%AA%D9%8A%D8%A8%D9%87%D8%A7-%D8%AA%D9%88%D9%82%D9%8A%D9%81%D9%8A` },
};

const itqan = (page: number) => ({ book: 'itqan' as const, volume: 1, page, at: page - 7 });

export const AYAT_ORDER: OrderSaying = {
  name: 'أبو جعفر بن الزبير', ...itqan(211),
  text: 'تَرْتِيبُ الْآيَاتِ فِي سُوَرِهَا وَاقِعٌ بِتَوْقِيفِهِ ﷺ. وَأَمْرِهِ مِنْ غَيْرِ خِلَافٍ فِي هَذَا بَيْنَ الْمُسْلِمِينَ.',
};

export const ORDER_VIEWS: readonly OrderView[] = [
  { id: 'set', title: 'توقيفي', means: 'رتّبها النبي ﷺ بالوحي', sayings: [
    { name: 'أبو بكر بن الأنباري', ...itqan(217), text: 'فَاتِّسَاقُ السُّوَرِ كَاتِّسَاقِ الْآيَاتِ وَالْحُرُوفِ كله عَنِ النَّبِيِّ ﷺ' },
    { name: 'أبو جعفر النحاس', ...itqan(218), text: 'الْمُخْتَارُ أَنَّ تَأْلِيفَ السُّوَرِ عَلَى هَذَا التَّرْتِيبِ مِنْ رَسُولِ اللَّهِ ﷺ' },
    { name: 'الكرماني', book: 'kirmani', volume: 1, page: 68, at: 6, text: 'أول الْقُرْآن سُورَة الْفَاتِحَة ثمَّ الْبَقَرَة ثمَّ آل عمرَان على هَذَا التَّرْتِيب إِلَى سُورَة النَّاس وَهَكَذَا هُوَ عِنْد الله فِي اللَّوْح الْمَحْفُوظ' },
    { name: 'دار الإفتاء المصرية', via: 'نقلًا عن الجمهور', book: 'ifta', at: 11467, text: 'جمهور العلماء على أن ترتيب المصحف -أي ترتيب السور- وترتيب النزول أمرٌ توقيفيٌّ عن رسول الله صلى الله عليه وآله وسلم' },
    { name: 'مصطفى مسلم', book: 'mabahith', page: 78, at: 71, text: 'ذهب جمهور العلماء إلى أن ترتيب السور في المصحف توقيفي أيضًا' },
    { name: 'فهد الرومي', book: 'dirasat', page: 112, at: 155, text: 'الرأي الراجح أن ترتيب سور القرآن الكريم كترتيب آياته بالتوقيف عن الرسول -ﷺ-', cut: true },
  ] },
  { id: 'mostly', title: 'توقيفي إلا بعض السور', means: 'رتّب النبي ﷺ أكثرها بالوحي، والصحابة بقيتها', sayings: [
    { name: 'البيهقي', ...itqan(218), text: 'كَانَ الْقُرْآنُ عَلَى عَهْدِ النَّبِيِّ ﷺ مُرَتَّبًا سُوَرُهُ وَآيَاتُهُ عَلَى هَذَا التَّرْتِيبِ إِلَّا الْأَنْفَالَ وَبَرَاءَةَ' },
    { name: 'السيوطي', ...itqan(219), text: 'وَالَّذِي يَنْشَرِحُ لَهُ الصَّدْرُ مَا ذَهَبَ إِلَيْهِ الْبَيْهَقِيُّ وَهُوَ أَنَّ جَمِيعَ السُّوَرِ تَرْتِيبُهَا تَوْقِيفِيٌّ إِلَّا بَرَاءَةَ وَالْأَنْفَالَ' },
    { name: 'ابن عطية', via: 'نقل السيوطي معنى قوله', ...itqan(218), text: 'كَثِيرًا مِنَ السُّوَرِ كَانَ قَدْ عُلِمَ تَرْتِيبُهَا فِي حَيَاتِهِ ﷺ كَالسَّبْعِ الطُّوَالِ وَالْحَوَامِيمِ وَالْمُفَصَّلِ وَأَنَّ مَا سِوَى ذَلِكَ يُمْكِنُ أَنْ يَكُونَ قَدْ فَوَّضَ الْأَمْرَ فِيهِ إِلَى الْأُمَّةِ بَعْدَهُ' },
  ] },
  { id: 'choice', title: 'اجتهاد من الصحابة', means: 'رتّبها الصحابة', sayings: [
    { name: 'الزركشي عن مالك', ...itqan(217), text: 'قَالَ مَالِكٌ: إِنَّمَا أَلَّفُوا الْقُرْآنَ عَلَى مَا كَانُوا يَسْمَعُونَهُ مِنَ النَّبِيِّ ﷺ مَعَ قَوْلِهِ بِأَنَّ تَرْتِيبَ السُّوَرِ بِاجْتِهَادٍ مِنْهُمْ' },
    { name: 'ابن فارس', ...itqan(216), text: 'تَأْلِيفُ السُّوَرِ كَتَقْدِيمِ السَّبْعِ الطُّوَالِ وَتَعْقِيبِهَا بِالْمِئِينَ فَهَذَا هُوَ الَّذِي تَوَلَّتْهُ الصَّحَابَةُ' },
    { name: 'ابن تيمية', via: 'نقله تلميذه ابن مفلح', book: 'furu', volume: 2, page: 182, at: 642, text: 'وَتَرْتِيبُ السُّوَرِ بِالِاجْتِهَادِ، لَا بِالنَّصِّ فِي قَوْلِ جُمْهُورِ الْعُلَمَاءِ' },
    { name: 'ابن باز', book: 'binbaz', at: 30660, text: 'أما ترتيبها في المصحف: البدء بالحمد، ثم البقرة، ثم آل عمران، .. إلى آخره، هذا الترتيب من اجتهاد الصحابة' },
  ] },
];

export const sayingWords = ({ book, at, text }: OrderSaying): Passage => passage(book, at, text, true);

export const sayingPlace = ({ book, volume, page }: Place) => {
  const { short } = ORDER_VIEW_BOOKS[book]!;
  if (!page) return short;
  return volume && book !== 'kirmani' ? `${short}، ${num(volume)}/${num(page)}` : `${short}، ص ${num(page)}`;
};

export function sayingRead({ book, volume, page, text }: OrderSaying): InBook | undefined {
  const reader = ORDER_VIEW_BOOKS[book]!.reader;
  return reader && volume && page ? { book: reader, printed: `${volume}:${page}`, words: aimWords(text) } : undefined;
}

export const sayingSource = (saying: OrderSaying) => {
  const { title, by, edition, url } = ORDER_VIEW_BOOKS[saying.book]!;
  const read = sayingRead(saying);
  return { line: by ? `${title}، ${by}` : title, fit: [sayingPlace(saying)], ...(edition ? { editions: [edition] } : {}),
    quotes: [{ text: saying.text, words: sayingWords(saying), cite: sayingPlace(saying), url: url(saying.at), ...(read ? { read } : {}) }] };
};
