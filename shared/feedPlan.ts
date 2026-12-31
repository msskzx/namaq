import { DRAWN_KINDS, type FeedCardKind, type Interest } from './interests';
import type { FeedQuizKind } from './quiz/feedQuiz';

export const RECALL = 'recall';
export type SlotKind = FeedCardKind | FeedQuizKind | typeof RECALL;
export type FeedSlot = { interest: string; kind: SlotKind; quiz: boolean; seed?: number; surprise?: true };
export type LastShown = Readonly<Record<string, number>>;
export type DueQuestion = { kind: string; seed: number };
export type FeedPlan = { day: number; shown?: LastShown; due?: readonly DueQuestion[]; others?: readonly Interest[]; recall?: boolean };

export function shuffled<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  let state = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 2 ** 32) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const turnOf = (interest: Interest) => interest.shares ?? interest.id;

export function feedRounds(interests: readonly Interest[], count: number, { day, shown = {}, due = [], others = [], recall = false }: FeedPlan): FeedSlot[][] {
  const last = new Map<string, number>(Object.entries(shown));
  let turn = Math.max(0, ...last.values());
  const lastOf = (kinds: readonly string[]) => Math.max(-1, ...kinds.map(kind => last.get(kind) ?? -1));
  const waitedLongest = <T>(list: readonly T[], ...ages: ((item: T) => number)[]) =>
    [...list].sort((a, b) => ages.map(age => age(a) - age(b)).find(Boolean) ?? 0)[0];

  const seeded = (list: readonly Interest[]) => shuffled(list, day).map(interest => ({
    ...interest, cards: shuffled(interest.cards, day), quizzes: shuffled(interest.quizzes, day),
  })).filter(interest => interest.cards.length + interest.quizzes.length);
  const mine = seeded(interests);
  const theirs = seeded(others);
  const queue = due.flatMap(question => {
    const interest = mine.find(each => (each.quizzes as readonly string[]).includes(question.kind));
    return interest ? [{ interest, kind: question.kind as FeedQuizKind, seed: question.seed }] : [];
  });

  const put = (round: FeedSlot[], slot: FeedSlot) => {
    last.set(slot.kind, ++turn);
    round.push(slot);
  };
  const nextOf = (interest: Interest, quiz: boolean): FeedSlot => {
    const drawn = interest.cards.filter(kind => DRAWN_KINDS.includes(kind));
    const text = interest.cards.filter(kind => !DRAWN_KINDS.includes(kind));
    const kinds: readonly SlotKind[] = quiz ? interest.quizzes : waitedLongest([drawn, text].filter(list => list.length), lastOf);
    return { interest: interest.id, kind: waitedLongest(kinds, kind => lastOf([kind])), quiz };
  };

  let before: FeedSlot | undefined;
  let recallWaits = recall;
  return Array.from({ length: count }, () => {
    const round: FeedSlot[] = [];
    const waitedLongestOf = (list: readonly Interest[]): Interest | undefined => waitedLongest(list, interest => lastOf([...interest.cards, ...interest.quizzes]));
    let waiting = mine.filter(interest => waitedLongestOf(mine.filter(each => turnOf(each) === turnOf(interest))) === interest);
    let surprise = waitedLongestOf(theirs);
    const middle = Math.ceil(mine.length / 2);
    const askable = (left: readonly Interest[]) => left.filter(each => !each.cards.length).length <= left.filter(each => each.cards.length).length;

    while (waiting.length || surprise) {
      const quizNow = !!before && !before.quiz;
      const apart = (interest: { id: string }) => interest.id !== before?.interest;
      const without = (interest: Interest) => waiting.filter(each => turnOf(each) !== turnOf(interest));

      const placeable = (interest: Interest) => interest.cards.length > 0 || (!before?.quiz && askable(waiting));
      const ready = quizNow ? queue.find(question => apart(question.interest) && askable(without(question.interest))) : undefined;
      if (recallWaits && quizNow && askable(waiting)) {
        recallWaits = false;
        put(round, { interest: RECALL, kind: RECALL, quiz: true });
      } else if (ready) {
        queue.splice(queue.indexOf(ready), 1);
        waiting = without(ready.interest);
        put(round, { interest: ready.interest.id, kind: ready.kind, quiz: true, seed: ready.seed });
      } else if (surprise && (!waiting.length || (round.length >= middle && placeable(surprise)))) {
        surprise = placeable(surprise) ? surprise : waitedLongestOf(theirs.filter(placeable)) ?? surprise;
        const quiz = !surprise.cards.length || (quizNow && surprise.quizzes.length > 0 && askable(waiting) && lastOf(surprise.quizzes) < lastOf(surprise.cards));
        put(round, { ...nextOf(surprise, quiz), surprise: true });
        surprise = undefined;
      } else {
        const free = waiting.some(apart) ? waiting.filter(apart) : waiting;
        const quizzes = quizNow ? free.filter(each => each.quizzes.length && askable(without(each))) : [];
        const cards = free.filter(each => each.cards.length);
        const quiz = quizzes.length > 0 || !cards.length;
        const pool = quizzes.length ? quizzes : cards.length ? cards : free;
        const half = (interest: Interest): readonly string[] => (quiz ? interest.quizzes : interest.cards);
        const next = waitedLongest(pool, each => lastOf(half(each)), each => lastOf([...each.cards, ...each.quizzes]));
        waiting = without(next);
        put(round, nextOf(next, quiz));
      }
      before = round.at(-1);
    }
    return round;
  });
}

export const VIRTUE_AFTER = 3;

export function virtuePlace(round: readonly Pick<FeedSlot, 'interest'>[]): number {
  for (let at = VIRTUE_AFTER; at < round.length; at++) if (round[at - 1].interest !== 'hadith' && round[at].interest !== 'hadith') return at;
  return round.length;
}
