export const CHAPTER_BATTLE: Record<string, string> = {
  'غزوة بدر': 'badr', 'غزوة أحد': 'uhud', 'غزوة الخندق': 'khandaq', 'بنو قريظة': 'banu-qurayzah', 'الحديبية': 'hudaybiyyah',
  'غزوة خيبر': 'khaybar', 'غزوة مؤتة': 'mutah', 'فتح مكة': 'fath-makkah', 'غزوة حنين': 'hunayn', 'غزوة الطائف': 'taif', 'غزوة تبوك': 'tabuk',
};

export const battleChapter = (slug: string) => Object.keys(CHAPTER_BATTLE).find(name => CHAPTER_BATTLE[name] === slug);
