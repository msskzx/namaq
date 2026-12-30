import { createContext, useContext } from 'react';
import { onPicture, type Palette, type PICTURE_GROUND } from '@/lib/palette';

export const HEAD_ART = {
  adhkar: require('../../assets/heads/adhkar.webp') as number,
  atlas: require('../../assets/heads/atlas.webp') as number,
  ayat: require('../../assets/heads/ayat.webp') as number,
  balagha: require('../../assets/heads/balagha.webp') as number,
  battles: require('../../assets/heads/battles.webp') as number,
  bukhari: require('../../assets/heads/bukhari.webp') as number,
  caliphs: require('../../assets/heads/caliphs.webp') as number,
  call: require('../../assets/heads/call.webp') as number,
  chain: require('../../assets/heads/chain.webp') as number,
  command: require('../../assets/heads/command.webp') as number,
  compare: require('../../assets/heads/compare.webp') as number,
  condition: require('../../assets/heads/condition.webp') as number,
  daughters: require('../../assets/heads/daughters.webp') as number,
  forgotten: require('../../assets/heads/forgotten.webp') as number,
  forty: require('../../assets/heads/forty.webp') as number,
  hadith: require('../../assets/heads/hadith.webp') as number,
  irab: require('../../assets/heads/irab.webp') as number,
  kahf: require('../../assets/heads/kahf.webp') as number,
  letters: require('../../assets/heads/letters.webp') as number,
  lexicon: require('../../assets/heads/lexicon.webp') as number,
  library: require('../../assets/heads/library.webp') as number,
  life: require('../../assets/heads/life.webp') as number,
  looks: require('../../assets/heads/looks.webp') as number,
  missed: require('../../assets/heads/missed.webp') as number,
  mothers: require('../../assets/heads/mothers.webp') as number,
  mushaf: require('../../assets/heads/mushaf.webp') as number,
  muslim: require('../../assets/heads/muslim.webp') as number,
  mustalah: require('../../assets/heads/mustalah.webp') as number,
  naqibs: require('../../assets/heads/naqibs.webp') as number,
  nasab: require('../../assets/heads/nasab.webp') as number,
  oath_insan: require('../../assets/heads/oath_insan.webp') as number,
  oath_jaza: require('../../assets/heads/oath_jaza.webp') as number,
  oath_other: require('../../assets/heads/oath_other.webp') as number,
  oath_quran: require('../../assets/heads/oath_quran.webp') as number,
  oath_rasul: require('../../assets/heads/oath_rasul.webp') as number,
  oath_tawhid: require('../../assets/heads/oath_tawhid.webp') as number,
  oaths: require('../../assets/heads/oaths.webp') as number,
  openings: require('../../assets/heads/openings.webp') as number,
  order: require('../../assets/heads/order.webp') as number,
  party: require('../../assets/heads/party.webp') as number,
  person: require('../../assets/heads/person.webp') as number,
  praise: require('../../assets/heads/praise.webp') as number,
  prayer: require('../../assets/heads/prayer.webp') as number,
  prayer_against: require('../../assets/heads/prayer_against.webp') as number,
  prophet: require('../../assets/heads/prophet.webp') as number,
  prophets: require('../../assets/heads/prophets.webp') as number,
  qiraat: require('../../assets/heads/qiraat.webp') as number,
  question: require('../../assets/heads/question.webp') as number,
  quiz: require('../../assets/heads/quiz.webp') as number,
  rajab: require('../../assets/heads/rajab.webp') as number,
  reason: require('../../assets/heads/reason.webp') as number,
  sabiqun: require('../../assets/heads/sabiqun.webp') as number,
  saved: require('../../assets/heads/saved.webp') as number,
  scenes: require('../../assets/heads/scenes.webp') as number,
  solo: require('../../assets/heads/solo.webp') as number,
  statement: require('../../assets/heads/statement.webp') as number,
  stories: require('../../assets/heads/stories.webp') as number,
  tafsir: require('../../assets/heads/tafsir.webp') as number,
  the_ten: require('../../assets/heads/the_ten.webp') as number,
  ties: require('../../assets/heads/ties.webp') as number,
  tools: require('../../assets/heads/tools.webp') as number,
  trees: require('../../assets/heads/trees.webp') as number,
  tuhfa: require('../../assets/heads/tuhfa.webp') as number,
  words: require('../../assets/heads/words.webp') as number,
};

export const HEAD_ART_SHAPE = 760 / 1360;

export type HeadArt = keyof typeof HEAD_ART;

export type PostArt = HeadArt & keyof typeof PICTURE_GROUND;

export const HeadPictures = createContext(false);

export const usePictured = (palette: Palette, art: PostArt) => (useContext(HeadPictures) ? onPicture(palette, art) : palette);
