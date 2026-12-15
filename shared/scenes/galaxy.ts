export const GALAXY = {
  core: 0.12,
  pitch: (20 * Math.PI) / 180,
  armFrom: 0.16,
  armTo: 0.94,
  corotation: 0.55,
  discScale: 0.25,
  bulge: 0.11,
  tilt: (55 * Math.PI) / 180,
  turn: (-14 * Math.PI) / 180,
  turnSeconds: 60,
} as const;

export function speed(r: number): number {
  return 1 - Math.exp(-r / GALAXY.core);
}

export function omega(r: number): number {
  return r < 1e-6 ? 1 / GALAXY.core : speed(r) / r;
}

export const PATTERN = omega(GALAXY.corotation);

export const TIME_SCALE = (2 * Math.PI) / PATTERN / GALAXY.turnSeconds;

export function armAngle(r: number, arm: 0 | 1): number {
  return -Math.log(r / GALAXY.armFrom) / Math.tan(GALAXY.pitch) + arm * Math.PI;
}

export function wrap(angle: number): number {
  const turn = 2 * Math.PI;
  return angle - turn * Math.floor((angle + Math.PI) / turn);
}

export function armOffset(r: number, theta: number, t: number): number {
  const phase = wrap(theta - PATTERN * t - armAngle(r, 0));
  return phase - Math.PI * Math.round(phase / Math.PI);
}

export function starAngle(r: number, theta0: number, t: number): number {
  return theta0 + omega(r) * t;
}

export function discDensity(r: number): number {
  return Math.exp(-r / GALAXY.discScale);
}

export type GalaxyPaper = { id: string; title: string; authors: string; journal: string; url: string; drawn: { ar: string; en: string } };

export const GALAXY_PAPERS: GalaxyPaper[] = [
  { id: 'rubin-ford-thonnard-1980', authors: 'V. C. Rubin, W. K. Ford, N. Thonnard', journal: 'ApJ 238:471 (1980)',
    title: 'Rotational properties of 21 Sc galaxies with a large range of luminosities and radii', url: 'https://ui.adsabs.harvard.edu/abs/1980ApJ...238..471R',
    drawn: { ar: 'سرعة دوران النجوم: تزداد في القلب ثم تستوي', en: 'the rotation curve: rising in the core, flat outside' } },
  { id: 'lin-shu-1964', authors: 'C. C. Lin, F. H. Shu', journal: 'ApJ 140:646 (1964)',
    title: 'On the spiral structure of disk galaxies', url: 'https://ui.adsabs.harvard.edu/abs/1964ApJ...140..646L',
    drawn: { ar: 'الذراعان موجة كثافة تدور بسرعة واحدة، والنجوم تعبرها', en: 'the arms as a density wave turning at one speed, with stars passing through' } },
  { id: 'freeman-1970', authors: 'K. C. Freeman', journal: 'ApJ 160:811 (1970)',
    title: 'On the disks of spiral and S0 galaxies', url: 'https://ui.adsabs.harvard.edu/abs/1970ApJ...160..811F',
    drawn: { ar: 'كثافة القرص تقل أُسّيًّا من المركز', en: 'the disc thinning out exponentially from the centre' } },
  { id: 'davis-2012', authors: 'B. L. Davis et al.', journal: 'ApJS 199:33 (2012), arXiv:1202.4780',
    title: 'Measurement of galactic logarithmic spiral arm pitch angle using two-dimensional fast Fourier transform decomposition', url: 'https://arxiv.org/abs/1202.4780',
    drawn: { ar: 'الذراعان حلزون لوغاريتمي بزاوية ميل ٢٠°', en: 'the arms as a logarithmic spiral of 20° pitch' } },
];
