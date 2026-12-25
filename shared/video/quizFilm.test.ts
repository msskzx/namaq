import { describe, expect, it } from 'vitest';
import { PICKS, type ChoiceQuestion } from '../quiz/choiceKinds';
import { seededRandom } from '../quiz/feedQuiz';
import { CHOICE_KINDS } from '../quiz/kinds';
import { num } from '../quran/arabicNumber';
import { filmable, quizFilm, whyNotFilmed, type QuizFilm } from './quizFilm';
import { QUIZ_PHASES, quizTimeline, quizVideoPage, readWords } from './quizVideo';

const asked = CHOICE_KINDS.flatMap(kind => kind.questions({ range: null, filters: {} }, 'medium', seededRandom(5), 20).map(question => ({ kind, question })));
const filmed = asked.flatMap(({ kind, question }) => {
  const film = quizFilm(question, kind.name);
  return film ? [{ kind, question, film }] : [];
});
const text = (words: QuizFilm['body']) => words.filter(word => !word.br).map(word => word.text).join(' ');
const spaced = (value: string) => value.split(/\s+/).filter(Boolean).join(' ');

describe('which quiz questions become a video (owner, 2026-12-20)', () => {
  const base = { key: 'k', family: 'f', promptArabic: 'ما كنية فلان؟', choices: [{ value: 'a', labelArabic: 'أبو بكر' }, { value: 'b', labelArabic: 'أبو حفص' }], correctAnswer: 'a', look: { view: 'own' }, sources: [], evidence: { claimKeys: [] } } as unknown as ChoiceQuestion;

  it('takes a question answered by one tap on a short choice, and an ordering question', () => {
    expect(filmable(base)).toBe(true);
    expect(filmable({ ...base, order: ['b', 'a'], correctAnswer: ['b', 'a'].join(PICKS) })).toBe(true);
  });

  it('leaves out several ticks, reciting, maps, readings with their ways, and a choice too long for a row', () => {
    expect(filmable({ ...base, correctAnswers: ['a', 'b'], correctAnswer: ['a', 'b'].join(PICKS) })).toBe(false);
    expect(filmable({ ...base, reveal: ['a'] })).toBe(false);
    expect(filmable({ ...base, page: { recite: true } })).toBe(false);
    expect(filmable({ ...base, map: { layer: 'life' } })).toBe(false);
    expect(filmable({ ...base, ways: { texts: ['a', 'b'], asked: 0 } })).toBe(false);
    expect(filmable({ ...base, choices: [base.choices[0], { value: 'b', labelArabic: base.promptArabic.repeat(5) }] })).toBe(false);
  });

  it('says why a question is not filmed, so the quiz page can show one line (owner, 2026-12-21)', () => {
    expect(whyNotFilmed(base)).toBeNull();
    expect(whyNotFilmed({ ...base, page: { recite: true } })).toBe('kind');
    expect(whyNotFilmed({ ...base, choices: Array.from({ length: 5 }, (_, i) => ({ value: `${i}`, labelArabic: `اسم ${i}` })), correctAnswer: '0' })).toBe('choices');
    expect(whyNotFilmed({ ...base, choices: [base.choices[0], { value: 'b', labelArabic: base.promptArabic.repeat(5) }] })).toBe('long');
  });

  it('leaves out a text too long for the frame\'s safe band rather than shrink it past reading', () => {
    const long = `${Array.from({ length: 200 }, () => 'حدثنا').join(' ')}\nمن الراوي؟`;
    expect(filmable({ ...base, promptArabic: long })).toBe(false);
  });

  it('films «في أي سورة؟» on the whole of al-Fath 29, which the drawn page measures as fitting (owner, 2026-12-21)', () => {
    const surah = CHOICE_KINDS.find(kind => kind.id === 'SURAH')!;
    const question = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(seed => surah.questions({ range: null, filters: {} }, 'medium', seededRandom(seed), 400)).find(asked => asked.ayahKey === '48:29')!;
    expect(question).toBeDefined();
    expect(filmable(question)).toBe(true);
  });

  it('does not ask again in words what the title over it already says', () => {
    const complete = filmed.filter(({ kind }) => ['TARAJIM_NASAB_FILL', 'TUHFA_COMPLETE', 'BAYQUNIYYA_COMPLETE'].includes(kind.id));
    expect(complete.length).toBeGreaterThan(0);
    expect(complete.filter(({ film }) => film.ask.length)).toEqual([]);
    expect(filmed.filter(({ film }) => !film.ask.length && !film.body.length)).toEqual([]);
  });

  it('films most kinds of the feed, the ordering and nasab questions included', () => {
    const kinds = new Set(filmed.map(({ kind }) => kind.id));
    expect(kinds.has('ORDER')).toBe(true);
    expect(kinds.has('TARAJIM_NASAB_FILL')).toBe(true);
    expect(kinds.size * 2).toBeGreaterThan(CHOICE_KINDS.length);
  });
});

describe('the video draws the question\'s own words (never drop or add a word)', () => {
  it('shows the ayah words as asked, with its number, and colours the same words', () => {
    const ayat = filmed.filter(({ question }) => question.quran?.length);
    expect(ayat.length).toBeGreaterThan(0);
    for (const { question, film } of ayat) {
      expect(text(film.body)).toBe([...question.quran!, ...(question.number !== undefined ? [num(question.number)] : [])].join(' '));
      expect(film.body.flatMap((word, at) => (word.marked ? [at] : []))).toEqual(question.marked ?? []);
    }
  });

  it('shows the whole text of the question, and the answer fills its blank with the right choice', () => {
    const filled = filmed.filter(({ film }) => film.gap);
    expect(filled.length).toBeGreaterThan(0);
    for (const { question, film } of filmed.filter(({ question }) => !question.quran?.length && !question.nasabLine)) {
      const cut = question.promptArabic.lastIndexOf('\n');
      const shown = question.passage ?? (cut > 0 ? question.promptArabic.slice(0, cut) : film.gap ? question.promptArabic : '');
      expect(text(film.body)).toBe(spaced(shown));
    }
    for (const { question, film } of filled) expect(text(film.choices[film.right])).toBe(spaced(question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic));
  });

  it('keeps a name of two words whole on a nasab line, «بن» dimmed between names', () => {
    const nasab = filmed.filter(({ question }) => question.nasabLine);
    expect(nasab.length).toBeGreaterThan(0);
    for (const { question, film } of nasab) {
      expect(text(film.body)).toBe(spaced(`${question.nasabLine!.before} ؟ ${question.nasabLine!.after}`));
      film.body.forEach((word, at) => { if (at % 2) expect(word.muted).toBe(true); });
    }
    expect(nasab.some(({ film }) => film.body.some(word => word.text.includes(' ')))).toBe(true);
  });

  it('puts each choice of an ordering question in its place in the right order', () => {
    const orders = filmed.filter(({ film }) => film.order);
    expect(orders.length).toBeGreaterThan(0);
    for (const { question, film } of orders) expect(film.order!.map((place, i) => question.order![place] === question.choices[i].value).every(Boolean)).toBe(true);
  });

  it('ends on the books the answer comes from, as the quiz card names them', () => {
    for (const { film } of filmed) expect(film.source.length).toBeGreaterThan(0);
  });
});

describe('the video\'s timing', () => {
  it('slows only the waits at a slower pace, gives a longer text or answer longer to read, skips the card wait when there is no card, and keeps the logo short at every pace (owner, 2026-12-21)', () => {
    const at = (speed: number) => quizTimeline(speed).phases;
    for (const phase of QUIZ_PHASES) {
      if ('paced' in phase) expect(at(0.5)[phase.id].ms).toBeGreaterThan(at(1)[phase.id].ms);
      else expect(at(0.5)[phase.id].ms).toBe(at(1)[phase.id].ms);
    }
    const order = Object.values(at(1));
    expect(quizTimeline(1, 1, 0).phases.study.ms).toBe(0);
    expect(quizTimeline(1, 1, 5).phases.study.ms).toBeLessThan(quizTimeline(1, 1, 30).phases.study.ms);
    expect(quizTimeline(0.5, 1, 30).phases.study.ms).toBeGreaterThan(quizTimeline(1, 1, 30).phases.study.ms);
    const film = filmed[0].film;
    expect(quizTimeline(1, 1).phases.read.ms).toBeLessThan(quizTimeline(1, 6).phases.read.ms);
    expect(quizTimeline(0.5, readWords(film)).phases.outro.ms).toBe(quizTimeline(2, readWords(film)).phases.outro.ms);
    order.slice(1).forEach((phase, i) => expect(phase.start).toBe(order[i].end));
  });
});

describe('the recorder page', () => {
  it('keeps the question inside its script, so no text in it can end the script early', () => {
    const film = filmed[0].film;
    const html = quizVideoPage({ film: { ...film, ask: [{ text: '</script><b>' }] }, head: { title: 'x' }, speed: 1, look: { paper: '#000000', green: '#00ff00', lifted: '#111111', headGround: '#222222', onHead: '#ffffff', ink: '#ffffff', muted: '#cccccc', rule: '#888888', quote: '#eeeeee', accent: '#ff00ff', right: '#00ff00', onRight: '#ffffff', band: '#ffff00', ui: 'serif', quran: 'serif', logo: '' } })('');
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });
});
