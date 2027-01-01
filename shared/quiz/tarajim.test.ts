import { describe, expect, it } from 'vitest';
import { bareName } from '../tarajimLine';
import { virtueChoices } from './virtueChoices';
import { nameQuestion, nameQuestions, nasabQuestions, prophetNameQuestions, prophetNames, TARAJIM_KUNYA, TARAJIM_LAQAB, virtueIds, virtueQuestion, virtueQuestions } from './tarajim';
import { kunyaFacts, laqabFacts } from '../tarajimNames';
import { allPeople } from '../peopleDirectory';
const peopleJson = allPeople();
import namesSkip from '../data/tarajim/namesQuizSkip.json';
import type { AppPerson } from '../tarajim';
import { seededRandom } from './feedQuiz';
import { chainSentence, pairTie, peopleGraph } from '../tarajimGraph';

describe('أين يلتقي النسبان؟', () => {
  const questions = nasabQuestions();
  it('asks only pairs that meet, with the nearest shared father as the answer and fathers of one side alone as wrong choices', () => {
    expect(questions.length).toBeGreaterThan(0);
    const zubayrProphet = questions.find(q => q.key.includes('az-zubayr-ibn-al-awwam') && q.key.includes('prophet-muhammad'))!;
    expect(bareName(zubayrProphet.correctAnswer)).toBe('قصي');
    for (const q of questions) {
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices.map(c => bareName(c.value))).size).toBe(4);
      expect(q.note?.text.split('\n')[0].endsWith(q.correctAnswer)).toBe(true);
    }
  });

  it('asks only people the books tie, directly or through one near relative, and says that tie before the question (owner, 2026-12-18)', () => {
    const graph = peopleGraph(peopleJson as unknown as AppPerson[]);
    for (const q of questions) {
      const [, a, b] = q.key.split(':');
      const tie = pairTie(graph, a, b)!;
      expect(tie, q.key).toBeDefined();
      expect(q.promptArabic.split('\n')[0]).toBe(chainSentence(graph, tie));
    }
    const asked = (a: string, b: string) => questions.find(q => q.key === `TARAJIM_NASAB:${a}:${b}` || q.key === `TARAJIM_NASAB:${b}:${a}`);
    expect(asked('al-hakam-ibn-abi-al-as', 'aqil-ibn-abi-talib')).toBeUndefined();
    expect(bareName(asked('abu-bakr-as-siddiq', 'ali-ibn-abi-talib')!.promptArabic)).toContain(bareName('أسماء بنت عميس'));
  });
});

describe('صاحب المنقبة', () => {
  it('never asks a virtue whose quote names its owner, and offers four different people', () => {
    const questions = virtueQuestions(undefined, seededRandom(1));
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(new Set(q.choices.map(c => c.value)).size).toBe(4);
      expect(new Set(q.choices.map(c => bareName(c.labelArabic))).size).toBe(q.choices.length);
      expect(q.choices.map(c => c.value)).toContain(q.correctAnswer);
    }
    expect(questions.some(q => bareName(q.promptArabic).includes('طلحه'))).toBe(false);
    expect(questions.some(q => bareName(q.promptArabic).startsWith('«مسور'))).toBe(false);
  });

  it('recognizes a name ending in alif maqsura inside a quote', () => {
    const subject = { name: 'سلمى', slug: 'subject' };
    const other = { name: 'ليلى', slug: 'other' };
    const choices = (text: string) => virtueChoices(subject, [subject, other], p => p.slug, { text, by: [] }, []);
    expect(choices('ثم خرجت سَلْمَى، وهاجرت')).toEqual([]);
    expect(choices('ثم خرجت وهاجرت')).toEqual([other]);
  });

  it('distinguishes virtue choices even when two people share a printed name', () => {
    for (const id of virtueIds()) {
      const { choices } = virtueQuestion(id, peopleJson, seededRandom(63));
      expect(new Set(choices.map(c => bareName(c.labelArabic))).size, id).toBe(choices.length);
    }
  });

  it('never teaches in the Siyar\'s words a report the Sahih gives (owner, 2026-11-25)', () => {
    const people = peopleJson as unknown as AppPerson[];
    const sahih = new Set(people.flatMap(p => p.virtues.flatMap((v, k) => (v.sahih ? [`${p.slug}:${k}`] : []))));
    expect(sahih.size).toBeGreaterThan(0);
    for (const q of virtueQuestions(people, seededRandom(1))) expect(sahih.has(q.key.split(':').slice(1).join(':'))).toBe(false);
  });
});

describe('fair choices', () => {
  it('never offers the owner’s brother for a virtue, so «عم الرجل صنو أبيه» does not offer Hamzah', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const q = virtueQuestions(undefined, seededRandom(seed)).find(q => bareName(q.promptArabic).includes('صنو'));
      if (q) expect(q.choices.map(c => c.value)).not.toContain('hamzah-ibn-abd-al-muttalib');
    }
  });

  it('writes ﷺ after the Prophet’s name when it is one of the nasab choices, and after nobody else’s', () => {
    const named = nasabQuestions().flatMap(q => q.choices.filter(choice => choice.labelArabic.includes('ﷺ')).map(choice => [q, choice] as const));
    expect(named.length).toBeGreaterThan(0);
    for (const [q, choice] of named) {
      expect(choice.labelArabic).toBe('محمد ﷺ');
      expect(q.look).toMatchObject({ slugs: expect.arrayContaining([expect.stringMatching(/^(fatimah|zaynab|ruqayyah|umm-kulthum)-bint-muhammad$/)]) });
    }
  });

  it('writes «بنت» after a woman’s name in the nasab note, and never asks a meeting the question already names', () => {
    for (const q of nasabQuestions()) {
      expect(q.note?.text).not.toMatch(/^(?:صفية|عائشة) بن /u);
      expect(` ${bareName(q.promptArabic).replace(/[؟?]/gu, ' ')} `.includes(` ${bareName(q.correctAnswer)} `)).toBe(false);
    }
  });
});

describe('virtue skip list', () => {
  it('names only virtues that exist, each with a reason', async () => {
    const { skip } = (await import('../data/tarajim/virtueQuizSkip.json')).default as { skip: Record<string, string> };
    const ids = new Set(peopleJson.flatMap((p: { virtues: { id?: string }[] }) => p.virtues.map(v => v.id)));
    for (const [id, why] of Object.entries(skip)) {
      expect(ids.has(id)).toBe(true);
      expect(why.length).toBeGreaterThan(0);
    }
  });

  it('asks a virtue the book gives to a few, and never offers the others it names (Sa\'d ibn Abi Waqqas also says he was «سابع سبعة»)', async () => {
    const { skip, sharers } = (await import('../data/tarajim/virtueQuizSkip.json')).default as { skip: Record<string, string>; sharers: Record<string, { people: string[]; why: string }> };
    const people = peopleJson as unknown as AppPerson[];
    const slugs = new Set(people.map(p => p.slug));
    const asked = new Set(virtueIds());
    for (const [id, { people: shared, why }] of Object.entries(sharers)) {
      const owner = people.find(p => p.virtues.some(v => v.id === id))!;
      const k = owner.virtues.findIndex(v => v.id === id);
      expect(asked.has(`${owner.slug}:${k}`) && !skip[id], id).toBe(true);
      expect(shared.length && why.length, id).toBeGreaterThan(0);
      expect(shared.filter(slug => !slugs.has(slug)), id).toEqual([]);
      const offered = virtueChoices(owner, people, p => p.slug, owner.virtues[k], []).map(p => p.slug);
      expect(shared.filter(slug => offered.includes(slug)), id).toEqual([]);
    }
  });
});

describe('ما الصلة بينهما؟', () => {
  it('never offers a spouse between two men or two women, and still gives four choices', async () => {
    const { tieQuestions } = await import('./tarajim');
    const sex = new Map(peopleJson.map(p => [p.slug, p.sex]));
    const same = tieQuestions().filter(q => { const [, a, b] = q.key.split(':'); return sex.get(a) === sex.get(b); });
    expect(same.length).toBeGreaterThan(0);
    for (const q of same) expect(q.choices.filter(c => c.value.startsWith('زوج')), q.key).toEqual([]);
  });

  it('asks what one person is to another, never offering a tie that also holds between them', async () => {
    const { tieQuestions } = await import('./tarajim');
    const questions = tieQuestions();
    expect(questions.length).toBeGreaterThan(0);
    const zubayr = questions.find(q => q.key.includes('az-zubayr-ibn-al-awwam') && q.key.includes('safiyyah-bint-abd-al-muttalib'))!;
    expect(['أمه', 'ابنها']).toContain(zubayr.correctAnswer);
    const prophet = questions.find(q => q.key.includes('az-zubayr-ibn-al-awwam') && q.key.includes('prophet-muhammad'));
    if (prophet) expect(prophet.choices.map(c => c.value)).not.toContain('صاحبه');
    for (const q of questions) expect(new Set(q.choices.map(c => c.value)).size).toBe(4);
  });

  it('names a cousin by the book\'s word, from the asked person\'s side', async () => {
    const { tieQuestions } = await import('./tarajim');
    const questions = tieQuestions();
    const zubayr = questions.find(q => q.key === 'TARAJIM_TIE:az-zubayr-ibn-al-awwam:prophet-muhammad')!;
    expect(zubayr.correctAnswer).toBe('ابن عمته');
    expect(zubayr.choices.map(c => c.value)).toContain('ابن خاله');
    for (const q of questions) expect(q.choices.some(c => c.value.startsWith('قريب'))).toBe(false);
  });

  it('asks what a person is to the Prophet ﷺ, never what he is to them (owner, 2026-12-26)', async () => {
    const { tieQuestions } = await import('./tarajim');
    const his = tieQuestions().map(q => q.key.split(':')).filter(([, a, b]) => [a, b].includes('prophet-muhammad'));
    expect(his.length).toBeGreaterThan(0);
    expect(his.filter(([, a]) => a === 'prophet-muhammad')).toEqual([]);
  });
});

describe('ابحث عن الجواب', () => {
  it('opens each Tarajim question on the page that holds its answer, marked for after the reveal (owner 2026-11-29)', async () => {
    const { tieQuestions } = await import('./tarajim');
    const safiyyah = tieQuestions().find(q => q.key === 'TARAJIM_TIE:safiyyah-bint-abd-al-muttalib:az-zubayr-ibn-al-awwam')!;
    expect(safiyyah.look).toEqual({ view: 'person', slug: 'az-zubayr-ibn-al-awwam', mark: { tie: 'safiyyah-bint-abd-al-muttalib' } });
    const [nasab] = nasabQuestions();
    expect(nasab.look).toEqual({ view: 'nasab', slugs: nasab.key.split(':').slice(1), mark: true });
    for (const virtue of virtueQuestions(undefined, seededRandom(3))) {
      const [, slug, index] = virtue.key.split(':');
      expect(virtue.look).toEqual({ view: 'person', slug, mark: { virtue: Number(index) } });
      expect(slug).toBe(virtue.correctAnswer);
    }
  });
});

describe('ما اللقب؟ and ما الكنية؟', () => {
  const people = peopleJson as AppPerson[];
  const kinds = [[TARAJIM_LAQAB, laqabFacts(people)], [TARAJIM_KUNYA, kunyaFacts(people)]] as const;

  it('offers only names of people of the asked person’s sex, never one of the Prophet’s ﷺ, and never one the person also bears', () => {
    const prophet = people.find(p => p.slug === 'prophet-muhammad')!;
    const his = new Set([...prophet.titles, ...prophet.laqab, ...prophet.kunya].map(f => bareName('name' in f ? (f.name as string) : f.text)));
    for (const [family, facts] of kinds) {
      const questions = nameQuestions(family, people, seededRandom(1));
      expect(questions.length).toBeGreaterThan(0);
      for (const q of questions) {
        const asked = people.find(p => q.key.startsWith(`${family}:${p.slug}:`))!;
        const own = facts.filter(f => f.person.slug === asked.slug).map(f => bareName(f.name));
        for (const choice of q.choices.filter(c => c.value !== q.correctAnswer)) {
          const holders = facts.filter(f => bareName(f.name) === bareName(choice.value)).map(f => f.person);
          expect(holders.length).toBeGreaterThan(0);
          expect(holders.every(p => p.sex === asked.sex)).toBe(true);
          expect(his.has(bareName(choice.value))).toBe(false);
          expect(own).not.toContain(bareName(choice.value));
        }
      }
    }
  });

  it('shows a name as a name, without the edition dashes around «تعالى» (Khalid «سيف الله -تعالى-»)', () => {
    const labels = [...kinds.flatMap(([family]) => nameQuestions(family, people, seededRandom(1))), ...prophetNameQuestions(people, seededRandom(3), 30)]
      .flatMap(q => q.choices.map(c => c.labelArabic));
    expect(labels.some(label => bareName(label) === bareName('سيف الله تعالى'))).toBe(true);
    for (const label of labels) expect(label, label).not.toMatch(/(?:^|\s)-|-(?:\s|$)/u);
  });

  it('does not ask a kunya the name already shows, nor a laqab the sources do not give to one person alone', () => {
    const kunya = nameQuestions(TARAJIM_KUNYA, people, seededRandom(1)).map(q => q.key.split(':')[1]);
    expect(kunya).not.toContain('ukkashah-ibn-mihsan');
    expect(kunya).not.toContain('abu-dharr-al-ghifari');
    const laqab = nameQuestions(TARAJIM_LAQAB, people, seededRandom(1));
    expect(laqab.some(q => q.correctAnswer === 'قاتل أبي جهل')).toBe(false);
  });

  it('skips only laqabs that exist, each with its source', () => {
    const ids = new Set(people.flatMap(p => [...p.laqab, ...p.titles].map(f => f.id)));
    for (const [id, why] of Object.entries(namesSkip.skip as Record<string, string>)) {
      expect(ids.has(id)).toBe(true);
      expect(why.length).toBeGreaterThan(0);
    }
  });
});

describe('a laqab the book gives in part to another person too', () => {
  it('is never offered to that person («سيدة نساء أهل الجنة» to Khadijah, whom the same hadith names)', () => {
    const people = peopleJson as AppPerson[];
    const facts = laqabFacts(people);
    for (const [id, { people: shared }] of Object.entries(namesSkip.sharers as Record<string, { people: string[] }>)) {
      const laqab = facts.find(f => f.fact.id === id)!;
      for (const slug of shared) {
        const k = facts.findIndex(f => f.person.slug === slug);
        expect(k, slug).toBeGreaterThanOrEqual(0);
        for (let seed = 0; seed < 60; seed++) expect(nameQuestion(TARAJIM_LAQAB, k, people, seededRandom(seed)).choices.map(c => c.value), slug).not.toContain(laqab.name);
      }
    }
  });
});

describe('once answered, each choice says whose name it is (owner, 2026-11-22)', () => {
  const people = peopleJson as AppPerson[];
  const nameOf = (person: AppPerson) => (person.slug === 'prophet-muhammad' && !person.name.includes('ﷺ') ? `${person.name} ﷺ` : person.name);
  const bearersOf = (facts: ReturnType<typeof laqabFacts<AppPerson>>, name: string) => facts.filter(fact => bareName(fact.name) === bareName(name));
  const check = (questions: ReturnType<typeof nameQuestions>, facts: ReturnType<typeof laqabFacts<AppPerson>>, rightBy: (q: (typeof questions)[number]) => string) => {
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      for (const choice of q.choices) {
        const line = q.whereOf?.[choice.value];
        if (q.correctAnswers?.includes(choice.value) ?? q.correctAnswer === choice.value) { expect(line).toBe(rightBy(q)); continue; }
        const bearers = bearersOf(facts, choice.value);
        expect(bearers.length).toBeGreaterThan(0);
        for (const { person, fact } of bearers) {
          expect(line?.split('، ')).toContain(nameOf(person));
          expect(q.sources.some(source => source.quote === fact.text)).toBe(true);
        }
      }
    }
  };

  it('names the Companion whose laqab a wrong choice is, and the Prophet ﷺ under his own names', () => {
    const his = nameOf(people.find(p => p.slug === 'prophet-muhammad')!);
    check(prophetNameQuestions(people, seededRandom(3), 30), laqabFacts(people), () => his);
  });

  it('names whose laqab or kunya each choice is, the asked person under the right one', () => {
    const bySlug = new Map(people.map(person => [person.slug, person]));
    for (const [kind, facts] of [[TARAJIM_LAQAB, laqabFacts(people)], [TARAJIM_KUNYA, kunyaFacts(people)]] as const) {
      check(nameQuestions(kind, people, seededRandom(2)).slice(0, 60), facts, q => nameOf(bySlug.get(q.key.split(':')[1])!));
    }
  });
});

describe('a laqab that fits the asked person by its words', () => {
  it('is never a wrong choice: «الصديقة بنت الصديق» is Aisha\'s, but Asma\' is the daughter of al-Siddiq too', () => {
    const people = peopleJson as AppPerson[];
    const asma = Array.from({ length: 40 }, (_, seed) => nameQuestions(TARAJIM_LAQAB, people, seededRandom(seed))).flat().filter(q => q.key.includes(':asma-bint-abi-bakr:'));
    expect(asma.length).toBeGreaterThan(0);
    for (const q of asma) expect(q.choices.map(c => c.labelArabic)).not.toContain('الصديقة بنت الصديق');
  });
});

describe('أسماء النبي ﷺ (several right choices)', () => {
  const people = peopleJson as AppPerson[];
  it('offers four choices, one to three of them his names as the hadith gives them, and at least one Companion’s laqab, so a reader cannot tick every choice and be right', () => {
    const names = new Set(prophetNames(people).map(title => title.name));
    expect(names.has('نبي')).toBe(false);
    expect(names.has('نبي التوبة')).toBe(true);
    expect(names.has('خاتم النبيين')).toBe(true);
    const questions = prophetNameQuestions(people, seededRandom(3), 30);
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q.choices).toHaveLength(4);
      const right = q.correctAnswers!;
      expect(right.length).toBeGreaterThanOrEqual(1);
      expect(right.length).toBeLessThan(q.choices.length);
      expect(right.every(name => names.has(name))).toBe(true);
      expect(q.choices.filter(c => !right.includes(c.value)).every(c => !names.has(c.value))).toBe(true);
    }
  });
});
