export const CHAPTER_BATTLE: Record<string, string> = {
  'غزوة بدر': 'badr', 'غزوة أحد': 'uhud', 'غزوة الخندق': 'khandaq', 'بنو قريظة': 'banu-qurayzah', 'الحديبية': 'hudaybiyyah',
  'غزوة خيبر': 'khaybar', 'غزوة مؤتة': 'mutah', 'فتح مكة': 'fath-makkah', 'غزوة حنين': 'hunayn', 'غزوة الطائف': 'taif', 'غزوة تبوك': 'tabuk',
};

const chapters = new Map(Object.entries(CHAPTER_BATTLE).map(([chapter, battle]) => [battle, chapter]));

export const battleChapter = (battle: string): string | undefined => chapters.get(battle);
