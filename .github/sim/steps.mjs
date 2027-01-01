const MAP = '/atlas?person=abu-bakr-as-siddiq';
const go = ['go', MAP, 8000];
const all = [[
  ['welcome', ['start'], ['until', ['has', 'ابدأ من آية'], 90000], ['press', 'تخط', 4000], ['labels']],
  ['map', go, ['labels']],
  ['year-2', ['press', 'السنة ٢', 6000]],
  ['year-3', ['press', 'السنة ٣', 6000]],
  ['year-2-again', ['press', 'السنة ٢', 6000]],
]];
export default { before: all, after: all };
