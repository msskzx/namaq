export const AYAT = {
  waqiah: [56, 57, 74],
  qalam: [68, 17, 33],
  qaf: [50, 6, 11],
  hashr: [59, 21, 21],
  naba: [78, 6, 16],
  adiyat: [100, 1, 8],
  qamar: [54, 11, 15],
  shams: [91, 1, 10],
  abasa: [80, 17, 32],
  naziat: [79, 27, 33],
  duha: [93, 1, 11],
  inshiqaq: [84, 16, 19],
  ibrahim: [14, 24, 26],
  zill: [25, 45, 49],
  sahab: [24, 43, 43],
  habbah: [2, 261, 261],
  falak: [36, 33, 40],
  fulk: [11, 42, 44],
  falaq: [6, 95, 99],
  rabwah: [2, 265, 266],
  saba: [34, 15, 17],
  maeen: [67, 30, 30],
  mahd: [43, 10, 14],
  farsh: [51, 47, 49],
};

export const HADITH = {
  dimad: ['muslim', 868],
  hudaybiyah: ['bukhari', 4150],
  trench: ['bukhari', 4101],
  suraqah: ['bukhari', 3906],
  rain: ['bukhari', 1013],
  night: ['bukhari', 2530],
  hijr: ['bukhari', 4419],
  zawra: ['bukhari', 3572],
  qiblah: ['bukhari', 40],
  jidh: ['bukhari', 2095],
  citron: ['bukhari', 5020],
  ship: ['bukhari', 2493],
  ghayth: ['bukhari', 79],
  river: ['bukhari', 528],
  sabeel: ['bukhari', 6416],
  jiwar: ['bukhari', 3905],
  sargh: ['bukhari', 5729],
  haya: ['muslim', 2401],
  tasbih: ['bukhari', 3705],
  castle: ['bukhari', 4039],
  hudhayfah: ['muslim', 1788],
  ukhdud: ['muslim', 3005],
  qarad: ['muslim', 1807, { after: 55, from: 441 }],
  tabuk: ['bukhari', 1481],
};

export const SIYAR = {
  salman: { person: 'salman-al-farisi', volume: 4, printed: [506, 509], first: 157 },
  itq: { person: 'salman-al-farisi', volume: 4, printed: [506, 511], first: 157, skip: { after: 178, from: 894 } },
};

export const STOPS_EARLY = ['suraqah', 'salman', 'jiwar', 'qarad', 'itq'];

export const AS_PRINTED = {
  dimad: [
    ['ﷺ: "إِنَّ الْحَمْدَ', 'ﷺ «إِنَّ الْحَمْدَ'],
    ['أَمَّا بَعْدُ"', 'أَمَّا بَعْدُ»'],
    ['ﷺ: "وَعَلَى قَوْمِكَ". قَالَ', 'ﷺ «وَعَلَى قَوْمِكَ» قَالَ'],
  ],
};
