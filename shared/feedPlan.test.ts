import { describe, expect, it } from 'vitest';
import { forPhone } from '../mobile/src/lib/later';
import { feedRounds, RECALL, turnOf, virtuePlace, type FeedSlot } from './feedPlan';
import { DRAWN_KINDS, FIRST_ITEMS, INTERESTS, narrowedInterests, onWebsite, PHONE_ONLY_KINDS, type FeedCardKind, type Interest } from './interests';

const all = INTERESTS;
const firstPicks = narrowedInterests(FIRST_ITEMS);
const some = INTERESTS.filter(interest => ['tafsir', 'hadith', 'tajwid'].includes(interest.id));
const days = Array.from({ length: 10 }, (_, day) => day);
const questionKinds = (slots: readonly FeedSlot[]) => new Set(slots.filter(slot => slot.quiz).map(slot => slot.kind));
const cardKinds = (slots: readonly FeedSlot[]) => new Set(slots.filter(slot => !slot.quiz).map(slot => slot.kind));

describe('the feed\'s rounds', () => {
  it('give every turn one card a round with a kind of its interest, and the same rounds all day', () => {
    for (const list of [all, some]) {
      const rounds = feedRounds(list, 6, { day: 9 });
      expect(feedRounds(list, 6, { day: 9 })).toEqual(rounds);
      for (const round of rounds) {
        const turns = round.map(slot => turnOf(list.find(item => item.id === slot.interest)!));
        expect(turns.sort()).toEqual([...new Set(list.map(turnOf))].sort());
        for (const slot of round) {
          const interest = list.find(item => item.id === slot.interest)!;
          expect((slot.quiz ? interest.quizzes : interest.cards) as readonly string[]).toContain(slot.kind);
        }
      }
    }
  });

  it('deal the categories split out of another no more cards than the one they came from', () => {
    const split = all.filter(interest => interest.shares);
    expect(split.length).toBeGreaterThan(0);
    for (const interest of split) expect(all.find(each => each.id === interest.shares)?.section, interest.id).toBe(interest.section);
    const whole = firstPicks.filter(interest => !interest.shares);
    for (const day of days) expect(feedRounds(firstPicks, 4, { day }).flat()).toHaveLength(feedRounds(whole, 4, { day }).flat().length);
  });

  it('keep the cards already on the page when more rounds load', () => {
    const plan = { day: 3, others: all.filter(interest => !some.includes(interest)), due: [{ kind: some[0].quizzes[0], seed: 5 }] };
    expect(feedRounds(some, 6, plan).slice(0, 2)).toEqual(feedRounds(some, 2, plan));
  });

  it('never put two questions side by side, nor one interest twice in a row', () => {
    const phone = (list: readonly Interest[]) => list.map(forPhone);
    const alone = all.map(interest => [interest]);
    for (const list of [all, firstPicks, some, ...alone]) for (const day of days) for (const others of [[], all.filter(interest => !list.some(own => own.id === interest.id))]) {
      if (list.length + others.length < 2) continue;
      const slots = feedRounds(phone(list), 5, { day, others: phone(others) }).flat();
      slots.slice(1).forEach((slot, i) => {
        expect(slot.quiz && slots[i].quiz).toBe(false);
        expect(slot.interest).not.toBe(slots[i].interest);
      });
    }
  });

  it('give an interest\'s drawings and text cards in turn', () => {
    const mixed = all.filter(each => each.cards.some(kind => DRAWN_KINDS.includes(kind)) && each.cards.some(kind => !DRAWN_KINDS.includes(kind)));
    expect(mixed.length).toBeGreaterThan(0);
    for (const interest of mixed) {
      const drawn = feedRounds([interest], 12, { day: 1 }).flat().filter(slot => !slot.quiz).map(slot => DRAWN_KINDS.includes(slot.kind as FeedCardKind));
      drawn.slice(1).forEach((is, i) => expect(is, interest.id).not.toBe(drawn[i]));
    }
  });

  it('deal the website none of the cards only the phone draws', () => {
    const dealt = cardKinds(feedRounds(all.map(onWebsite), 40, { day: 3 }).flat());
    expect(dealt.size).toBeGreaterThan(0);
    expect(PHONE_ONLY_KINDS.filter(kind => dealt.has(kind))).toEqual([]);
  });

  it('add one surprise a round from an interest not picked, and none without one', () => {
    const others = all.filter(interest => !some.includes(interest));
    for (const round of feedRounds(some, 4, { day: 5, others })) {
      const surprises = round.filter(slot => slot.surprise);
      expect(surprises).toHaveLength(1);
      expect(others.map(interest => interest.id)).toContain(surprises[0].interest);
    }
    expect(feedRounds(some, 4, { day: 5 }).flat().some(slot => slot.surprise)).toBe(false);
  });

  it('show a reader who sees only a few cards a day every kind of the interests, in time', () => {
    const shown: Record<string, number> = {};
    const met: FeedSlot[] = [];
    const cardsADay = 5;
    const kinds = firstPicks.flatMap(interest => [...interest.cards, ...interest.quizzes]);
    const daysEnough = Math.ceil(kinds.length / cardsADay) * 4;
    for (let day = 0; day < daysEnough; day++) {
      const seen = feedRounds(firstPicks, 2, { day, shown }).flat().slice(0, cardsADay);
      seen.forEach((slot, i) => { shown[slot.kind] = day * 1000 + i + 1; });
      met.push(...seen);
    }
    expect(new Set(met.map(slot => slot.kind))).toEqual(new Set(kinds));
  });

  it('ask a question that is due in the first place a question can take', () => {
    for (const day of days) for (const interest of all.filter(each => each.quizzes.length)) {
      const kind = interest.quizzes[0];
      const slots = feedRounds(all, 1, { day, due: [{ kind, seed: 77 }] }).flat();
      expect(slots.findIndex(slot => slot.seed === 77), interest.id).toBeLessThanOrEqual(3);
      expect(slots.find(slot => slot.seed === 77)).toMatchObject({ kind, quiz: true, interest: interest.id });
      expect(questionKinds(slots).size).toBeGreaterThan(1);
    }
  });

  it('do not give a place to an interest with nothing to draw', () => {
    const empty = { ...all[0], id: 'empty', cards: [], quizzes: [] };
    expect(feedRounds([empty, ...some], 3, { day: 1, others: [empty] }).flat().some(slot => slot.interest === 'empty')).toBe(false);
  });

  it('leave a due question out when its interest is not picked', () => {
    const kind = all.find(interest => !some.includes(interest) && interest.quizzes.length)!.quizzes[0];
    expect(feedRounds(some, 2, { day: 1, due: [{ kind, seed: 77 }] }).flat().some(slot => slot.seed === 77)).toBe(false);
  });

  it('ask the forgotten ayah once, right after the first card, and never beside another question', () => {
    const cardsAndQuizzes = all.filter(interest => interest.cards.length);
    for (const day of days) for (const list of [all, firstPicks, some, ...cardsAndQuizzes.map(interest => [interest])]) {
      const slots = feedRounds(list, 4, { day, recall: true }).flat();
      expect(slots.flatMap((slot, at) => (slot.kind === RECALL ? [at] : []))).toEqual([1]);
      if (list.length > 1) slots.slice(1).forEach((slot, i) => expect(slot.quiz && slots[i].quiz).toBe(false));
    }
  });

  it('keep the daily hadith away from the other hadith cards', () => {
    for (const day of days) {
      const round = feedRounds(all, 1, { day, recall: true })[0];
      const at = virtuePlace(round);
      expect(at).toBeGreaterThan(1);
      expect([round[at - 1]?.interest, round[at]?.interest]).not.toContain('hadith');
    }
  });
});
