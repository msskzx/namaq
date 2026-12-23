export type Crop = readonly [left: number, top: number, side: number];

export const CHAPTER_CROP = {
  'أذى المشركين بمكة': [0.1, 0, 1],
  'من أسلم بمكة': [0.38, 0.22, 0.62],
  'الجن': [0.4, 0.02, 0.7],
  'انشقاق القمر': [0.226, 0, 1],
  'الهجرة إلى الحبشة': [0.18, 0.02, 0.9],
  'وفاة أبي طالب': [0.42, 0.35, 0.62],
  'الإسراء والمعراج': [0.22, 0, 0.9],
  'بيعة العقبة': [0.05, 0.18, 0.82],
  'زواجه ﷺ بعائشة': [0.33, 0.07, 0.92],
  'الهجرة إلى المدينة': [0.3, 0.1, 0.9],
  'مقدمه ﷺ المدينة': [0.7, 0.45, 0.5],
  'المؤاخاة': [0.3, 0.08, 0.8],
  'إسلام سلمان': [0.17, 0.05, 0.8],
  'غزوة بدر': [0.22, 0, 1],
  'بنو النضير': [0.07, 0.2, 0.75],
  'قتل كعب بن الأشرف': [0.24, 0.38, 0.62],
  'قتل أبي رافع': [0.32, 0.13, 0.8],
  'غزوة أحد': [0.14, 0, 0.8],
  'الرجيع وبئر معونة': [0.507, 0.33, 0.6],
  'غزوة الخندق': [0.42, 0.2, 0.8],
  'بنو قريظة': [0.6, 0.25, 0.7],
  'ذات الرقاع': [0.03, 0.1, 0.9],
  'حديث الإفك': [0.46, 0.4, 0.55],
  'الحديبية': [0.235, 0.06, 0.94],
  'عكل وعرينة': [0.555, 0.42, 0.58],
  'غزوة خيبر': [0.41, 0.2, 0.72],
  'عمرة القضاء': [0.4, 0.42, 0.56],
  'غزوة مؤتة': [0.4, 0.03, 0.62],
  'البعوث': [0.1, 0.1, 0.75],
  'غزوة حنين': [0.315, 0.1, 0.9],
} as const satisfies Record<string, Crop>;

export type PicturedChapter = keyof typeof CHAPTER_CROP;

export const isPictured = (chapter: string): chapter is PicturedChapter => Object.hasOwn(CHAPTER_CROP, chapter);

export const PICTURE_SHAPE = 25 / 14;

export function cropBox([left, top, side]: Crop, size: number) {
  const height = size / side;
  const width = height * PICTURE_SHAPE;
  return { width, height, left: -left * width, top: -top * height };
}
