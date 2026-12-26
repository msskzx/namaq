import { PROPHET_VEIL } from '@/lib/palette';
import { sceneName, type ToldScene } from '@shared/quran/prophets/told';

type Picture = { file: number; focus: number; tone: string };
type Pictures = { cover?: string; plainAt?: string[]; plain: Picture; scenes: Record<string, Picture> };

// see docs/plans/prophet-stories.md
export const PROPHET_PICTURES: Record<string, Pictures> = {
  nuh: {
    cover: '11:42',
    plain: { file: require('../../../assets/prophets/nuh-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.nuh.plain },
    scenes: {
      '71:5': { file: require('../../../assets/prophets/nuh-71-5.webp'), focus: 0.72, tone: PROPHET_VEIL.nuh['71:5'] },
      '11:38': { file: require('../../../assets/prophets/nuh-11-38.webp'), focus: 0.77, tone: PROPHET_VEIL.nuh['11:38'] },
      '11:41': { file: require('../../../assets/prophets/nuh-11-41.webp'), focus: 0.74, tone: PROPHET_VEIL.nuh['11:41'] },
      '11:42': { file: require('../../../assets/prophets/nuh-11-42.webp'), focus: 0.63, tone: PROPHET_VEIL.nuh['11:42'] },
      '11:44': { file: require('../../../assets/prophets/nuh-11-44.webp'), focus: 0.6, tone: PROPHET_VEIL.nuh['11:44'] },
      '11:48': { file: require('../../../assets/prophets/nuh-11-48.webp'), focus: 0.75, tone: PROPHET_VEIL.nuh['11:48'] },
    },
  },
  hud: {
    cover: '69:6',
    plain: { file: require('../../../assets/prophets/hud-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.hud.plain },
    scenes: {
      '7:65': { file: require('../../../assets/prophets/hud-7-65.webp'), focus: 0.62, tone: PROPHET_VEIL.hud['7:65'] },
      '26:128': { file: require('../../../assets/prophets/hud-26-128.webp'), focus: 0.57, tone: PROPHET_VEIL.hud['26:128'] },
      '69:6': { file: require('../../../assets/prophets/hud-69-6.webp'), focus: 0.57, tone: PROPHET_VEIL.hud['69:6'] },
    },
  },
  lut: {
    cover: '11:81',
    plain: { file: require('../../../assets/prophets/lut-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.lut.plain },
    scenes: {
      '29:29': { file: require('../../../assets/prophets/lut-29-29.webp'), focus: 0.66, tone: PROPHET_VEIL.lut['29:29'] },
      '54:37': { file: require('../../../assets/prophets/lut-54-37.webp'), focus: 0.69, tone: PROPHET_VEIL.lut['54:37'] },
      '11:81': { file: require('../../../assets/prophets/lut-11-81.webp'), focus: 0.62, tone: PROPHET_VEIL.lut['11:81'] },
      '11:82': { file: require('../../../assets/prophets/lut-11-82.webp'), focus: 0.68, tone: PROPHET_VEIL.lut['11:82'] },
      '15:76': { file: require('../../../assets/prophets/lut-15-76.webp'), focus: 0.68, tone: PROPHET_VEIL.lut['15:76'] },
    },
  },
  shuayb: {
    cover: '7:85-18',
    plain: { file: require('../../../assets/prophets/shuayb-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.shuayb.plain },
    scenes: {
      '7:85': { file: require('../../../assets/prophets/shuayb-7-85.webp'), focus: 0.68, tone: PROPHET_VEIL.shuayb['7:85'] },
      '7:85-18': { file: require('../../../assets/prophets/shuayb-7-85-18.webp'), focus: 0.7, tone: PROPHET_VEIL.shuayb['7:85-18'] },
      '7:86': { file: require('../../../assets/prophets/shuayb-7-86.webp'), focus: 0.72, tone: PROPHET_VEIL.shuayb['7:86'] },
      '7:91': { file: require('../../../assets/prophets/shuayb-7-91.webp'), focus: 0.72, tone: PROPHET_VEIL.shuayb['7:91'] },
    },
  },
  ismail: {
    cover: '14:37',
    plain: { file: require('../../../assets/prophets/ismail-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.ismail.plain },
    scenes: {
      '14:37': { file: require('../../../assets/prophets/ismail-14-37.webp'), focus: 0.63, tone: PROPHET_VEIL.ismail['14:37'] },
    },
  },
  adam: {
    cover: '15:28',
    plainAt: ['2:31', '2:33', '2:35', '20:120', '7:22', '7:23'],
    plain: { file: require('../../../assets/prophets/adam-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.adam.plain },
    scenes: {
      '2:30': { file: require('../../../assets/prophets/adam-2-30.webp'), focus: 0.57, tone: PROPHET_VEIL.adam['2:30'] },
      '15:28': { file: require('../../../assets/prophets/adam-15-28.webp'), focus: 0.63, tone: PROPHET_VEIL.adam['15:28'] },
      '7:24': { file: require('../../../assets/prophets/adam-7-24.webp'), focus: 0.58, tone: PROPHET_VEIL.adam['7:24'] },
      '4:1': { file: require('../../../assets/prophets/adam-4-1.webp'), focus: 0.57, tone: PROPHET_VEIL.adam['4:1'] },
    },
  },
  idris: {
    cover: '19:57',
    plain: { file: require('../../../assets/prophets/idris-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.idris.plain },
    scenes: {
      '19:57': { file: require('../../../assets/prophets/idris-19-57.webp'), focus: 0.68, tone: PROPHET_VEIL.idris['19:57'] },
    },
  },
  ayyub: {
    cover: '38:42',
    plain: { file: require('../../../assets/prophets/ayyub-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.ayyub.plain },
    scenes: {
      '38:42': { file: require('../../../assets/prophets/ayyub-38-42.webp'), focus: 0.66, tone: PROPHET_VEIL.ayyub['38:42'] },
      '38:44': { file: require('../../../assets/prophets/ayyub-38-44.webp'), focus: 0.7, tone: PROPHET_VEIL.ayyub['38:44'] },
    },
  },
  yunus: {
    cover: '37:140',
    plain: { file: require('../../../assets/prophets/yunus-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.yunus.plain },
    scenes: {
      '37:139': { file: require('../../../assets/prophets/yunus-37-139.webp'), focus: 0.6, tone: PROPHET_VEIL.yunus['37:139'] },
      '10:98': { file: require('../../../assets/prophets/yunus-10-98.webp'), focus: 0.64, tone: PROPHET_VEIL.yunus['10:98'] },
      '37:140': { file: require('../../../assets/prophets/yunus-37-140.webp'), focus: 0.61, tone: PROPHET_VEIL.yunus['37:140'] },
      '37:142': { file: require('../../../assets/prophets/yunus-37-142.webp'), focus: 0.7, tone: PROPHET_VEIL.yunus['37:142'] },
      '21:87-10': { file: require('../../../assets/prophets/yunus-21-87-10.webp'), focus: 0.62, tone: PROPHET_VEIL.yunus['21:87-10'] },
      '37:145': { file: require('../../../assets/prophets/yunus-37-145.webp'), focus: 0.66, tone: PROPHET_VEIL.yunus['37:145'] },
      '37:146': { file: require('../../../assets/prophets/yunus-37-146.webp'), focus: 0.68, tone: PROPHET_VEIL.yunus['37:146'] },
    },
  },
  ilyas: {
    cover: '37:123',
    plain: { file: require('../../../assets/prophets/ilyas-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.ilyas.plain },
    scenes: {
      '37:123': { file: require('../../../assets/prophets/ilyas-37-123.webp'), focus: 0.62, tone: PROPHET_VEIL.ilyas['37:123'] },
    },
  },
  'dhul-kifl': {
    plain: { file: require('../../../assets/prophets/dhul-kifl-plain.webp'), focus: 0.66, tone: PROPHET_VEIL['dhul-kifl'].plain },
    scenes: {},
  },
  alyasa: {
    plain: { file: require('../../../assets/prophets/alyasa-plain.webp'), focus: 0.72, tone: PROPHET_VEIL.alyasa.plain },
    scenes: {},
  },
  salih: {
    cover: '7:74',
    plain: { file: require('../../../assets/prophets/salih-plain.webp'), focus: 0.72, tone: PROPHET_VEIL.salih.plain },
    scenes: {
      '7:73': { file: require('../../../assets/prophets/salih-7-73.webp'), focus: 0.67, tone: PROPHET_VEIL.salih['7:73'] },
      '7:74': { file: require('../../../assets/prophets/salih-7-74.webp'), focus: 0.71, tone: PROPHET_VEIL.salih['7:74'] },
      '26:146': { file: require('../../../assets/prophets/salih-26-146.webp'), focus: 0.7, tone: PROPHET_VEIL.salih['26:146'] },
      '26:155': { file: require('../../../assets/prophets/salih-26-155.webp'), focus: 0.745, tone: PROPHET_VEIL.salih['26:155'] },
      '7:79': { file: require('../../../assets/prophets/salih-7-79.webp'), focus: 0.67, tone: PROPHET_VEIL.salih['7:79'] },
    },
  },
  zakariyya: {
    cover: '3:37-7',
    plain: { file: require('../../../assets/prophets/zakariyya-plain.webp'), focus: 0.8, tone: PROPHET_VEIL.zakariyya.plain },
    scenes: {
      '3:37-7': { file: require('../../../assets/prophets/zakariyya-3-37-7.webp'), focus: 0.7, tone: PROPHET_VEIL.zakariyya['3:37-7'] },
      '19:11': { file: require('../../../assets/prophets/zakariyya-19-11.webp'), focus: 0.7, tone: PROPHET_VEIL.zakariyya['19:11'] },
      '19:12': { file: require('../../../assets/prophets/zakariyya-19-12.webp'), focus: 0.73, tone: PROPHET_VEIL.zakariyya['19:12'] },
    },
  },
  ibrahim: {
    cover: '6:76',
    plainAt: ['19:42', '19:47', '11:69', '11:71'],
    plain: { file: require('../../../assets/prophets/ibrahim-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.ibrahim.plain },
    scenes: {
      '6:76': { file: require('../../../assets/prophets/ibrahim-6-76.webp'), focus: 0.55, tone: PROPHET_VEIL.ibrahim['6:76'] },
      '6:77': { file: require('../../../assets/prophets/ibrahim-6-77.webp'), focus: 0.55, tone: PROPHET_VEIL.ibrahim['6:77'] },
      '6:78': { file: require('../../../assets/prophets/ibrahim-6-78.webp'), focus: 0.55, tone: PROPHET_VEIL.ibrahim['6:78'] },
      '21:57': { file: require('../../../assets/prophets/ibrahim-21-57.webp'), focus: 0.68, tone: PROPHET_VEIL.ibrahim['21:57'] },
      '21:69': { file: require('../../../assets/prophets/ibrahim-21-69.webp'), focus: 0.63, tone: PROPHET_VEIL.ibrahim['21:69'] },
      '2:258-23': { file: require('../../../assets/prophets/ibrahim-2-258-23.webp'), focus: 0.6, tone: PROPHET_VEIL.ibrahim['2:258-23'] },
      '29:26': { file: require('../../../assets/prophets/ibrahim-29-26.webp'), focus: 0.58, tone: PROPHET_VEIL.ibrahim['29:26'] },
      '14:37': { file: require('../../../assets/prophets/ibrahim-14-37.webp'), focus: 0.6, tone: PROPHET_VEIL.ibrahim['14:37'] },
      '2:260-16': { file: require('../../../assets/prophets/ibrahim-2-260-16.webp'), focus: 0.58, tone: PROPHET_VEIL.ibrahim['2:260-16'] },
    },
  },
  ishaq: {
    cover: '21:71',
    plain: { file: require('../../../assets/prophets/ishaq-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.ishaq.plain },
    scenes: {
      '21:71': { file: require('../../../assets/prophets/ishaq-21-71.webp'), focus: 0.62, tone: PROPHET_VEIL.ishaq['21:71'] },
    },
  },
  yusuf: {
    cover: '12:4',
    plain: { file: require('../../../assets/prophets/yusuf-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.yusuf.plain },
    scenes: {
      '12:4': { file: require('../../../assets/prophets/yusuf-12-4.webp'), focus: 0.62, tone: PROPHET_VEIL.yusuf['12:4'] },
      '12:15': { file: require('../../../assets/prophets/yusuf-12-15.webp'), focus: 0.66, tone: PROPHET_VEIL.yusuf['12:15'] },
      '12:18': { file: require('../../../assets/prophets/yusuf-12-18.webp'), focus: 0.72, tone: PROPHET_VEIL.yusuf['12:18'] },
      '12:19': { file: require('../../../assets/prophets/yusuf-12-19.webp'), focus: 0.62, tone: PROPHET_VEIL.yusuf['12:19'] },
      '12:21': { file: require('../../../assets/prophets/yusuf-12-21.webp'), focus: 0.62, tone: PROPHET_VEIL.yusuf['12:21'] },
      '12:23': { file: require('../../../assets/prophets/yusuf-12-23.webp'), focus: 0.62, tone: PROPHET_VEIL.yusuf['12:23'] },
      '12:33': { file: require('../../../assets/prophets/yusuf-12-33.webp'), focus: 0.67, tone: PROPHET_VEIL.yusuf['12:33'] },
      '12:39': { file: require('../../../assets/prophets/yusuf-12-39.webp'), focus: 0.7, tone: PROPHET_VEIL.yusuf['12:39'] },
      '12:47': { file: require('../../../assets/prophets/yusuf-12-47.webp'), focus: 0.63, tone: PROPHET_VEIL.yusuf['12:47'] },
      '12:50': { file: require('../../../assets/prophets/yusuf-12-50.webp'), focus: 0.66, tone: PROPHET_VEIL.yusuf['12:50'] },
      '12:54': { file: require('../../../assets/prophets/yusuf-12-54.webp'), focus: 0.67, tone: PROPHET_VEIL.yusuf['12:54'] },
      '12:58': { file: require('../../../assets/prophets/yusuf-12-58.webp'), focus: 0.68, tone: PROPHET_VEIL.yusuf['12:58'] },
      '12:96': { file: require('../../../assets/prophets/yusuf-12-96.webp'), focus: 0.65, tone: PROPHET_VEIL.yusuf['12:96'] },
      '12:100': { file: require('../../../assets/prophets/yusuf-12-100.webp'), focus: 0.68, tone: PROPHET_VEIL.yusuf['12:100'] },
      '12:101': { file: require('../../../assets/prophets/yusuf-12-101.webp'), focus: 0.72, tone: PROPHET_VEIL.yusuf['12:101'] },
    },
  },
  musa: {
    cover: '26:63',
    plainAt: ['7:133', '7:155', '7:157', '2:67', '2:73', '33:69'],
    plain: { file: require('../../../assets/prophets/musa-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.musa.plain },
    scenes: {
      '28:7': { file: require('../../../assets/prophets/musa-28-7.webp'), focus: 0.7, tone: PROPHET_VEIL.musa['28:7'] },
      '28:15': { file: require('../../../assets/prophets/musa-28-15.webp'), focus: 0.74, tone: PROPHET_VEIL.musa['28:15'] },
      '28:21': { file: require('../../../assets/prophets/musa-28-21.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['28:21'] },
      '28:23': { file: require('../../../assets/prophets/musa-28-23.webp'), focus: 0.73, tone: PROPHET_VEIL.musa['28:23'] },
      '28:24': { file: require('../../../assets/prophets/musa-28-24.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['28:24'] },
      '28:29': { file: require('../../../assets/prophets/musa-28-29.webp'), focus: 0.62, tone: PROPHET_VEIL.musa['28:29'] },
      '20:11': { file: require('../../../assets/prophets/musa-20-11.webp'), focus: 0.7, tone: PROPHET_VEIL.musa['20:11'] },
      '20:17': { file: require('../../../assets/prophets/musa-20-17.webp'), focus: 0.79, tone: PROPHET_VEIL.musa['20:17'] },
      '26:23': { file: require('../../../assets/prophets/musa-26-23.webp'), focus: 0.6, tone: PROPHET_VEIL.musa['26:23'] },
      '20:59': { file: require('../../../assets/prophets/musa-20-59.webp'), focus: 0.66, tone: PROPHET_VEIL.musa['20:59'] },
      '20:66': { file: require('../../../assets/prophets/musa-20-66.webp'), focus: 0.72, tone: PROPHET_VEIL.musa['20:66'] },
      '40:36': { file: require('../../../assets/prophets/musa-40-36.webp'), focus: 0.62, tone: PROPHET_VEIL.musa['40:36'] },
      '7:130': { file: require('../../../assets/prophets/musa-7-130.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['7:130'] },
      '26:61': { file: require('../../../assets/prophets/musa-26-61.webp'), focus: 0.62, tone: PROPHET_VEIL.musa['26:61'] },
      '26:63': { file: require('../../../assets/prophets/musa-26-63.webp'), focus: 0.62, tone: PROPHET_VEIL.musa['26:63'] },
      '26:65': { file: require('../../../assets/prophets/musa-26-65.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['26:65'] },
      '7:137': { file: require('../../../assets/prophets/musa-7-137.webp'), focus: 0.72, tone: PROPHET_VEIL.musa['7:137'] },
      '7:138': { file: require('../../../assets/prophets/musa-7-138.webp'), focus: 0.7, tone: PROPHET_VEIL.musa['7:138'] },
      '5:21': { file: require('../../../assets/prophets/musa-5-21.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['5:21'] },
      '5:26': { file: require('../../../assets/prophets/musa-5-26.webp'), focus: 0.74, tone: PROPHET_VEIL.musa['5:26'] },
      '2:57': { file: require('../../../assets/prophets/musa-2-57.webp'), focus: 0.62, tone: PROPHET_VEIL.musa['2:57'] },
      '2:60': { file: require('../../../assets/prophets/musa-2-60.webp'), focus: 0.74, tone: PROPHET_VEIL.musa['2:60'] },
      '2:61': { file: require('../../../assets/prophets/musa-2-61.webp'), focus: 0.74, tone: PROPHET_VEIL.musa['2:61'] },
      '7:142': { file: require('../../../assets/prophets/musa-7-142.webp'), focus: 0.62, tone: PROPHET_VEIL.musa['7:142'] },
      '7:143': { file: require('../../../assets/prophets/musa-7-143.webp'), focus: 0.66, tone: PROPHET_VEIL.musa['7:143'] },
      '20:97-15': { file: require('../../../assets/prophets/musa-20-97-15.webp'), focus: 0.7, tone: PROPHET_VEIL.musa['20:97-15'] },
      '7:171': { file: require('../../../assets/prophets/musa-7-171.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['7:171'] },
      '18:60': { file: require('../../../assets/prophets/musa-18-60.webp'), focus: 0.7, tone: PROPHET_VEIL.musa['18:60'] },
      '18:63': { file: require('../../../assets/prophets/musa-18-63.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['18:63'] },
      '18:71': { file: require('../../../assets/prophets/musa-18-71.webp'), focus: 0.68, tone: PROPHET_VEIL.musa['18:71'] },
      '18:77': { file: require('../../../assets/prophets/musa-18-77.webp'), focus: 0.72, tone: PROPHET_VEIL.musa['18:77'] },
      '18:79': { file: require('../../../assets/prophets/musa-18-79.webp'), focus: 0.72, tone: PROPHET_VEIL.musa['18:79'] },
      '18:82': { file: require('../../../assets/prophets/musa-18-82.webp'), focus: 0.72, tone: PROPHET_VEIL.musa['18:82'] },
      '28:76': { file: require('../../../assets/prophets/musa-28-76.webp'), focus: 0.76, tone: PROPHET_VEIL.musa['28:76'] },
      '28:81': { file: require('../../../assets/prophets/musa-28-81.webp'), focus: 0.76, tone: PROPHET_VEIL.musa['28:81'] },
      '2:58': { file: require('../../../assets/prophets/musa-2-58.webp'), focus: 0.66, tone: PROPHET_VEIL.musa['2:58'] },
    },
  },
  dawud: {
    cover: '34:10-9',
    plain: { file: require('../../../assets/prophets/dawud-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.dawud.plain },
    scenes: {
      '34:10-9': { file: require('../../../assets/prophets/dawud-34-10-9.webp'), focus: 0.65, tone: PROPHET_VEIL.dawud['34:10-9'] },
      '38:18': { file: require('../../../assets/prophets/dawud-38-18.webp'), focus: 0.65, tone: PROPHET_VEIL.dawud['38:18'] },
      '38:21': { file: require('../../../assets/prophets/dawud-38-21.webp'), focus: 0.66, tone: PROPHET_VEIL.dawud['38:21'] },
    },
  },
  sulayman: {
    cover: '27:44',
    plainAt: ['27:25'],
    plain: { file: require('../../../assets/prophets/sulayman-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.sulayman.plain },
    scenes: {
      '27:17': { file: require('../../../assets/prophets/sulayman-27-17.webp'), focus: 0.75, tone: PROPHET_VEIL.sulayman['27:17'] },
      '27:22': { file: require('../../../assets/prophets/sulayman-27-22.webp'), focus: 0.75, tone: PROPHET_VEIL.sulayman['27:22'] },
      '27:28': { file: require('../../../assets/prophets/sulayman-27-28.webp'), focus: 0.78, tone: PROPHET_VEIL.sulayman['27:28'] },
      '27:35': { file: require('../../../assets/prophets/sulayman-27-35.webp'), focus: 0.7, tone: PROPHET_VEIL.sulayman['27:35'] },
      '27:40': { file: require('../../../assets/prophets/sulayman-27-40.webp'), focus: 0.74, tone: PROPHET_VEIL.sulayman['27:40'] },
      '27:44': { file: require('../../../assets/prophets/sulayman-27-44.webp'), focus: 0.65, tone: PROPHET_VEIL.sulayman['27:44'] },
      '21:78': { file: require('../../../assets/prophets/sulayman-21-78.webp'), focus: 0.7, tone: PROPHET_VEIL.sulayman['21:78'] },
      '38:36': { file: require('../../../assets/prophets/sulayman-38-36.webp'), focus: 0.6, tone: PROPHET_VEIL.sulayman['38:36'] },
      '34:12-6': { file: require('../../../assets/prophets/sulayman-34-12-6.webp'), focus: 0.72, tone: PROPHET_VEIL.sulayman['34:12-6'] },
      '34:14': { file: require('../../../assets/prophets/sulayman-34-14.webp'), focus: 0.74, tone: PROPHET_VEIL.sulayman['34:14'] },
    },
  },
  isa: {
    cover: '19:24',
    plainAt: ['5:116', '5:110', '3:52', '61:6', '5:114', '4:157-9', '4:159'],
    plain: { file: require('../../../assets/prophets/isa-plain.webp'), focus: 0.5, tone: PROPHET_VEIL.isa.plain },
    scenes: {
      '3:37': { file: require('../../../assets/prophets/isa-3-37.webp'), focus: 0.74, tone: PROPHET_VEIL.isa['3:37'] },
      '19:16': { file: require('../../../assets/prophets/isa-19-16.webp'), focus: 0.66, tone: PROPHET_VEIL.isa['19:16'] },
      '19:22': { file: require('../../../assets/prophets/isa-19-22.webp'), focus: 0.65, tone: PROPHET_VEIL.isa['19:22'] },
      '19:24': { file: require('../../../assets/prophets/isa-19-24.webp'), focus: 0.64, tone: PROPHET_VEIL.isa['19:24'] },
    },
  },
};

export const scenePicture = (slug: string, scene: ToldScene): Picture => PROPHET_PICTURES[slug].scenes[sceneName(scene)] ?? PROPHET_PICTURES[slug].plain;

export function filmPicture(slug: string, scenes: ToldScene[], at: number): { picture: Picture; faint: boolean } {
  const { cover, plain, plainAt, scenes: drawn } = PROPHET_PICTURES[slug];
  if (plainAt?.includes(sceneName(scenes[at]))) return { picture: plain, faint: false };
  const last = scenes.slice(0, at + 1).findLast(scene => drawn[sceneName(scene)]);
  const picture = last ? drawn[sceneName(last)] : cover ? drawn[cover] : plain;
  return { picture, faint: at > 0 && last !== scenes[at] && picture.file !== plain.file };
}

export function coverPicture(slug: string): Picture {
  const { cover, scenes, plain } = PROPHET_PICTURES[slug];
  return cover ? scenes[cover] : plain;
}

export const coverScene = (slug: string, scenes: ToldScene[]): ToldScene => scenes.find(scene => sceneName(scene) === PROPHET_PICTURES[slug].cover) ?? scenes[0];
