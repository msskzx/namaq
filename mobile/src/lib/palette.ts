import { cardColour, tintSurfaces, type CardMode } from '@shared/cardTint';
import { markTones, type Likeness, type MarkMode } from '@shared/quran/wordMatch';
import type { TajweedRule } from '@shared/quran/tajweed';
import { blend } from '@shared/quran/compareCardLook';
import { over } from './contrast';

// see docs/palette.md, docs/quality/contrast.md
export const light = {
  paper: '#f8f6f0',
  paperDeep: '#eee8da',
  card: '#f4ecdb',
  ink: '#16191c',
  muted: '#62645e',
  rule: '#b9a386',
  toggleOff: '#87704f',
  accent: '#215a76',
  miss: '#783d49',
  misread: '#a92a3f',
  onAccent: '#fff9f0',
  accentFill: '#215a76',
  onTint: '#fff9f0',
  quote: '#76592c',
  root: '#665177',
  green: '#4c6046',
  scoreBar: '#4f7d0c',
  rightFill: '#4c6046',
  onRight: '#fff9f0',
  doneFill: '#467040',
  onDone: '#fff9f0',
  path: '#934319',
  amber: '#806239',
  highlight: '#dcc5a0',
  onHighlight: '#16191c',
  markEdge: '#9c6f08',
  bands: { mark: '#f6dc9a', word: '#e6b13e', forgot: '#f2d3d7', playing: '#f6dc9a', saved: '#b1c59f', here: '#dee9ef' },
  slots: ['#04618a', '#533700', '#014e37', '#813663', '#9c4300'],
  ties: { lineage: '#994700', spouse: '#1d4ea3', sibling: '#256c54', cousin: '#2d3a09', inlaw: '#80369a' },
  tajweed: { lazim: '#a8123e', joined: '#9c4200', pausal: '#6f5a00', qalqalah: '#0a5c9e', ghunnah: '#1c6b38', silent: '#5e615d' } satisfies Record<TajweedRule, string>,
  states: { rome: '#5d4590', persia: '#8a4a00', muslims: '#2c6b3c' },
  glass: '#f8f6f0b8',
  glassEdge: '#202c351f',
  scheme: 'light' as 'light' | 'dark',
  marks: { exact: '#d0d6dc', written: '#c4ac90', root: '#c4ac90' } as Partial<Record<Likeness, string>>,
};

export type Palette = typeof light;

export const dark: Palette = {
  paper: '#15191b',
  paperDeep: '#242727',
  card: '#242727',
  ink: '#fcfbf8',
  muted: '#c0b7a8',
  rule: '#88775f',
  toggleOff: '#88775f',
  accent: '#9dcae3',
  miss: '#d9a6b0',
  misread: '#e87083',
  onAccent: '#fff9f0',
  accentFill: '#215a76',
  onTint: '#15191b',
  quote: '#e6d3b3',
  root: '#c3afd5',
  green: '#b1c59f',
  scoreBar: '#7a9406',
  rightFill: '#4c6046',
  onRight: '#fff9f0',
  doneFill: '#8fbf7a',
  onDone: '#15191b',
  path: '#eda382',
  amber: '#dcc5a0',
  highlight: '#dcc5a0',
  onHighlight: '#16191c',
  markEdge: '#e6b13e',
  bands: { mark: '#8f6503', word: '#644601', forgot: '#762734', playing: '#8f6503', saved: '#4c6046', here: '#25333b' },
  slots: ['#8fd4ff', '#ffc860', '#12a97d', '#da85b4', '#ee7729'],
  ties: { lineage: '#dc8258', spouse: '#45a0e6', sibling: '#3ec9ad', cousin: '#84a006', inlaw: '#bb79e0' },
  tajweed: { lazim: '#ff7d9c', joined: '#ff9d66', pausal: '#f5cf6b', qalqalah: '#74c3ff', ghunnah: '#7ed69a', silent: '#9b9d99' },
  states: { rome: '#c9b0f2', persia: '#f2b45f', muslims: '#8fd39a' },
  glass: '#242727b3',
  glassEdge: '#edeae21a',
  scheme: 'dark',
  marks: { exact: '#4a535c', written: '#3f2f22', root: '#3f2f22' },
};

export const DAY_SKY = { night: '#0c0f1a', glow: '#8a5a4a', day: '#dcc5a0', twilight: '#6d6a78' };

export const SEA_ART = {
  sea: { horizon: '#edb885', zenith: '#334f6e', sunHalo: '#ffc98a', disc: '#fff0d4', cloudCrown: '#c7bdb3', cloudBelly: '#3d3d45',
    stormCrown: '#5c616b', stormBelly: '#0d0f14', seaLit: '#8cd9f2', ray: '#a6deeb', film: '#9ebdcc', foam: '#dfedf2', seaDeep: '#052138',
    lift: '#0a292b', layerTint: '#b8d1f2', layerBand: '#597380', waveNear: '#6b8c99' },
  gold: '#f0d29e', ink: '#ece4d4', inkDim: '#d4cbb9', shade: 'rgba(0,0,0,0.9)', muted: '#9a948a', source: '#7d776e', dotRule: 'rgba(236,228,212,0.3)', veil: '#1b252e',
  black: '#000',
} as const;

export const WELCOME_ART = { lit: '#e6b13e', glow: '0 0 20px 5px #e6b13e99', cave: '#080812', words: '#f4efe6',
  ayah: { dark: '#916507', light: '#f6dc97' }, page: { dark: '#252726', light: '#f4ebdc' } } as const;

export const BOOK_ART = { cloth: '#215a76', edge: '#6f9db3', page: '#d6c9ac', leaf: '#a8997c', leafDark: '#8f8165', gold: '#dcc5a0', goldFaint: '#dcc5a066', ink: '#fff9f0', soft: '#f0e0c4',
  shadow: { dark: '0 -2px 11px rgba(0, 0, 0, 0.67)', light: '0 -2px 11px rgba(107, 86, 52, 0.33)' } } as const;

export const DRAWN_ART = { onDark: '#fbf6ea', onDarkSoft: '#f0cf8c', onLight: '#1d1a22', onLightSoft: '#6d3a1c', onDarkQuiet: '#d9d5cb', onLightQuiet: '#4a3d38', onDarkAnswer: '#c9dfb4', boxOnDark: 'rgba(10,13,24,0.66)', black: '#000', cream: '#f4ecdc' } as const;

export const CHAPTER_VEIL: Record<string, string> = {
  'مبعثه ﷺ': '#352e2f',
  'أذى المشركين بمكة': '#3f2a16',
  'من أسلم بمكة': '#422a1b',
  'الجن': '#113531',
  'انشقاق القمر': '#1a1f28',
  'الهجرة إلى الحبشة': '#352e29',
  'وفاة أبي طالب': '#2b2f29',
  'الإسراء والمعراج': '#0f1f3f',
  'بيعة العقبة': '#322b46',
  'زواجه ﷺ بعائشة': '#442924',
  'الهجرة إلى المدينة': '#382c20',
  'مقدمه ﷺ المدينة': '#322e1e',
  'المؤاخاة': '#2a302b',
  'إسلام سلمان': '#372e20',
  'غزوة بدر': '#3d2b18',
  'بنو النضير': '#3c2c21',
  'قتل كعب بن الأشرف': '#392c1e',
  'قتل أبي رافع': '#243231',
  'غزوة أحد': '#422a1d',
  'الرجيع وبئر معونة': '#3b2b1a',
  'غزوة الخندق': '#3a2c24',
  'بنو قريظة': '#3b2b18',
  'ذات الرقاع': '#372c1e',
  'حديث الإفك': '#2b2e43',
  'الحديبية': '#332e23',
  'عكل وعرينة': '#332e24',
  'غزوة ذي قرد': '#3e2a1b',
  'غزوة خيبر': '#242c4b',
  'عمرة القضاء': '#422a1e',
  'غزوة مؤتة': '#482618',
  'البعوث': '#302f27',
  'فتح مكة': '#332e2a',
  'غزوة حنين': '#2f2f2a',
  'غزوة الطائف': '#2d3029',
  'حج أبي بكر سنة تسع': '#322f20',
  'الوفود': '#3c2c1b',
  'حجة الوداع': '#3b2d22',
  'غزوة تبوك': '#422a16',
  'كتبه ﷺ إلى الملوك': '#40291b',
  'مرضه ﷺ ووفاته': '#2f2e2f',
  'قصص أخرى': '#302f22',
};
export const SEAL_ON_RAIN = { ink: '#f3dfba', ground: 'rgba(12,24,32,0.62)' } as const;
export const veilTone = ({ veil }: { veil: number[] }) => `rgb(${veil.join(',')})`;
export const PROPHET_VEIL = {
  nuh: { plain: '#23232c', '71:5': '#1d2b37', '11:38': '#24292e', '11:41': '#202a31', '11:42': '#202a32', '11:44': '#222a2e', '11:48': '#202b2d' },
  hud: { plain: '#120e0d', '7:65': '#19120f', '26:128': '#16100e', '69:6': '#18110f' },
  lut: { plain: '#0c102c', '29:29': '#0d1230', '54:37': '#10122b', '11:81': '#111738', '11:82': '#101435', '15:76': '#12172f' },
  shuayb: { plain: '#0b1f1a', '7:85': '#0b1f1b', '7:85-18': '#0b1f1a', '7:86': '#0b1f1a', '7:91': '#0b1f1a' },
  ismail: { plain: '#10203f', '14:37': '#122342' },
  adam: { plain: '#120b0b', '2:30': '#18100e', '15:28': '#19100f', '7:24': '#1a100f', '4:1': '#1e1310' },
  idris: { plain: '#122743', '19:57': '#122844' },
  ayyub: { plain: '#16212b', '38:42': '#17232e', '38:44': '#16222d' },
  yunus: { plain: '#0e1d28', '37:139': '#0e1d29', '10:98': '#0d1a25', '37:140': '#0e1d29', '37:142': '#0e1d29', '21:87-10': '#0f1f2a', '37:145': '#0e1d29', '37:146': '#0e1d29' },
  ilyas: { plain: '#151d2c', '37:123': '#182233' },
  'dhul-kifl': { plain: '#1f0f19',  },
  alyasa: { plain: '#1e1a1d',  },
  salih: { plain: '#181315', '7:73': '#1a1416', '7:74': '#181315', '26:146': '#1a1516', '26:155': '#181315', '7:79': '#181315' },
  zakariyya: { plain: '#16122a', '3:37-7': '#16122a', '19:11': '#16122a', '19:12': '#16122a' },
  ibrahim: { plain: '#090f1f', '6:76': '#090e1e', '6:77': '#090f1e', '6:78': '#0b1122', '21:57': '#080d1b', '21:69': '#080d1c', '2:258-23': '#090e1d', '29:26': '#0a1020', '14:37': '#0a0f1f', '2:260-16': '#0a0f20' },
  ishaq: { plain: '#15213b', '21:71': '#1c2b46' },
  yusuf: { plain: '#13232b', '12:4': '#0f1d28', '12:15': '#1b2731', '12:18': '#11181f', '12:19': '#182d33', '12:21': '#1d3136', '12:23': '#182024', '12:33': '#131f28', '12:39': '#12171a', '12:47': '#12181c', '12:50': '#10161b', '12:54': '#10161b', '12:58': '#352e2a', '12:96': '#141b1f', '12:100': '#141d23', '12:101': '#152a35' },
  musa: { plain: '#0d1527', '28:7': '#0d1627', '28:15': '#0d1527', '28:21': '#0f1a2c', '28:23': '#0f192b', '28:24': '#0f192c', '28:29': '#0d1527', '20:11': '#0d1527', '20:17': '#0d1526', '26:23': '#141e2d', '20:59': '#121d31', '20:66': '#0d1627', '40:36': '#0f1a2c', '7:130': '#101b2d', '26:61': '#0f1a2c', '26:63': '#0f192a', '26:65': '#0d1627', '7:137': '#0d1527', '7:138': '#0d1627', '5:21': '#0d1627', '5:26': '#0d1527', '2:57': '#0d1527', '2:60': '#0d1627', '2:61': '#0d1627', '7:142': '#0d1527', '7:143': '#0d1627', '20:97-15': '#0d1627', '7:171': '#101622', '18:60': '#0d1627', '18:63': '#0d1627', '18:71': '#0d1627', '18:77': '#0d1527', '18:79': '#0d1627', '18:82': '#0d1627', '28:76': '#0d1527', '28:81': '#0d1627', '2:58': '#0e1627' },
  dawud: { plain: '#0c0e10', '34:10-9': '#080a0e', '38:18': '#08090d', '38:21': '#090a0e' },
  sulayman: { plain: '#15110f', '27:17': '#161210', '27:22': '#16120f', '27:28': '#15110e', '27:35': '#16110f', '27:40': '#16120f', '27:44': '#16120f', '21:78': '#16120f', '38:36': '#16120f', '34:12-6': '#15110e', '34:14': '#15110f' },
  isa: { plain: '#15223b', '3:37': '#18253d', '19:16': '#182941', '19:22': '#182740', '19:24': '#182941' },
} as const;

export const PLAY_ART = { ground: '#12161c', shade: 'rgba(18,22,28,0.62)', dim: 'rgba(16,20,28,0.72)', letter: '#fff7e2', panels: ['#33454f', '#6f452b'] } as const;

export const CHAPTER_ART = { sky: '#a4573f', far: '#7d3f3a', mid: '#5b2f37', near: '#33202b', sun: '#ffd9a0' } as const;

export const NIB_MASK = { show: '#fff', hide: '#000' } as const;

export const RAHMAN_PAPER: Palette = { ...light, paper: '#f3ead8', paperDeep: '#eadcc2', card: '#f3ead8', ink: '#2b2620', muted: '#6a6050',
  rule: '#cdbd9c', accent: '#9e3f2a', accentFill: '#9e3f2a', amber: '#785c36' };
export const RAHMAN_ART = { table: '#2a2724', frame: '#b9a888', title: '#8a5a2e', mark: '#d9ccb2', lit: '#2f6b5e' } as const;
export const UMAR_ART = { ground: '#0b161e', ink: '#f2f0eb', mute: '#c4c0b8', red: '#ff7360', grid: 'rgba(0,160,220,0.55)', gridFill: 'rgba(0,160,220,0.08)' } as const;
export const CALIPH_ART = {
  'abu-bakr': { ground: '#15100e', ink: '#f3ebe0', mute: '#a79a8c', lit: '#e9bd7c' },
  uthman: { ground: '#0b1719', ink: '#ecefe8', mute: '#8fa5a4', lit: '#e8d3a0' },
  ali: { ground: '#17100f', ink: '#f3e9e0', mute: '#a8978d', lit: '#eaa06a' },
} as const;

export const COVER_ART = {
  gold: '#e2c07a',
  edge: 'rgba(255,255,255,0.14)',
  leather: { tafsir: '#1f4a3a', irab: '#27406b', balagha: '#6b2430', gharib: '#1f5560', lexicon: '#5a3d22', mutashabih: '#4d4a1e', hadith: '#4a1f1a', tarajim: '#3b2f4f', tajwid: '#2b4f2c' },
} as const;

export const SHADE = {
  scrim: 'rgba(0,0,0,0.45)',
  menuScrim: 'rgba(0,0,0,0.18)',
  spotlight: 'rgba(0,0,0,0.6)',
  shadow: '#000',
  hintShadow: '0 6px 24px rgba(0, 0, 0, 0.25)',
  barShadow: '0 6px 24px rgba(0, 0, 0, 0.3)',
} as const;

export const ON_PICTURE = { ink: '#fff9f0', ground: '#1f2630' } as const;

export const PICTURE_GROUND = {
  adhkar: { dark: '#0f121b', light: '#e4e7ef' },
  atlas: { dark: '#1a0f0d', light: '#efe5e3' },
  ayat: { dark: '#091415', light: '#dbeaec' },
  balagha: { dark: '#160f1a', light: '#ebe5ef' },
  battles: { dark: '#1b0e14', light: '#f0e4e9' },
  bukhari: { dark: '#0d121d', light: '#e3e7f1' },
  caliphs: { dark: '#0d121c', light: '#e3e7f0' },
  chain: { dark: '#091415', light: '#dbeaec' },
  compare: { dark: '#091415', light: '#dbeaec' },
  daughters: { dark: '#0a1318', light: '#dfe9ef' },
  forty: { dark: '#091415', light: '#dbeaec' },
  hadith: { dark: '#10130b', light: '#e5e9dc' },
  irab: { dark: '#0d1318', light: '#e1e8ed' },
  kahf: { dark: '#12111a', light: '#e8e6ef' },
  lexicon: { dark: '#0a140e', light: '#dcebe2' },
  library: { dark: '#19100d', light: '#efe5e3' },
  life: { dark: '#0e121d', light: '#e4e7f0' },
  looks: { dark: '#0c1216', light: '#e4e9ed' },
  missed: { dark: '#10130b', light: '#e5e9dc' },
  mothers: { dark: '#0a140e', light: '#dcebe2' },
  mushaf: { dark: '#0c121a', light: '#e1e8f0' },
  muslim: { dark: '#14101c', light: '#ebe5ef' },
  mustalah: { dark: '#0f111e', light: '#e5e7f1' },
  naqibs: { dark: '#0f111e', light: '#e5e7f1' },
  nasab: { dark: '#0a1318', light: '#dfe9ef' },
  oaths: { dark: '#0d121d', light: '#e4e7f1' },
  openings: { dark: '#0f111e', light: '#e5e7f1' },
  order: { dark: '#0d1318', light: '#e1e8ed' },
  party: { dark: '#0f111e', light: '#e5e7f1' },
  people: { dark: '#180c11', light: '#f1e4e8' },
  person: { dark: '#0d121c', light: '#e3e7f0' },
  prayer: { dark: '#0d121d', light: '#e3e7f1' },
  prophet: { dark: '#0a1317', light: '#dfe9ee' },
  prophets: { dark: '#0f111e', light: '#e5e7f1' },
  qiraat: { dark: '#0e121d', light: '#e4e7f0' },
  sabiqun: { dark: '#160f1a', light: '#ebe5ef' },
  saved: { dark: '#0c121a', light: '#e1e8f0' },
  scenes: { dark: '#170f1b', light: '#ebe5ef' },
  solo: { dark: '#0d1318', light: '#e1e8ed' },
  stories: { dark: '#091415', light: '#dbeaec' },
  tafsir: { dark: '#1a0f0d', light: '#efe5e3' },
  the_ten: { dark: '#091415', light: '#dbeaec' },
  ties: { dark: '#160f1a', light: '#ebe5ef' },
  titles: { dark: '#10130b', light: '#e5e9dc' },
  trees: { dark: '#09140d', light: '#dbebe0' },
  tuhfa: { dark: '#16110a', light: '#ede6dd' },
  words: { dark: '#0a1317', light: '#dfe9ee' },
} as const satisfies Record<string, Record<Palette['scheme'], string>>;

const GROUND_LIFT = 0.06;
const DEEPER = 0.14;
const deeper = (palette: Palette) => {
  const deep = (tone: string) => blend(palette.ink, tone, DEEPER);
  const allDeep = <K extends string>(tones: Record<K, string>) => Object.fromEntries(Object.entries<string>(tones).map(([key, tone]) => [key, deep(tone)])) as Record<K, string>;
  return { muted: deep(palette.muted), amber: deep(palette.amber), green: deep(palette.green), ties: allDeep(palette.ties), tajweed: allDeep(palette.tajweed) };
};
const pictured = new WeakMap<Palette, Map<string, Palette>>();
export function onPicture(palette: Palette, art: keyof typeof PICTURE_GROUND): Palette {
  const made = pictured.get(palette) ?? new Map<string, Palette>();
  pictured.set(palette, made);
  const ground = PICTURE_GROUND[art][palette.scheme];
  if (palette.paper === ground) return palette;
  const on = made.get(ground) ?? { ...palette, ...(palette.scheme === 'light' ? deeper(palette) : null), paper: ground, card: ground, paperDeep: blend(palette.ink, ground, GROUND_LIFT), glass: `${ground}${palette.glass.slice(-2)}` };
  made.set(ground, on);
  return on;
}

export const onPage = (palette: Palette) => ({
  ground: palette.scheme === 'dark' ? blend(palette.ink, palette.card, 0.1) : palette.paper,
  edge: `${palette.accent}b3`,
});

export function raised(palette: Palette): Palette {
  if (palette.card !== palette.paper) return palette;
  const over = palette.scheme === 'light' ? blend('#ffffff', palette.paper, 0.5) : palette.paperDeep;
  return { ...palette, paper: over, card: over, paperDeep: palette.paper, glass: `${over}${palette.glass.slice(-2)}` };
}

const QUIET_BANDS = {
  light: { mark: '#f6dc9a', word: '#ecbd4e', playing: '#f6dc9a', saved: '#cae1c2' },
  dark: { mark: '#573f00', word: '#2e2100', playing: '#573f00', saved: '#2d4426' },
} as const;
const ON_BAND = { light: 0.3, dark: 0.25 };
const banded = new WeakMap<Palette, Palette>();
export function tajweedBands(palette: Palette): Palette {
  const made = banded.get(palette);
  if (made) return made;
  const tones = Object.entries<string>((palette.scheme === 'dark' ? dark : light).tajweed).map(([rule, tone]) => [rule, blend(palette.ink, tone, ON_BAND[palette.scheme])]);
  const on: Palette = { ...palette, bands: { ...palette.bands, ...QUIET_BANDS[palette.scheme] }, tajweed: Object.fromEntries(tones) as Palette['tajweed'] };
  banded.set(palette, on);
  return on;
}

export const QIBLA_ART = { kaaba: '#1d1b19', kiswaBand: '#c9a24a' } as const;

export const MUSHAF_FRAME = {
  light: { ground: '#2b6cab', vine: '#dceaf7', bloom: '#f3a596', heart: '#bf2f27', line: '#1d4a78', pale: '#a9c6e2' },
  dark: { ground: '#24507b', vine: '#bcd2e8', bloom: '#dd8877', heart: '#8a2c25', line: '#7c9fc2', pale: '#446788' },
} as const satisfies Record<Palette['scheme'], Record<string, string>>;

export const TINTS = {
  pathLit: ['path', 'paper', 0.07],
  pathPicked: ['path', 'paper', 0.09],
  levelShade: ['ink', 'card', 0.025],
} as const satisfies Record<string, readonly [keyof Palette, keyof Palette, number]>;
export type Tint = keyof typeof TINTS;
export const tintOf = (palette: Palette, tint: Tint) => {
  const [top, under, weight] = TINTS[tint];
  return blend(palette[top], palette[under], weight);
};

export const nameTone = (palette: Palette, wash: 'nameTap' | 'nameRest') => over(washOf(palette, wash), palette.paper);
export const nameMiddle = (palette: Palette) => (palette.scheme === 'dark' ? blend(palette.ink, palette.paper, 0.2) : blend(palette.accent, palette.paper, 0.34));
export const stepLeft = (palette: Palette) => blend(palette.muted, palette.card, 0.33);
export const stepNext = (palette: Palette) => (palette.scheme === 'dark' ? blend(palette.ink, palette.card, 0.07) : palette.paper);
export const nameLine = (palette: Palette) => blend(palette.accent, palette.paper, 0.75);

export const WASHES = {
  ink: ['ink', '1a', ['ink', 'accent']],
  accent: ['accent', '1f', ['ink', 'accent']],
  accentStrong: ['accent', '28', ['ink', 'green']],
  nameTap: ['accent', { light: '30', dark: '2b' }, ['ink']],
  nameRest: ['accent', { light: '16', dark: '12' }, ['ink']],
  pressed: ['paperDeep', '88', ['ink']],
  cardHead: ['ink', { light: '0f', dark: '1a' }, ['ink', 'muted']],
} as const satisfies Record<string, readonly [keyof Palette, string | Record<Palette['scheme'], string>, readonly (keyof Palette)[]]>;
export const LINE_WASHES = {
  rule: ['rule', '66'],
  ruleStrong: ['rule', '80'],
} as const satisfies Record<string, readonly [keyof Palette, string]>;
export type Wash = keyof typeof WASHES | keyof typeof LINE_WASHES;
export const washOf = (palette: Palette, wash: Wash) => {
  const [token, alpha] = wash in WASHES ? WASHES[wash as keyof typeof WASHES] : LINE_WASHES[wash as keyof typeof LINE_WASHES];
  return `${palette[token]}${typeof alpha === 'string' ? alpha : alpha[palette.scheme]}`;
};

export type TokenRole = 'surface' | 'text' | 'onTone' | 'fill' | 'onFill' | 'band' | 'line' | 'scheme';

export const ROLE = {
  paper: 'surface', paperDeep: 'surface', card: 'surface', glass: 'surface',
  ink: 'text', muted: 'text', miss: 'text', misread: 'text', quote: 'text', root: 'text', green: 'text', path: 'text', amber: 'text', slots: 'text', ties: 'text', states: 'text', tajweed: 'text',
  onTint: 'onTone',
  accentFill: 'fill', onAccent: 'onFill',
  rightFill: 'fill', onRight: 'onFill',
  doneFill: 'fill', onDone: 'onFill',
  highlight: 'fill', onHighlight: 'onFill',
  bands: 'band', marks: 'band',
  rule: 'line', toggleOff: 'line', glassEdge: 'line', accent: 'line', markEdge: 'line', scoreBar: 'line',
  scheme: 'scheme',
} as const satisfies Record<keyof Palette, TokenRole>;

type Token = keyof Palette;
const holdsText = (role: TokenRole) => role === 'text' || role === 'onTone' || role === 'onFill';
export const FILL_EDGE = 'accent' satisfies keyof Palette;
export const ON_FILL = { highlight: 'onHighlight', accentFill: 'onAccent', rightFill: 'onRight', doneFill: 'onDone' } as const satisfies Partial<Record<keyof Palette, keyof Palette>>;
export const TEXT_TOKENS = (Object.keys(ROLE) as Token[]).filter(token => holdsText(ROLE[token]));

export function paletteOf(scheme: CardMode, tint: string, mode: MarkMode): Palette {
  const base = scheme === 'dark' ? dark : light;
  const surfaces = tintSurfaces(scheme, tint);
  const page = surfaces ? { ...surfaces, glass: `${surfaces.paperDeep}b3` } : null;
  return { ...base, ...page, card: cardColour(scheme, tint), marks: markTones(mode, { exact: base.marks.exact!, written: base.marks.written!, root: base.marks.root! }) };
}
