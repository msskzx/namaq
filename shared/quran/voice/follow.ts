import { align, type Doubt, type Visit } from './align';
import { expectedSounds, heardSounds, type Vowel } from './spoken';

export type WordHeard = 'right' | 'wrong' | 'skipped' | 'pending' | 'ahead';
export type VowelSlip = { at: number; said: Vowel; want: Vowel };
export type Followed = { heard: WordHeard; until: number; slips: VowelSlip[]; vowels: number; latest: number; full: boolean };
export type Following = { followed: Followed[]; passed: { word: number; until: number }[]; cost: number; finished: boolean };
type Setting = { finished: boolean; doubt?: Doubt; from?: number; known?: number; spare?: (word: number) => boolean; opens?: (word: number) => boolean; leaps?: boolean; freeAfter?: number };

const SAID_SHARE = 0.5;
const STRAY_SOUNDS = 3;
const LEAD_DOUBT = 1.5;
const EITHER_VOWEL = /^ضَعۡف/;
const SURE: Doubt = () => Infinity;
const NONE = () => false;

export function follow(words: readonly string[], heard: string, { finished: paused, doubt = SURE, from = 0, known = -1, spare = NONE, opens = NONE, leaps = false, freeAfter = Infinity }: Setting): Following {
  const want = expectedSounds(words);
  const sounds = heardSounds(heard);
  const { visits, end, trailing, cost } = align(want, sounds, { doubt, from, known, spare, opens, leaps, freeAfter });
  const finished = paused || (end === want.length && trailing >= STRAY_SOUNDS);
  const last = visits.at(-1);
  const next = want[end]?.word;
  const strayed = finished && trailing >= STRAY_SOUNDS && next !== last?.word ? next : undefined;
  const clear = words.map(() => 0);
  for (const sound of want) if (!sound.soft) clear[sound.word]++;
  const saidOf = (visit: Visit) => visit.sounds.filter(({ at, matched }) => matched && !want[at].soft).length;
  const isFull = (visit: Visit) => saidOf(visit) === clear[visit.word] && visit.inside < STRAY_SOUNDS;
  const verdict = (visit: Visit): WordHeard => {
    if (visit === last && !finished) return 'pending';
    if (isFull(visit)) return 'right';
    const count = clear[visit.word];
    const said = saidOf(visit);
    if (visit.returns) return 'pending';
    if (said === 0) return visit.before + visit.inside + visit.after > 0 ? 'wrong' : 'skipped';
    return visit.before + visit.inside < STRAY_SOUNDS && said / count >= SAID_SHARE ? 'right' : 'wrong';
  };
  const followed: Followed[] = words.map(() => ({ heard: 'ahead', until: -1, slips: [], vowels: 0, latest: -1, full: false }));
  const reached = Math.max(-1, ...visits.map(visit => visit.word));
  followed.forEach((word, at) => { if (at < reached && !want.some(sound => sound.word === at)) word.heard = 'right'; });
  for (const visit of visits) if (followed[visit.word].heard !== 'right') Object.assign(followed[visit.word], { heard: verdict(visit), until: visit.until, full: isFull(visit) });
  if (strayed !== undefined && followed[strayed].heard === 'ahead') Object.assign(followed[strayed], { heard: 'wrong', until: heard.length - 1 });
  const latest = new Map(visits.map(visit => [visit.word, visit]));
  for (const { word, until, sounds: spoken } of latest.values()) {
    followed[word].latest = until;
    for (const { at, heard } of spoken) {
      const { letter, vowel, vowelWord } = want[at];
      const said = sounds[heard];
      if (said?.letter !== letter || !said.vowel || !vowel) continue;
      if (said.vowel === vowel || EITHER_VOWEL.test(words[vowelWord])) followed[vowelWord].vowels++;
      else followed[vowelWord].slips.push({ at: said.vowelAt, said: said.vowel, want: vowel });
    }
  }
  return { followed, passed: visits.filter(visit => visit.until >= 0 && (finished || visit !== last)).map(({ word, until }) => ({ word, until })), cost, finished };
}

export const followRecitation = (words: readonly string[], heard: string, finished: boolean): Followed[] => follow(words, heard, { finished }).followed;

export function followOpening(leads: readonly (readonly string[])[], words: readonly string[], heard: string, setting: Setting): Following & { sure: boolean } {
  const { spare = NONE } = setting;
  const plain = follow(words, heard, setting);
  const led = leads.map(lead => {
    const { followed, passed, cost, finished } = follow([...lead, ...words], heard, { ...setting, spare: word => spare(word - lead.length) });
    return { followed: followed.slice(lead.length), passed: passed.map(({ word, until }) => ({ word: word - lead.length, until })).filter(({ word }) => word >= 0), cost, finished };
  });
  const best = led.reduce((least, one) => (one.cost < least.cost ? one : least), plain);
  return { ...best, sure: best !== plain || plain.finished || led.every(({ cost }) => plain.cost + LEAD_DOUBT <= cost) };
}
