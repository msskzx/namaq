import type { BookId } from './books';

export const BOOK_COVERS: Readonly<Record<BookId | 'tuhfa', readonly string[]>> = {
  sadi: ['تيسير', 'الكريم الرحمن'],
  'irab-words': ['الإعراب القصير', 'لكل كلمة'],
  ukbari: ['التبيان', 'في إعراب القرآن'],
  itqan: ['الإتقان', 'في علوم القرآن'],
  kashshaf: ['الكشاف', 'عن حقائق التنزيل'],
  gharib: ['تفسير', 'غريب القرآن'],
  mufradat: ['المفردات', 'في غريب القرآن'],
  iskafi: ['درة التنزيل', 'وغرة التأويل'],
  kirmani: ['أسرار التكرار', 'في القرآن'],
  zubayr: ['ملاك', 'التأويل'],
  bukhari: ['صحيح', 'البخاري'],
  muslim: ['صحيح', 'مسلم'],
  siyar: ['سير', 'أعلام النبلاء'],
  mukhtar: ['مختار', 'الصحاح'],
  maqayis: ['مقاييس', 'اللغة'],
  tuhfa: ['تحفة', 'الأطفال'],
};

export const COVER_LINES = [...new Set(Object.values(BOOK_COVERS).flat())];
