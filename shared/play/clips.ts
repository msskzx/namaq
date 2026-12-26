import { LETTERS, type Letter } from './letters';
import { THINGS, type Thing } from './hear';

type LetterFile = Letter['file'];

export type ClipId =
  | 'touch-picture' | 'look-at-sky' | 'game-over'
  | 'dig' | 'drop' | 'cover' | 'rain' | 'sprout' | 'palm-grew' | 'pick' | 'date' | 'praise'
  | 'follow-letter' | 'touch-hamza' | 'touch-dot' | 'touch-dots'
  | `${'name' | 'where' | 'this'}-${Thing['id']}`
  | `${'letter' | 'where-letter' | 'this-letter'}-${LetterFile}`;

type Clip = { id: ClipId; text: string };

const ofThing = ({ id, name, that }: Thing): Clip[] => [
  { id: `name-${id}`, text: name },
  { id: `where-${id}`, text: `أَيْنَ ${name}؟` },
  { id: `this-${id}`, text: `${that} ${name}` },
];

const ofLetter = ({ file, name, the, sound, word }: Letter): Clip[] => [
  { id: `letter-${file}`, text: `${name}. ${sound}. ${word}` },
  { id: `where-letter-${file}`, text: `أَيْنَ ${the}؟` },
  { id: `this-letter-${file}`, text: `هَذِهِ ${name}` },
];

export const CLIPS: readonly Clip[] = [
  { id: 'touch-picture', text: 'المِسِ الصُّورَة' },
  ...THINGS.flatMap(ofThing),
  { id: 'look-at-sky', text: 'هَيَّا نَنْظُرْ إِلَى السَّمَاء' },
  { id: 'dig', text: 'احْفِرِ الأَرْض' },
  { id: 'drop', text: 'ضَعِ النَّوَاةَ فِي الحُفْرَة' },
  { id: 'cover', text: 'غَطِّهَا بِالتُّرَاب' },
  { id: 'rain', text: 'أَنْزَلَ اللهُ المَطَر' },
  { id: 'sprout', text: 'أَنْبَتَهَا الله' },
  { id: 'palm-grew', text: 'كَبُرَتِ النَّخْلَة' },
  { id: 'pick', text: 'اقْطِفِ التَّمْر' },
  { id: 'date', text: 'تَمْرَة' },
  { id: 'praise', text: 'الحَمْدُ لِلَّه' },
  { id: 'follow-letter', text: 'امْشِ بِإِصْبَعِكَ عَلَى الحَرْف' },
  { id: 'touch-dot', text: 'المِسِ النُّقْطَة' },
  { id: 'touch-dots', text: 'المِسِ النُّقَط' },
  { id: 'touch-hamza', text: 'المِسِ الهَمْزَة' },
  ...LETTERS.flatMap(ofLetter),
  { id: 'game-over', text: 'انْتَهَتِ اللُّعْبَة' },
];

const TEXT = new Map(CLIPS.map(({ id, text }) => [id, text]));

export const clipsText = (ids: readonly ClipId[]) => ids.map(id => TEXT.get(id)!).join('. ');
