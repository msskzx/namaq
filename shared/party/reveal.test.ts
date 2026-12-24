// see docs/plans/guard-proposals.md
import { describe, expect, it } from 'vitest';
import { act, createParty, viewFor, type Action, type PartyQuestion, type PartyState } from './rules';
import { CHOICE_KINDS } from '../quiz/kinds';
import { seededRandom } from '../quiz/feedQuiz';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { branchQuestionPool, branchQuiz } from '../quiz/branchQuestions';
import { ayahEnds } from '../quiz/pageKinds';
import { writeAsk } from '../quiz/writeAsk';
import { bookText, savedBookText, UNPLACED, type Passage } from '../bookText';

const SHOWN: Record<string, string> = {
  key: 'replaced by the question\'s place in the party',
  family: 'the kind, named on the screen',
  promptArabic: 'the question itself (giveaway.test.ts checks it)',
  promptWords: 'the book\'s own words the question opens with, the same words as promptArabic; sent without its place in the book (a bab\'s place is its kitab, the answer)',
  choices: 'the offered choices',
  choiceWords: 'each offered choice as the book\'s own words, the same words as its label; sent without its place in the book',
  correctAnswer: 'sent empty',
  correctAnswers: 'sent empty on a question with several right choices: it only tells the screen to draw ticks',
  order: 'sent empty on a question that puts its choices in order: it only tells the screen to draw the rows to drag',
  tray: 'that the order is filled in boxes from a tray, not dragged',
  quran: 'the Quran words shown under the prompt',
  number: 'the ayah number shown after its words',
  page: 'how the mushaf page is drawn; it names no surah',
  ways: 'the readings of the asked word and which one is asked; the ayah\'s place, which would look the readers up, comes only at the reveal',
  reveal: 'a recited snippet\'s rest, which the reader opens and grades himself',
  drawing: 'the two people the prompt names, or the years of the offered choices',
  map: 'which of the atlas\'s layers the pins are drawn on; it names no place',
  marked: 'the word the question asks about, marked on screen',
  look: 'the look-up view, its mark removed',
  passage: 'the book text the question asks about',
  passageWords: 'the same book text as the book\'s own words, cut where the question hides a word; sent without its place in the book',
  boxes: 'the chain shown over the choices, the asked box «؟»',
  nasabLine: 'the nasab read as a line, the words before and after the asked box, never the box itself',
  quranChoices: 'how the choices are drawn',
  terms: 'the term each choice names, for every choice alike',
  compare: 'KNOWN: asked words include the blanks',
  write: 'only which words are asked; the words wait (viewFor)',
  ayahKey: 'only on a written ayah, which names its place in the question',
};

const TREE_KNOWN = new Set(['tree', 'asked', 'phrase', 'level', 'variants', 'prefixes', 'branches']);
const UNSHOWN = ['key', 'compare', 'write', 'ayahKey', 'reveal'];

const run = (state: PartyState, actions: Action[]) => actions.reduce((current, action) => act(current, action, 0).state, state);
const asked = (question: PartyQuestion) => run(createParty('123456', 'p0', 'Host', 0), [
  { type: 'join', playerId: 'p0', name: 'Host' },
  { type: 'join', playerId: 'p1', name: 'Amina' },
  { type: 'start', playerId: 'p0', early: true },
  { type: 'loaded', questions: [question], surahNames: {} },
]);

const kinds: { name: string; questions: unknown[] }[] = [
  ...CHOICE_KINDS.map(kind => ({ name: kind.name, questions: kind.questions({ range: null, filters: {} }, 'medium', seededRandom(5)) })),
  { name: 'trees', questions: branchQuiz(branchQuestionPool((corpus as { ayat: BranchAyah[] }).ayat, null), 10, 3, seededRandom(5)) },
  { name: 'written ayat', questions: ayahEnds.questions({ range: null, filters: { surahs: '112' } }, 'easy', seededRandom(5))
    .map(question => ({ ...question, write: writeAsk(question.ayahKey!, question.page!, 'whole') ?? undefined })) },
];

describe('a party phone gets nothing that answers the question before the reveal', () => {
  for (const { name, questions } of kinds) {
    it(name, () => {
      expect(questions.length).toBeGreaterThan(0);
      for (const question of questions as unknown as PartyQuestion[]) {
        const view = viewFor(asked(question), 'p1', 0).question!;
        const sent = Object.entries(view).filter(([, value]) => value !== undefined).map(([field]) => field);
        expect(sent.filter(field => !(field in SHOWN) && !(view.tree && TREE_KNOWN.has(field))), question.key).toEqual([]);
        expect(view.correctAnswer).toBe('');
        if (view.correctAnswers) expect(view.correctAnswers).toEqual([]);
        expect(view.key).not.toBe(question.key);
        expect((view.look as { mark?: unknown } | undefined)?.mark).toBeUndefined();
        const ways = (view as { ways?: { key?: string; at?: number } }).ways;
        if (ways) expect([ways.key, ways.at], question.key).toEqual([undefined, undefined]);
        if (view.ayahKey !== undefined) expect(view.write, question.key).toBeDefined();
        const label = (question.choices as { value: string; labelArabic: string }[] | undefined)?.find(choice => choice.value === question.correctAnswer)?.labelArabic;
        const unshown = JSON.stringify(UNSHOWN.map(field => (view as Record<string, unknown>)[field]));
        if (label) expect(unshown.includes(label), `${question.key} names «${label}»`).toBe(false);
        expect(passages(view).filter(each => each.at !== UNPLACED).map(each => `${each.book} ${each.at}`), `${question.key} sends a book place before the reveal`).toEqual([]);
      }
    });
  }
});

const passages = (value: unknown): Passage[] => (Array.isArray(value) ? value.flatMap(passages)
  : value && typeof value === 'object' ? ('book' in value && 'at' in value && 'text' in value ? [value as Passage] : Object.values(value).flatMap(passages)) : []);

describe("a party phone gets the book's words as the host's phone built them, through the server's JSON", () => {
  for (const { name, questions } of kinds) {
    it(name, () => {
      for (const question of questions as unknown as PartyQuestion[]) {
        const state = JSON.parse(JSON.stringify(asked(question))) as PartyState;
        for (const phase of ['question', 'reveal'] as const) {
          const sent = viewFor({ ...state, phase }, 'p1', 0).question;
          const here = viewFor({ ...asked(question), phase }, 'p1', 0).question;
          const got = JSON.parse(JSON.stringify(sent), savedBookText);
          expect(passages(got).map(each => [each.book, each.at, bookText(each.text), !!each.cut]), `${question.key} ${phase}`)
            .toEqual(passages(here).map(each => [each.book, each.at, bookText(each.text), !!each.cut]));
        }
      }
    });
  }
});
