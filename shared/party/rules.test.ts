import { describe, expect, it } from 'vitest';
import { act, cleanSettings, lookCounts, createParty, expired, HOST_GRACE_MS, IDLE_MS, leaderboard, LOADING_MS, nextWake, quizQuery, viewFor, type Action, type PartyQuestion, type PartyState } from './rules';
import { PICKS } from '../quiz/choiceKinds';

const choice = (key: string, correctAnswer = 'a'): PartyQuestion => ({ key, correctAnswer, choices: [{ value: 'a', labelArabic: 'أ' }, { value: 'b', labelArabic: 'ب' }] });
const tree: PartyQuestion = {
  key: 'tree', correctAnswer: 'tree', asked: [0, 1],
  tree: { words: ['قال'], ayat: [], children: [{ words: ['رب'], ayat: ['1:1'], children: [] }, { words: ['يا'], ayat: ['1:2'], children: [] }] },
};

function run(state: PartyState, actions: Action[], now = 0) {
  return actions.reduce((current, action) => act(current, action, now).state, state);
}

function lobby(...names: string[]) {
  return run(createParty('123456', 'p0', 'Host', 0), names.map((name, index) => ({ type: 'join', playerId: `p${index}`, name })));
}

function playing(questions: PartyQuestion[] = [choice('q1'), choice('q2')]) {
  return run(lobby('Host', 'Amina', 'Bilal'), [
    { type: 'start', playerId: 'p0', early: true },
    { type: 'loaded', questions, surahNames: {} },
  ]);
}

describe('party lobby', () => {
  it('keeps each player’s answers for final review across questions and reconnects, then clears them for another quiz', () => {
    let state = playing([choice('q1'), tree]);
    expect(viewFor(state, 'p0', 0).review).toBeUndefined();
    state = run(state, [
      { type: 'submit', playerId: 'p0', answer: 'a' },
      { type: 'submit', playerId: 'p1', answer: 'b' },
      { type: 'tick' },
    ], 60_000);
    expect(state.phase).toBe('reveal');
    expect(viewFor(state, 'p0', 60_000).review).toBeUndefined();
    state = run(state, [
      { type: 'next', playerId: 'p0' },
      { type: 'submit', playerId: 'p0', answer: ['رب', 'خطأ'] },
      { type: 'submit', playerId: 'p1', answer: ['رب', 'يا'] },
    ], 60_000);
    state = act(state, { type: 'tick' }, 600_000).state;
    if (state.phase === 'reveal') state = act(state, { type: 'next', playerId: 'p0' }, 600_000).state;
    const restored = JSON.parse(JSON.stringify(state)) as PartyState;
    expect(restored.phase).toBe('final');
    expect(viewFor(restored, 'p0', 600_000).review).toEqual([
      { question: choice('q1'), answer: 'a', result: { earned: 1, total: 1 } },
      { question: tree, answer: ['رب', 'خطأ'], result: { earned: 1, total: 2 } },
    ]);
    expect(viewFor(restored, 'p1', 600_000).review?.map(entry => entry.answer)).toEqual(['b', ['رب', 'يا']]);
    expect(viewFor(restored, 'p2', 600_000).review?.map(entry => entry.answer)).toEqual([null, null]);
    expect(viewFor(restored, 'outsider', 600_000).review).toBeUndefined();
    const again = act(restored, { type: 'again', playerId: 'p0' }, 600_000).state;
    expect(again.history).toEqual([]);
    expect(viewFor(again, 'p0', 600_000).review).toBeUndefined();
  });
  it('keeps names unique, ignoring case and spaces', () => {
    const state = lobby('Host', 'Amina');
    expect(act(state, { type: 'join', playerId: 'p2', name: '  amina ' }, 0).error).toBe('name-taken');
    expect(act(state, { type: 'join', playerId: 'p2', name: '   ' }, 0).error).toBe('name-empty');
  });

  it('lets only the host change settings, and cleans what it sends', () => {
    const state = lobby('Host', 'Amina');
    expect(act(state, { type: 'settings', playerId: 'p1', settings: { length: 10 } }, 0).error).toBe('not-host');
    const next = act(state, { type: 'settings', playerId: 'p0', settings: { length: 7, seconds: 30, juzFrom: 29, juzTo: 3 } }, 0).state;
    expect(next.settings).toMatchObject({ length: 5, seconds: 30, juzFrom: 3, juzTo: 29 });
  });

  it('asks the host to confirm a start before every player is ready', () => {
    const state = lobby('Host', 'Amina', 'Bilal');
    expect(act(state, { type: 'start', playerId: 'p0' }, 0).error).toBe('not-ready');
    const ready = run(state, [{ type: 'ready', playerId: 'p1', ready: true }, { type: 'ready', playerId: 'p2', ready: true }]);
    expect(act(ready, { type: 'start', playerId: 'p0' }, 0).state.phase).toBe('loading');
    expect(act(state, { type: 'start', playerId: 'p0', early: true }, 0).state.phase).toBe('loading');
    expect(act(state, { type: 'start', playerId: 'p1', early: true }, 0).error).toBe('not-host');
  });

  it('asks the questions the host’s phone sent with its start at once, with no website to ask', () => {
    const state = act(lobby('Host', 'Amina'), { type: 'start', playerId: 'p0', early: true, questions: [choice('q1'), choice('q2')], surahNames: { 2: 'البقرة' } }, 0).state;
    expect(state).toMatchObject({ phase: 'question', current: 0, surahNames: { 2: 'البقرة' } });
    expect(state.questions.map(question => question.key)).toEqual(['q1', 'q2']);
  });

  it('lets the host remove a player in the lobby only', () => {
    const state = lobby('Host', 'Amina');
    expect(act(state, { type: 'remove', playerId: 'p0', target: 'p1' }, 0).state.players.map(player => player.name)).toEqual(['Host']);
    expect(act(playing(), { type: 'remove', playerId: 'p0', target: 'p1' }, 0).error).toBe('wrong-phase');
  });

  it('returns to the lobby with the error when the questions fail to load', () => {
    const state = run(lobby('Host', 'Amina'), [{ type: 'ready', playerId: 'p1', ready: true }, { type: 'start', playerId: 'p0' }, { type: 'failed', error: 'Not enough approved questions' }]);
    expect(state).toMatchObject({ phase: 'lobby', error: 'Not enough approved questions' });
    expect(state.players.every(player => !player.ready)).toBe(true);
  });
});

describe('party lobby, continued', () => {
  it('keeps a removed device out', () => {
    const state = act(lobby('Host', 'Amina'), { type: 'remove', playerId: 'p0', target: 'p1' }, 0).state;
    expect(act(state, { type: 'join', playerId: 'p1', name: 'Amina 2' }, 0).error).toBe('removed');
  });

  it('gives up on questions that never arrive', () => {
    const state = act(lobby('Host'), { type: 'start', playerId: 'p0' }, 0).state;
    expect(nextWake(state)).toBe(LOADING_MS);
    expect(act(state, { type: 'tick' }, LOADING_MS)).toMatchObject({ state: { phase: 'lobby', error: 'Failed to build the quiz' } });
  });

  it('changes nothing, not even the idle clock, for a no-op', () => {
    const state = lobby('Host', 'Amina');
    expect(act(state, { type: 'tick' }, 5).state).toBe(state);
    expect(act(state, { type: 'ready', playerId: 'p1', ready: false }, 5).state).toBe(state);
    expect(act(state, { type: 'start', playerId: 'p1' }, 5).state).toBe(state);
  });

  it('hands the party on when its creator never connects', () => {
    let state = createParty('1', 'p0', 'Host', 0);
    state = act(state, { type: 'join', playerId: 'p1', name: 'Amina' }, 1000).state;
    expect(state.hostAwaySince).toBe(0);
    expect(act(state, { type: 'tick' }, HOST_GRACE_MS).state.hostId).toBe('p1');
  });
});

describe('party questions', () => {
  it('closes the party to new players once it starts, but lets a dropped device back in', () => {
    const state = act(playing(), { type: 'disconnect', playerId: 'p1' }, 0).state;
    expect(act(state, { type: 'join', playerId: 'p9', name: 'Late' }, 0).error).toBe('started');
    const back = act(state, { type: 'join', playerId: 'p1', name: 'Other name' }, 0).state;
    expect(back.players[1]).toMatchObject({ name: 'Amina', connected: true });
  });

  it('lets a dropped player back in under their own name even if it is now taken', () => {
    let state = act(playing(), { type: 'disconnect', playerId: 'p1' }, 0).state;
    expect(state.players[1].connected).toBe(false);
    expect(act(state, { type: 'disconnect', playerId: 'p1' }, 0).state).toBe(state);
    state = act(state, { type: 'join', playerId: 'p1', name: 'Bilal' }, 0).state;
    expect(state.players.map(player => player.name)).toEqual(['Host', 'Amina', 'Bilal']);
    expect(state.players[1].connected).toBe(true);
  });

  it('reveals only when every player has answered', () => {
    let state = playing();
    state = run(state, [{ type: 'submit', playerId: 'p0', answer: 'a' }, { type: 'submit', playerId: 'p1', answer: 'b' }]);
    expect(state.phase).toBe('question');
    state = act(state, { type: 'submit', playerId: 'p2', answer: 'a' }, 0).state;
    expect(state.phase).toBe('reveal');
    expect(state.players.map(player => player.score)).toEqual([10, 0, 10]);
  });

  it('gives half the points to a right answer after looking it up, and keeps who looked hidden until the reveal', () => {
    let state = run(playing(), [{ type: 'look', playerId: 'p0' }, { type: 'look', playerId: 'p1' }, { type: 'submit', playerId: 'p0', answer: 'a' }]);
    expect(viewFor(state, 'p0', 0).looked).toBe(true);
    expect(viewFor(state, 'p2', 0).looked).toBe(false);
    expect(viewFor(state, 'p2', 0).players.map(player => player.looked)).toEqual([null, null, null]);
    state = run(state, [{ type: 'submit', playerId: 'p2', answer: 'a' }, { type: 'look', playerId: 'p2' }, { type: 'submit', playerId: 'p1', answer: 'b' }]);
    expect(state.phase).toBe('reveal');
    expect(state.players.map(player => player.score)).toEqual([5, 0, 10]);
    const view = viewFor(state, 'p2', 0);
    expect(view.players.map(player => [player.earned, player.looked])).toEqual([[5, true], [0, true], [10, false]]);
    state = run(state, [{ type: 'next', playerId: 'p0' }, { type: 'submit', playerId: 'p0', answer: 'a' }]);
    expect(viewFor(state, 'p0', 0).looked).toBe(false);
  });

  it('scores a question of several right choices per choice, ten in all, and keeps which are right hidden until the reveal', () => {
    const several: PartyQuestion = { key: 'names', correctAnswer: `a${PICKS}b`, correctAnswers: ['a', 'b'], choices: ['a', 'b', 'c', 'd'].map(value => ({ value, labelArabic: value })) };
    let state = playing([several]);
    expect(viewFor(state, 'p1', 0).question?.correctAnswers).toEqual([]);
    state = run(state, [
      { type: 'submit', playerId: 'p0', answer: `a${PICKS}b` },
      { type: 'submit', playerId: 'p1', answer: ['a'] },
      { type: 'submit', playerId: 'p2', answer: ['a', 'c'] },
    ]);
    expect(state.players.map(player => player.score)).toEqual([10, 5, 0]);
    expect(viewFor(state, 'p1', 0).question?.correctAnswers).toEqual(['a', 'b']);
  });

  it('counts leaving the room as a look exactly when a look would still cost the player', () => {
    const states = [playing(), run(playing(), [{ type: 'look', playerId: 'p1' }, { type: 'submit', playerId: 'p2', answer: 'a' }])];
    states.push(run(states[1], [{ type: 'submit', playerId: 'p0', answer: 'a' }, { type: 'submit', playerId: 'p1', answer: 'a' }]));
    const players = ['p0', 'p1', 'p2'];
    for (const state of states) {
      for (const playerId of players) expect(lookCounts(viewFor(state, playerId, 0)), `${state.phase} ${playerId}`).toBe(act(state, { type: 'look', playerId }, 0).state !== state);
    }
    expect(states.flatMap(state => players.map(playerId => lookCounts(viewFor(state, playerId, 0))))).toContain(true);
    expect(states.flatMap(state => players.map(playerId => lookCounts(viewFor(state, playerId, 0))))).toContain(false);
  });

  it('keeps what a look points at hidden until the reveal', () => {
    const look = { view: 'ties', slug: 'b', mark: 'a' };
    const state = playing([{ ...choice('q1'), look }]);
    expect(JSON.parse(JSON.stringify(viewFor(state, 'p1', 0).question?.look))).toStrictEqual({ view: 'ties', slug: 'b' });
    const revealed = run(state, ['p0', 'p1', 'p2'].map(playerId => ({ type: 'submit', playerId, answer: 'b' }) as Action));
    expect(viewFor(revealed, 'p1', 0).question?.look).toEqual(look);
  });

  it('keeps the first answer a player sends', () => {
    const state = run(playing(), [{ type: 'submit', playerId: 'p1', answer: 'b' }, { type: 'submit', playerId: 'p1', answer: 'a' }]);
    expect(state.answers.p1).toBe('b');
  });

  it('reveals when the timer runs out, scoring nothing for a missing answer', () => {
    const state = act(playing(), { type: 'submit', playerId: 'p0', answer: 'a' }, 0).state;
    const deadline = state.deadline!;
    expect(deadline).toBe(60_000);
    expect(act(state, { type: 'tick' }, deadline - 1).state.phase).toBe('question');
    const revealed = act(state, { type: 'tick' }, deadline).state;
    expect(revealed.phase).toBe('reveal');
    expect(revealed.results).toEqual({ p0: { earned: 1, total: 1 }, p1: { earned: 0, total: 1 }, p2: { earned: 0, total: 1 } });
  });

  it('scores a tree question ten points per asked leaf, on the longer timer', () => {
    let state = playing([tree]);
    expect(state.deadline).toBe(180_000);
    state = run(state, [
      { type: 'submit', playerId: 'p0', answer: ['رب', 'يا'] },
      { type: 'submit', playerId: 'p1', answer: ['رب', 'لا'] },
      { type: 'submit', playerId: 'p2', answer: ['', ''] },
    ]);
    expect(state.players.map(player => player.score)).toEqual([20, 10, 0]);
  });

  it('scores a compare question ten points per blank, on the longer timer', () => {
    const compare: PartyQuestion = { key: 'compare', correctAnswer: 'ويعبدون … ينفعهم ولا يضرهم', choices: [], compare: {
      card: '21:66|25:55', shown: { key: '21:66', words: ['قال', 'أفتعبدون', 'من', 'دون', 'الله'], tones: [] },
      asked: { key: '25:55', words: ['ويعبدون', 'من', 'دون', 'الله', 'ينفعهم', 'ولا', 'يضرهم'], tones: [] }, blanks: [[0, 1], [4, 7]] } };
    let state = playing([compare]);
    expect(state.deadline).toBe(180_000);
    state = run(state, [
      { type: 'submit', playerId: 'p0', answer: ['ويعبدون', 'ينفعهم ولا'] },
      { type: 'submit', playerId: 'p1', answer: ['ويعبدون', 'ينفعكم شيئا'] },
      { type: 'submit', playerId: 'p2', answer: ['', ''] },
    ]);
    expect(state.players.map(player => player.score)).toEqual([20, 10, 0]);
  });

  it('moves on only when the host taps next, then ends on the final leaderboard', () => {
    let state = run(playing(), ['p0', 'p1', 'p2'].map(playerId => ({ type: 'submit', playerId, answer: 'a' }) as Action));
    expect(act(state, { type: 'next', playerId: 'p1' }, 0).error).toBe('not-host');
    state = act(state, { type: 'next', playerId: 'p0' }, 5).state;
    expect(state).toMatchObject({ phase: 'question', current: 1, answers: {}, deadline: 60_005 });
    state = run(state, ['p0', 'p1', 'p2'].map(playerId => ({ type: 'submit', playerId, answer: 'b' }) as Action));
    state = act(state, { type: 'next', playerId: 'p0' }, 0).state;
    expect(state.phase).toBe('final');
    const again = act(state, { type: 'again', playerId: 'p0' }, 0).state;
    expect(again.phase).toBe('lobby');
    expect(again.players.map(player => player.score)).toEqual([0, 0, 0]);
  });

  it('does not wait for a player who leaves mid-question', () => {
    const state = run(playing(), [{ type: 'submit', playerId: 'p0', answer: 'a' }, { type: 'submit', playerId: 'p1', answer: 'a' }, { type: 'leave', playerId: 'p2' }]);
    expect(state.phase).toBe('reveal');
  });
});

describe('party host', () => {
  it('passes to the next player who joined when the host leaves', () => {
    const state = act(lobby('Host', 'Amina', 'Bilal'), { type: 'leave', playerId: 'p0' }, 0).state;
    expect(state.hostId).toBe('p1');
  });

  it('passes to the next joiner even when they are away, and on again if they stay away', () => {
    let state = run(lobby('Host', 'Amina', 'Bilal'), [{ type: 'disconnect', playerId: 'p1' }]);
    state = act(state, { type: 'leave', playerId: 'p0' }, 1000).state;
    expect(state).toMatchObject({ hostId: 'p2', hostAwaySince: null });
    state = run(lobby('Host', 'Amina', 'Bilal'), [{ type: 'disconnect', playerId: 'p1' }, { type: 'disconnect', playerId: 'p2' }]);
    state = act(state, { type: 'leave', playerId: 'p0' }, 1000).state;
    expect(state).toMatchObject({ hostId: 'p1', hostAwaySince: 1000 });
    state = act(state, { type: 'join', playerId: 'p2', name: 'Bilal' }, 2000).state;
    expect(act(state, { type: 'tick' }, 1000 + HOST_GRACE_MS).state.hostId).toBe('p2');
  });

  it('passes on when the host stays disconnected past the grace period', () => {
    const state = act(playing(), { type: 'disconnect', playerId: 'p0' }, 1000).state;
    expect(nextWake(state)).toBe(1000 + HOST_GRACE_MS);
    expect(act(state, { type: 'tick' }, 1000 + HOST_GRACE_MS - 1).state.hostId).toBe('p0');
    expect(act(state, { type: 'tick' }, 1000 + HOST_GRACE_MS).state.hostId).toBe('p1');
    const back = act(state, { type: 'join', playerId: 'p0', name: 'Host' }, 2000).state;
    expect(act(back, { type: 'tick' }, 1000 + HOST_GRACE_MS).state.hostId).toBe('p0');
  });
});

describe('party view', () => {
  it('hides the correct choice and its source until the reveal', () => {
    const state = playing([{ ...choice('q1'), evidence: { reference: { excerpt: 'x' } } }]);
    expect(viewFor(state, 'p1', 0).question).toMatchObject({ correctAnswer: '', evidence: undefined });
    const revealed = run(state, ['p0', 'p1', 'p2'].map(playerId => ({ type: 'submit', playerId, answer: 'b' }) as Action));
    const view = viewFor(revealed, 'p1', 0);
    expect(view.question?.correctAnswer).toBe('a');
    expect(view.result).toEqual({ earned: 0, total: 1 });
  });

  it('shows who has submitted but not what they answered', () => {
    const view = viewFor(act(playing(), { type: 'submit', playerId: 'p2', answer: 'a' }, 0).state, 'p1', 0);
    expect(view.players.map(player => player.submitted)).toEqual([false, false, true]);
    expect(view.answer).toBeNull();
  });
});

describe('party helpers', () => {
  it('accepts difficulty ten and rejects values outside the range', () => {
    expect(cleanSettings({ leaves: 10 }).leaves).toBe(10);
    expect(cleanSettings({ leaves: 11 }).leaves).toBe(3);
  });
  it('builds the solo quiz query from the settings', () => {
    expect(quizQuery(cleanSettings({ topics: ['BRANCHES', 'PEOPLE'], length: 10, juzFrom: 28, juzTo: 30, leaves: 4 }))).toBe('topic=BRANCHES&topic=PEOPLE&length=10&juzFrom=28&juzTo=30&leaves=4');
    expect(quizQuery(cleanSettings({ topics: ['PERSON_CIRCLE'], person: 'ali' }))).toBe('topic=PERSON_CIRCLE&length=5&person=ali');
    expect(quizQuery(cleanSettings({ topics: ['BRANCHES'], difficulty: 'hard' }))).toBe('topic=BRANCHES&length=5&difficulty=hard&leaves=3');
    expect(cleanSettings({ difficulty: 'nope' as never }).difficulty).toBe('medium');
  });

  it('asks which surah over the range and keeps the surah hidden until the reveal', () => {
    expect(quizQuery(cleanSettings({ topics: ['SURAH'], juzFrom: 30, juzTo: 30 }))).toBe('topic=SURAH&length=5&juzFrom=30&juzTo=30&leaves=3');
    const asked = { ...choice('SURAH:2:34', '2'), ayahKey: '2:34', alike: { 17: { key: '17:61', words: [] } } };
    let state = playing([asked, choice('q2')]);
    expect(viewFor(state, 'p1', 0).question).toMatchObject({ key: 'q0', correctAnswer: '', ayahKey: undefined, alike: undefined });
    state = run(state, ['p0', 'p1', 'p2'].map(playerId => ({ type: 'submit', playerId, answer: 'b' }) as Action));
    expect(viewFor(state, 'p1', 0).question).toMatchObject({ key: 'SURAH:2:34', correctAnswer: '2', ayahKey: '2:34' });
  });

  it('asks recited ayat with the host\'s pen, grades the words written, and keeps the words hidden until the reveal', () => {
    const settings = cleanSettings({ topics: ['SURAH', 'RECITE', 'ENDS'], pen: 'ends' });
    expect(settings.topics).toEqual(['SURAH', 'RECITE', 'ENDS']);
    expect(cleanSettings({ pen: 'nope' as never }).pen).toBe('whole');
    expect(quizQuery(settings)).toBe('topic=SURAH&topic=RECITE&topic=ENDS&length=5&leaves=3&pen=ends');
    const words = ['قُلۡ', 'هُوَ', 'ٱللَّهُ', 'أَحَدٌ'];
    const written = { ...choice('ENDS:112:1', '1'), ayahKey: '112:1', page: { shows: 0, recite: true }, reveal: ['x'], write: { words, asked: [0, 1, 2, 3] } };
    let state = playing([written, choice('q2')]);
    expect(viewFor(state, 'p1', 0).question).toMatchObject({ key: 'q0', ayahKey: '112:1', write: { asked: [0, 1, 2, 3] }, reveal: undefined });
    expect((viewFor(state, 'p1', 0).question?.write as { words?: string[] }).words).toBeUndefined();
    state = run(state, [
      { type: 'submit', playerId: 'p0', answer: ['قل', 'هو', 'الله', 'احد'] },
      { type: 'submit', playerId: 'p1', answer: ['قل', 'هي', '', 'احد'] },
      { type: 'submit', playerId: 'p2', answer: [] },
    ] as Action[]);
    expect(state.results).toMatchObject({ p0: { earned: 4, total: 4 }, p1: { earned: 2, total: 4 }, p2: { earned: 0, total: 4 } });
    expect((viewFor(state, 'p1', 0).question?.write as { words?: string[] }).words).toEqual(words);
  });

  it('expires an idle party', () => {
    const state = createParty('1', 'p0', 'Host', 0);
    expect(expired(state, IDLE_MS - 1)).toBe(false);
    expect(expired(state, IDLE_MS)).toBe(true);
  });

  it('ranks the leaderboard by score, then name', () => {
    expect(leaderboard([{ name: 'b', score: 1 }, { name: 'a', score: 1 }, { name: 'c', score: 2 }]).map(player => player.name)).toEqual(['c', 'a', 'b']);
  });
  it('grades a recited ayah on what was written when the time runs out', () => {
    const write = { asked: [0, 1, 2, 3], words: ['قُلۡ', 'هُوَ', 'ٱللَّهُ', 'أَحَدٌ'] };
    const recited = { key: 'ENDS:112:1', correctAnswer: '1', promptArabic: 'سمّع', choices: [], ayahKey: '112:1', write } as unknown as PartyQuestion;
    let state = createParty('123456', 'p0', 'Host', 0);
    state = act(state, { type: 'start', playerId: 'p0', early: true }, 0).state;
    state = act(state, { type: 'loaded', questions: [recited], surahNames: {} }, 0).state;
    state = act(state, { type: 'draft', playerId: 'p0', answer: ['قل', 'هو'] }, 1).state;
    expect(state.phase).toBe('question');
    state = act(state, { type: 'tick' }, state.deadline!).state;
    expect(state.results.p0).toEqual({ earned: 2, total: 4 });
    expect(viewFor(state, 'p0', state.deadline ?? 0).answer).toEqual(['قل', 'هو']);
  });
});
