// docs/adr/0023-files-are-the-authority-and-both-databases-are-derived.md
import type { Language } from '@/components/language/LanguageContext';

export interface ModelEntryDto {
  unit: string;
  assertionId: string;
  predicate: string;
  role?: string;
  parts: string[];
  text: string;
  parsed: number | null;
  classified: string | null;
  object: string | null;
  objectMention: string | null;
  origins: ({ author: string } | { mention: string })[];
  spanIds: string[];
  status: string;
  identification: string;
  reviewed: boolean;
}

export interface ModelSpanDto {
  unit: string;
  spanId: string;
  witness: string;
  volume: number;
  page: string;
}

type Pair = { ar: string; en: string };

export const predicateOrder = [
  'NAME:full',
  'KUNYA',
  'SEX',
  'LAQAB',
  'CHILD_OF',
  'MARRIED',
  'PATERNAL_COUSIN',
  'COMPANION_OF',
  'ABOUT_AYAH',
  'APPEARANCE',
  'VIRTUE',
  'ISLAM_AGE',
  'OFFICE',
  'DEATH_DATE:year',
  'DEATH_DATE:month',
  'DEATH_DATE:day',
  'DEATH_AGE',
  'PARTICIPATED_IN',
];

export const predicateLabels: Record<string, Pair> = {
  'NAME:full': { ar: 'الاسم الكامل', en: 'Full name' },
  'KUNYA': { ar: 'الكنية', en: 'Kunya' },
  SEX: { ar: 'الجنس', en: 'Sex' },
  LAQAB: { ar: 'الألقاب', en: 'Titles' },
  CHILD_OF: { ar: 'النسب', en: 'Parentage' },
  MARRIED: { ar: 'الزواج', en: 'Marriage' },
  PATERNAL_COUSIN: { ar: 'القرابة (ابن/ابنة عمة)', en: 'Kinship (child of a paternal aunt)' },
  COMPANION_OF: { ar: 'الصحبة', en: 'Companionship' },
  ABOUT_AYAH: { ar: 'الآيات', en: 'Verses about him' },
  APPEARANCE: { ar: 'الصفة', en: 'Appearance' },
  VIRTUE: { ar: 'من فضائله', en: 'Virtues' },
  'ISLAM_AGE': { ar: 'عمره عند إسلامه', en: 'Age at Islam' },
  'DEATH_DATE:year': { ar: 'سنة وفاته', en: 'Year of death' },
  'DEATH_DATE:month': { ar: 'شهر وفاته', en: 'Month of death' },
  'DEATH_DATE:day': { ar: 'يوم وفاته', en: 'Day of death' },
  'DEATH_AGE': { ar: 'عمره عند وفاته', en: 'Age at death' },
  OFFICE: { ar: 'المنصب', en: 'Office' },
  'BIRTH_DATE:year': { ar: 'سنة ولادته', en: 'Year of birth' },
  'BIRTH_DATE:month': { ar: 'شهر ولادته', en: 'Month of birth' },
  'BIRTH_DATE:day': { ar: 'يوم ولادته', en: 'Day of birth' },
  PARTICIPATED_IN: { ar: 'المشاهد', en: 'Battles and expeditions' },
};

const works: Record<string, Pair> = {
  'siyar-alam-al-nubala-risalah': { ar: 'سير أعلام النبلاء', en: "Siyar A'lam al-Nubala'" },
};

const authors: Record<string, Pair> = {
  'al-dhahabi': { ar: 'الذهبي', en: 'al-Dhahabi' },
};

export function predicateLabel(predicate: string, language: Language) {
  return predicateLabels[predicate]?.[language] ?? predicate;
}

export function entryGroup({ predicate, role }: ModelEntryDto) {
  return role ? `${predicate}:${role}` : predicate;
}

function datePart({ predicate, role }: ModelEntryDto) {
  return (predicate === 'BIRTH_DATE' || predicate === 'DEATH_DATE') && (role === 'month' || role === 'day');
}

export function isBookText(entry: ModelEntryDto) {
  return (entry.parsed === null || datePart(entry)) && entry.classified === null;
}

export function valueLines(entry: ModelEntryDto, language: Language) {
  const ar = language === 'ar';
  if (entry.classified && entry.predicate === 'SEX') {
    return [entry.classified === 'MALE' ? (ar ? 'ذكر' : 'Male') : ar ? 'أنثى' : 'Female'];
  }
  if (entry.parsed !== null && !datePart(entry)) {
    if ((entry.predicate === 'DEATH_DATE' || entry.predicate === 'BIRTH_DATE') && entry.role === 'year') return [ar ? `${entry.parsed} هـ` : `${entry.parsed} AH`];
    if (entry.predicate === 'ISLAM_AGE' || entry.predicate === 'DEATH_AGE')
      return [ar ? `${entry.parsed} سنة` : `${entry.parsed} years`];
    return [String(entry.parsed)];
  }
  if (entry.object !== null || entry.objectMention !== null) {
    return entry.objectMention ? [entry.objectMention] : entry.parts;
  }
  return entry.predicate === 'NAME' && entry.role === 'full' ? [entry.text] : entry.parts;
}

export function originLabel(origin: ModelEntryDto['origins'][number], language: Language) {
  if ('author' in origin) {
    const name = authors[origin.author]?.[language] ?? origin.author;
    return language === 'ar' ? `المصنف: ${name}` : `The author: ${name}`;
  }
  return language === 'ar' ? `ورد عن: ${origin.mention}` : `Reported from: ${origin.mention}`;
}

export function citationLabel(entry: ModelEntryDto, spans: ModelSpanDto[], language: Language) {
  const span = spans.find((s) => s.unit === entry.unit && s.spanId === entry.spanIds[0]);
  if (!span) return null;
  const work = works[span.witness]?.[language] ?? span.witness;
  return language === 'ar'
    ? `${work}، مج ${span.volume}، ص ${span.page}`
    : `${work}, vol. ${span.volume}, p. ${span.page}`;
}

export function statusLabel(entry: ModelEntryDto, language: Language) {
  if (entry.reviewed) return language === 'ar' ? 'مراجَع' : 'Reviewed';
  return language === 'ar' ? 'غير مراجَع' : 'Not reviewed';
}
