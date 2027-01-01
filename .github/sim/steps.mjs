const MAP = '/atlas?person=abu-bakr-as-siddiq';
const run = (tag, which) => [
  [`${tag}-map`, ['fresh', which], ['until', ['has', 'ابدأ من آية'], 90000], ['press', 'تخط', 4000], ['go', MAP, 7000]],
  [`${tag}-year-2`, ['press', 'السنة ٢', 4000]],
  [`${tag}-year-2-out`, ['zoom', 0.5, 2500]],
  [`${tag}-year-2-far`, ['zoom', 0.2, 2500]],
  [`${tag}-year-3`, ['press', 'السنة ٣', 4000]],
  [`${tag}-again-2`, ['press', 'السنة ٢', 4000]],
  [`${tag}-again-far`, ['zoom', 0.1, 2500]],
];
export default { both: [run('before', 'main'), run('after', 'fix')] };
