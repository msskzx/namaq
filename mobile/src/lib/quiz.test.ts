import { describe, expect, it } from 'vitest';
import { keys } from '@shared/quran/branches';
import { inJuzRange } from '@shared/quran/juz';
import { branchNodes, spelled } from '@shared/quiz/branchAnswers';
import { branchQuestionPool, branchQuestions } from '@shared/quiz/branchQuestions';
import { quizTrees } from '@shared/quiz/treeScope';
import type { BranchAyah } from '@shared/quran/branches';
import corpus from '@shared/quran/quranText/corpus';
import { isAsked } from '@shared/quiz/score';
import { DEFAULT_SETTINGS } from '@shared/party/rules';
import { AMMA, FEW_IN_AMMA, withMemorizedScope } from '@shared/memorized';
import { QUIZ_LENGTHS, RANGED_TOPICS } from '@shared/quiz/settings';
import { availability, blanksOf, missedOf, resultLines, retryMissed, DEFAULT_SOLO, partyQuiz, check, cleanSolo, DEFAULT_LIST, draftPick, goTo, hasAnswers, hasTyped, isTree, pick, questionState, reveal, setHints, SOLO_KINDS, soloAsked, soloRanged, soloScore, startSolo, submit, typeAnswer, type SoloRun, type SoloSettings } from './quiz';
import type { AskedBranchQuestion } from '@shared/quiz/branchQuestions';
import { num } from '@shared/quran/arabicNumber';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function typeRight(run: SoloRun) {
  const question = run.questions[run.current] as AskedBranchQuestion;
  return branchNodes(question.tree).reduce((next, node, index) =>
    isAsked(question, index) ? typeAnswer(next, index, node.words.map(spelled).join(' ')) : next, run);
}

describe('solo quiz on the phone', () => {
  it('keeps settings in range, and turns an older juz range into the filters', () => {
    expect(cleanSolo({ juzFrom: 30, juzTo: 28, leaves: 6, length: 10 })).toEqual({ kinds: [], list: { filters: { categories: 'mutashabeh' }, range: { from: 28, to: 30 }, saved: false }, difficulty: 'medium', leaves: 6, length: 10 });
    expect(cleanSolo({ juzFrom: 0, juzTo: 31, leaves: 11, length: 7 })).toEqual({ kinds: [], list: { filters: { categories: 'mutashabeh' }, range: null, saved: false }, difficulty: 'medium', leaves: 3, length: 5 });
    expect(cleanSolo({ kinds: ['RECITE', 'nope' as never, 'SURAH'] }).kinds).toEqual(['SURAH', 'RECITE']);
    expect(cleanSolo({ difficulty: 'hard' }).difficulty).toBe('hard');
    expect(cleanSolo({ difficulty: 'nope' as never }).difficulty).toBe('medium');
  });

  it('has five questions in Juz Amma for every kind a new person is asked from it (owner, 2026-12-31)', () => {
    const list = { ...DEFAULT_LIST, filters: withMemorizedScope(DEFAULT_LIST.filters, AMMA) };
    const short = SOLO_KINDS.filter(kind => RANGED_TOPICS.includes(kind) && startSolo({ ...DEFAULT_SOLO, kinds: [kind], list }, seeded(4)).questions.length < DEFAULT_SOLO.length);
    expect(short).toEqual(FEW_IN_AMMA);
  });

  it('never takes the starting range for the range a person chose', () => {
    const juz = (settings: SoloSettings) => settings.list.filters.juz;
    const fresh = cleanSolo({ kinds: ['RECITE'] });
    const asked = soloAsked(fresh, null, true);
    expect(juz(asked)).toBe('30');
    expect(juz(soloAsked(cleanSolo({ kinds: ['TAFSIR'] }), null, true))).toBeUndefined();

    const narrowed = soloRanged(fresh, asked, { ...asked.list, filters: { ...asked.list.filters, differences: 'ORDER' } });
    expect(juz(soloAsked(cleanSolo(narrowed), null, true))).toBe('30');
    expect(juz(soloAsked(cleanSolo(narrowed), AMMA, false))).toBeUndefined();
    expect(narrowed.list.filters.differences).toBe('ORDER');

    const whole = soloRanged(fresh, asked, DEFAULT_LIST);
    expect(juz(soloAsked(cleanSolo(whole), null, true))).toBeUndefined();
  });

  it('counts the questions the filters hold, as the website does', () => {
    for (const list of [{ ...DEFAULT_LIST, range: { from: 30, to: 30 } }, { ...DEFAULT_LIST, filters: { categories: 'mutashabeh', surahs: '2,36' } }]) {
      const trees = quizTrees(list.range, { filters: list.filters });
      const available = availability({ kinds: ['BRANCHES'], list }, []).available;
      expect(available).toBe(branchQuestionPool(corpus.ayat as BranchAyah[], list.range, trees).candidates.length);
      expect(branchQuestions(corpus.ayat as BranchAyah[], list.range, trees).length).toBeLessThanOrEqual(available);
    }
  });

  it('offers wider filters only when the same question kinds can produce questions elsewhere', () => {
    const list = { ...DEFAULT_LIST, filters: { surahs: '1' } };
    expect(availability({ kinds: ['SURAH'], list })).toMatchObject({ available: 0, canWiden: true, canWidenSurah: true });
    expect(availability({ kinds: ['HADITH_CHAIN'], list })).toMatchObject({ available: 0, canWiden: false, canWidenSurah: false });
    const expanded = availability({ kinds: ['SURAH'], list: { ...list, filters: { surahs: '1,2' } } });
    expect(expanded.available).toBeGreaterThan(0);
    expect(expanded.canWiden).toBe(false);
  });

  it('can widen a one-surah selection even when kunya questions can start immediately', () => {
    const settings = cleanSolo({ kinds: ['SURAH', 'TARAJIM_KUNYA'], list: { ...DEFAULT_LIST, filters: { surahs: '1' } } });
    const mixed = availability(settings);
    expect(mixed.available).toBeGreaterThan(0);
    expect(mixed.surahAvailable).toBe(0);
    expect(mixed.canWidenSurah).toBe(true);
    const expanded = availability({ ...settings, list: { ...DEFAULT_LIST, filters: { surahs: '1,2' } } });
    expect(expanded.surahAvailable).toBeGreaterThan(0);
    expect(expanded.canWidenSurah).toBe(false);
  });

  it('asks only saved trees when saved only is on', () => {
    expect(availability({ kinds: ['BRANCHES'], list: { ...DEFAULT_LIST, saved: true } }, []).available).toBe(0);
    const run = startSolo(cleanSolo({ kinds: ['BRANCHES'], list: { ...DEFAULT_LIST, range: { from: 30, to: 30 } }, length: 5 }), seeded(2));
    const saved = [{ id: (run.questions[0] as AskedBranchQuestion).phrase, text: '' }];
    expect(availability({ kinds: ['BRANCHES'], list: { ...DEFAULT_LIST, saved: true } }, saved).available).toBe(1);
  });

  it('asks only ayat of the chosen juz', () => {
    const run = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 29, juzTo: 30, length: 10 }), seeded(3));
    expect(run.questions).toHaveLength(10);
    expect(run.questions.flatMap(question => keys(question.tree)).every(key => inJuzRange(key, { from: 29, to: 30 }))).toBe(true);
  });

  it('scores full marks for every leaf typed right, in ordinary spelling', () => {
    let run = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30, length: 5 }), seeded(11));
    for (let i = 0; i < run.questions.length; i++) run = check(typeRight(goTo(run, i)));
    expect(run.questions.map((_, i) => questionState(run, i))).toEqual(run.questions.map(() => 'correct'));
    const { score, total } = soloScore(submit(run));
    expect(score).toBe(total);
  });

  it('counts a run as holding answers once one is typed, until it is sent', () => {
    const fresh = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30, length: 5 }), seeded(11));
    expect(hasAnswers(fresh)).toBe(false);
    const typed = typeRight(goTo(fresh, 3));
    expect(hasAnswers(goTo(typed, 0))).toBe(true);
    expect(hasAnswers(submit(typed))).toBe(false);
  });

  it('gives a point for each right leaf, so one right and one wrong is partly solved', () => {
    let run = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30, leaves: 2, length: 15 }), seeded(5));
    const index = run.questions.findIndex(question => question.asked.length === 2);
    run = typeRight(goTo(run, index));
    run = check(typeAnswer(run, run.questions[index].asked[1], 'كلمة خطأ'));
    expect(questionState(run, index)).toBe('partial');
    expect(soloScore(run).points[index]).toEqual({ earned: 1, total: 2 });
  });

  it('checks a question with nothing typed, showing its answer for nothing (owner, 2026-11-21: «تحقق» is the only way on), and locks it', () => {
    let run = check(startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30 }), seeded(9)));
    expect(questionState(run, 0)).toBe('revealed');
    expect(soloScore(run).points[0].earned).toBe(0);
    expect(typeRight(run)).toBe(run);
  });

  it('grades on submit what was typed but never checked, and leaves untouched questions unanswered', () => {
    let run = typeRight(startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30 }), seeded(13)));
    expect(hasTyped(run)).toBe(true);
    expect(questionState(run, 0)).toBe('pending');
    run = submit(run);
    expect(questionState(run, 0)).toBe('correct');
    expect(questionState(run, 1)).toBe('unanswered');
    expect(soloScore(run).score).toBe((run.questions[0] as AskedBranchQuestion).asked.length);
  });

  it('keeps hints per question until it is checked, also for runs saved before hints', () => {
    const run = startSolo(cleanSolo({ kinds: ['BRANCHES'], list: { ...DEFAULT_LIST, range: { from: 30, to: 30 } }, length: 5 }), seeded(3));
    const old = { ...run, hints: undefined, current: 1 };
    const hinted = setHints(old, { 2: 1 });
    expect(hinted.hints).toEqual([{}, { 2: 1 }, {}, {}, {}]);
    expect(setHints(check(hinted), { 2: 2 }).hints).toEqual(hinted.hints);
  });

  it('mixes which-surah questions with the trees and scores a picked surah as one point', () => {
    const settings = cleanSolo({ kinds: ['BRANCHES', 'SURAH'], list: { ...DEFAULT_LIST, range: { from: 30, to: 30 } }, length: 10 });
    expect(availability(settings, []).available).toBeGreaterThan(availability({ ...settings, kinds: ['BRANCHES'] }, []).available + 400);
    let run = startSolo(settings, seeded(4));
    expect(run.questions.filter(question => !isTree(question))).toHaveLength(5);
    run = goTo(run, run.questions.findIndex(question => !isTree(question)));
    const question = run.questions[run.current];
    expect(hasTyped(run)).toBe(false);
    run = pick(run, question.correctAnswer);
    expect(pick(run, 'other')).toBe(run);
    expect(questionState(run, run.current)).toBe('correct');
    expect(soloScore(submit(run)).points[run.current]).toEqual({ earned: 1, total: 1 });
  });

  it('keeps a draft editable until submission, with revealed, incorrect and unanswered questions separate', () => {
    const run = startSolo(cleanSolo({ kinds: ['SURAH'] }), seeded(4));
    const question = run.questions[0];
    if (isTree(question)) throw Error('expected a choice');
    const pending = draftPick(draftPick(run, 'wrong'), question.correctAnswer);
    expect(questionState(pending, 0)).toBe('pending');
    expect(hasAnswers(pending)).toBe(true);
    expect(blanksOf(pending)).not.toContain(0);
    expect(soloScore(pending).score).toBe(0);
    expect(questionState(draftPick(pending, ''), 0)).toBe('unanswered');
    const revealed = pick(goTo(pending, 1), '');
    expect(questionState(revealed, 1)).toBe('revealed');
    expect(draftPick(revealed, 'wrong')).toBe(revealed);
    const done = submit(pick(goTo(revealed, 2), 'wrong'));
    expect(done.questions.slice(0, 4).map((_, i) => questionState(done, i))).toEqual(['correct', 'revealed', 'incorrect', 'unanswered']);
    expect(soloScore(done).score).toBe(1);
    expect(retryMissed(done).questions).toEqual(run.questions.slice(1));
  });

  it('leads the result with questions, not parts (UX audit fix 3: a 5-question quiz read «٠ من ١٤»)', () => {
    let run = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30, length: 5 }), seeded(11));
    run = check(typeRight(goTo(run, 0)));
    run = submit(check(goTo(run, 1)));
    const { score, total } = soloScore(run);
    const lines = resultLines(run);
    expect(lines.questions).toBe('١ من ٥ أسئلة');
    expect(lines.parts).toHaveLength(1);
    expect(lines.parts[0].startsWith(`${num(score)} من `)).toBe(true);
    expect(total).toBeGreaterThan(run.questions.length);
  });

  it('retries only the questions not fully right, fresh and unanswered', () => {
    let run = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30, length: 5 }), seeded(11));
    run = submit(check(typeRight(goTo(run, 2))));
    expect(missedOf(run)).toEqual([0, 1, 3, 4]);
    const again = retryMissed(run);
    expect(again.questions).toEqual(missedOf(run).map(i => run.questions[i]));
    expect(again.submitted).toBe(false);
    expect(again.questions.map((_, i) => questionState(again, i)).every(state => state === 'unanswered')).toBe(true);
  });

  it('lists as blank only questions neither typed nor checked, so «إرسال» asks only then (UX audit fix 4)', () => {
    let run = startSolo(cleanSolo({ kinds: ['BRANCHES'], juzFrom: 30, juzTo: 30, length: 5 }), seeded(11));
    run = check(goTo(run, 1));
    run = typeRight(goTo(run, 3));
    expect(blanksOf(run)).toEqual([0, 2, 4]);
  });

  it('shows a recited snippet\'s rest before its choices, and counts «نسيتها» as not had', () => {
    let run = startSolo(cleanSolo({ kinds: ['RECITE'], list: { ...DEFAULT_LIST, range: { from: 30, to: 30 } } }), seeded(6));
    expect(run.questions.every(question => !isTree(question) && question.reveal?.length)).toBe(true);
    run = reveal(run);
    expect(run.shown).toEqual([true, false, false, false, false]);
    run = pick(run, '0');
    expect(questionState(run, 0)).toBe('incorrect');
    expect(questionState(submit(run), 1)).toBe('unanswered');
  });
});

describe('kunya questions never come first (guard 9, owner 2026-11-18)', () => {
  it('starts the Tarajim questions of a mixed quiz with another kind than a kunya, whatever the seed', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const run = startSolo(cleanSolo({ kinds: ['TARAJIM_KUNYA', 'TARAJIM_LAQAB', 'TARAJIM_VIRTUE'], length: 6 }), seeded(seed));
      const first = run.questions.find(question => question.family.startsWith('TARAJIM_'));
      expect(first?.family).not.toBe('TARAJIM_KUNYA');
    }
  }, 30_000);
});

describe('party quiz built on the host’s phone', () => {
  it('asks the host’s number of trees, only from the juz the host chose, with the names of their surahs', () => {
    const { questions, surahNames } = partyQuiz({ ...DEFAULT_SETTINGS, juzFrom: 30, juzTo: 30 }, seeded(7));
    expect(questions).toHaveLength(DEFAULT_SETTINGS.length);
    const ayat = questions.flatMap(question => (question as unknown as AskedBranchQuestion).branches.flatMap(branch => branch.ayat.map(ayah => ayah.key)));
    expect(ayat.every(key => inJuzRange(key, { from: 30, to: 30 }))).toBe(true);
    expect(Object.keys(surahNames).map(Number).sort((a, b) => a - b)).toEqual([...new Set(ayat.map(key => Number(key.split(':')[0])))].sort((a, b) => a - b));
  });

  it('fills the longest tree quiz, solo or party, though trees sharing an ayah are skipped', () => {
    const longest = Math.max(...QUIZ_LENGTHS);
    for (const seed of [1, 2, 3]) {
      expect(partyQuiz({ ...DEFAULT_SETTINGS, length: longest }, seeded(seed)).questions).toHaveLength(longest);
      expect(startSolo({ ...DEFAULT_SOLO, length: longest }, seeded(seed)).questions).toHaveLength(longest);
    }
  });

  it('gives a recited ayah every word it hides, so the party can grade what each player writes', () => {
    const { questions } = partyQuiz({ ...DEFAULT_SETTINGS, topics: ['RECITE'], juzFrom: 30, juzTo: 30 }, seeded(3));
    expect(questions.length).toBeGreaterThan(0);
    expect(questions.every(question => Array.isArray((question as { write?: { words?: unknown } }).write?.words))).toBe(true);
  });
});
