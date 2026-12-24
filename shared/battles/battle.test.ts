import { describe, expect, it } from 'vitest';
import { courseLine, prophetSaying, unitFor } from './battle';
import { BATTLES as battles } from '../history';


const moments = (n: number) => Array.from({ length: n }, () => ({ title: '', quote: '', grading: '', cite: '', url: '', people: [] }));

describe('courseLine', () => {
  it('counts one, two, three to ten and eleven on each in its own form', () => {
    const kind = { value: 'غزوة', refs: [] };
    expect(courseLine({ kind, moments: moments(1) })).toBe('مجرى الغزوة في مشهد واحد');
    expect(courseLine({ kind, moments: moments(2) })).toBe('مجرى الغزوة في مشهدين');
    expect(courseLine({ kind, moments: moments(7) })).toBe('مجرى الغزوة في ٧ مشاهد');
    expect(courseLine({ kind, moments: moments(11) })).toBe('مجرى الغزوة في ١١ مشهدًا');
  });
});

describe('prophetSaying', () => {
  it('takes the first quote when the words just before it name the Prophet ﷺ', () => {
    expect(prophetSaying('أن النبي صلى الله عليه وسلم قال يوم بدر: "هذا جبريل". فخرج.')).toEqual({
      lead: 'أن النبي صلى الله عليه وسلم قال يوم بدر:', saying: 'هذا جبريل', mark: '.', rest: 'فخرج.',
    });
  });
  it('keeps the marks printed after the closing quote, after it as printed', () => {
    expect(prophetSaying('قال رسول الله صلى الله عليه وسلم: "ما ترون في هؤلاء"؟. فقال أبو بكر.')).toMatchObject({ saying: 'ما ترون في هؤلاء', mark: '؟.', rest: 'فقال أبو بكر.' });
  });
  it('leaves whole a report whose first quote is another speaker\'s, or that has none', () => {
    expect(prophetSaying('قال رسول الله صلى الله عليه وسلم يومئذ. فقال أبو بكر: "حسبك".')).toBeUndefined();
    expect(prophetSaying('قال رسول الله صلى الله عليه وسلم: من ينظر ما صنع أبو جهل؟')).toBeUndefined();
  });
});

describe('unitFor', () => {
  it.each([100, 1000])('keeps every side of every battle under %i dots when that many fit', room => {
    const sides = battles.flatMap(battle => Object.values(battle.counts).map(count => count?.value ?? 0)).filter(Boolean);
    expect(sides.length).toBeGreaterThan(0);
    for (const most of sides) expect(Math.ceil(most / unitFor(most, room))).toBeLessThanOrEqual(room);
  });
});

describe('a year the author sets aside', () => {
  it.each([
    ['khaybar', 'وهذا لا يصح إلا إذا جعلنا ذلك في السنة السادسة من ساعة قدومه المدينة. والله أعلم.'],
    ['khandaq', 'فهذا هو المقطوع به وقول موسى وعروة إنها في سنة أربع وهم بين'],
    ['banu-qurayzah', 'فهذا هو المقطوع به وقول موسى وعروة إنها في سنة أربع وهم بين'],
  ])('stands with his answer to it: %s', (slug, answer) => {
    const others = battles.find(battle => battle.slug === slug)?.year?.others ?? [];
    expect(others).toHaveLength(1);
    expect(others[0].refs.map(ref => ref.text)).toContain(answer);
  });

  it('shows the answer in the reading itself where there is no summary of it', () => {
    const [reading] = battles.find(battle => battle.slug === 'khaybar')!.year!.others!;
    expect(reading.text).toMatch(/من سنة ست\. وهذا لا يصح .+ والله أعلم\.$/);
  });
});
