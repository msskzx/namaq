const open = ['open', ['start'], ['until', ['has', 'ابدأ من آية'], 90000], ['shot', 3000]];
const go = (hub, want) => [['go', hub, 5000], ['press', want, 2500]];
const to = (name, ...labels) => [name, ...labels.map(label => ['press', label, 3000])];
export default { top: [
  [open, ['nasab-1', ['go', '/tarajim', 5000], ['press', 'المزيد', 1500], ['press', 'اعرف أين يلتقي نسب شخصين', 2500]], ['nasab-2', ['press', 'النسب، آباء', 3500]], to('nasab-3', 'أضف'), ['nasab-4', ['press', 'عمر بن الخطاب', 7000]],
    ['person', ...go('/tarajim', 'اقرأ عن شخص')], ['life-1', ...go('/tarajim', 'اقرأ أحداثًا اشترك فيها شخصان')], ['ayah', ...go('/quran', 'افهم آية')],
    ['sira-year', ...go('/tarajim', 'اقرأ قصة من السيرة'), ['press', 'قصص السيرة، قصص', 3000], ['press', 'السنة ٣', 3000]], to('sira-back', 'قبل الهجرة'), ['sira-story', ['press', 'من أسلم بمكة', 3000], ['openWords', 'إسلام أبي بكر', 4000]]],
] };
