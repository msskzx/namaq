const open = ['open', ['start'], ['until', ['has', 'ابدأ من آية'], 90000], ['shot', 3000]];
const go = (hub, want) => [['go', hub, 5000], ['press', want, 2500]];
const to = (name, ...labels) => [name, ...labels.map(label => ['press', label, 3000])];
export default { top: [
  [open, ['battle-1', ...go('/tarajim', 'اقرأ عن غزوة')], to('battle-2', 'الغزوات والمعارك'), to('battle-3', 'الغزوات'), to('battle-4', 'تبوك'), to('battle-5', 'غزوة تبوك')],
  [['find-1', ...go('/hadith', 'ابحث عن حديث')], ['find-2', ['focus', '', 1500]], ['find-3', ['type', 'النيات', 4000]], ['adhkar-1', ['type', '', 2500], ['press', 'اقرأ أذكار الصباح أو المساء', 2500]], to('adhkar-2', 'الأذكار'), to('adhkar-3', 'أذكار الصباح'), to('adhkar-4', 'الإخلاص'), to('adhkar-5', 'عد مرة')],
  [['ayah-1', ...go('/quran', 'افهم آية')], to('ayah-2', 'الآيات'), to('ayah-3', 'سورة الفاتحة'), to('ayah-4', 'الفاتحة ٢'), to('ayah-5', 'تفسيرها'), ['recite-1', ...go('/quran', 'اختبر حفظك')], to('recite-2', 'المصحف'), to('recite-3', 'تسميع'), to('recite-4', 'ابدأ التسميع')],
  [['between-1', ...go('/tarajim', 'اعرف ما يجمع بين شخصين')], to('between-2', 'العلاقات'), ['person-1', ...go('/tarajim', 'اقرأ عن شخص')], to('person-2', 'كل التراجم'), ['word-1', ...go('/quran', 'اعرف معنى كلمة')], to('word-2', 'غريب القرآن'), ['short-1', ...go('/hadith', 'اقرأ حديثا قصيرا')], to('short-2', 'الأربعون النووية')],
] };
