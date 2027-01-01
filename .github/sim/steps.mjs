const open = ['open', ['start'], ['until', ['has', 'ابدأ من آية'], 90000], ['shot', 3000]];
const go = (hub, want) => [['go', hub, 5000], ['press', want, 2500]];
const to = (name, ...labels) => [name, ...labels.map(label => ['press', label, 3000])];
export default { top: [
  [open, ['sira-1', ...go('/tarajim', 'اقرأ قصة من السيرة')], to('sira-2', 'قصص السيرة'), to('sira-3', 'من أسلم بمكة'), to('sira-4', 'إسلام أبي ذر'), ['adhkar-1', ...go('/hadith', 'اقرأ أذكار الصباح أو المساء')]],
] };
