const open = ['open', ['start'], ['until', ['has', 'ابدأ من آية'], 90000], ['shot', 3000]];
const go = (hub, want) => [['go', hub, 5000], ['press', want, 2500]];
const to = (name, ...labels) => [name, ...labels.map(label => ['press', label, 3000])];
export default { top: [
  [open, ['adhkar-1', ...go('/hadith', 'اقرأ أذكار الصباح أو المساء'), ['press', 'الأذكار، أذكار اليوم والليلة', 3500]], to('adhkar-2', 'أذكار الصباح'), to('adhkar-3', 'الإخلاص'), to('adhkar-4', 'عد مرة'), ['battle-1', ...go('/tarajim', 'اقرأ عن غزوة'), ['press', 'الغزوات والمعارك', 3000], ['press', 'الغزوات', 3000]], to('battle-2', 'تبوك'), to('battle-3', 'غزوة تبوك'), ['ayah-1', ...go('/quran', 'افهم آية'), ['press', 'الآيات', 3000], ['press', 'سورة الفاتحة', 3000], ['press', 'الفاتحة ٢', 3000]]],
] };
